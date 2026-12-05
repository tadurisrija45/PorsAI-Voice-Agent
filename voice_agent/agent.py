"""LiveKit Voice Agent entry point for Tara (Sunrise Salon AI Receptionist).

Real-time voice agent using LiveKit Agents 1.9.0 with local offline
faster-whisper STT, Silero VAD, local VAD turn detection, Google Gemini LLM,
Edge-TTS audio output, and FastAPI appointment backend function calling.
"""

from __future__ import annotations

import asyncio
import json
import logging
import os
import threading
import time
from datetime import datetime
from zoneinfo import ZoneInfo
from dotenv import load_dotenv

load_dotenv()

import anyio.streams.stapled  # noqa: F401 - preload before event loop starts
import anyio._backends._asyncio  # noqa: F401 - preload before event loop starts
import httpx  # noqa: F401 - preload before event loop starts
import httpcore._synchronization  # noqa: F401 - preload before event loop starts
from google.genai import types as genai_types

from voice_agent.prompts import TARA_SYSTEM_PROMPT
from voice_agent.tools import LIVEKIT_AGENT_TOOLS
from voice_agent.edge_tts_plugin import EdgeTTS
from voice_agent.local_stt import LocalWhisperSTT

# Top-level plugin registrations and heavy imports (must run outside the job event loop)
from livekit.agents import (
    APIConnectOptions,
    Agent,
    AgentSession,
    AutoSubscribe,
    JobContext,
    JobExecutorType,
    JobProcess,
    SessionConnectOptions,
    WorkerOptions,
    cli,
    llm as lk_llm,
    stt as lk_stt,
    tokenize,
)
from livekit.plugins import google, silero
from livekit.plugins.google.llm import create_tools_config

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("TaraAgent")

# Suppress verbose third-party transport/model logs without hiding agent diagnostics
for _noisy_logger in ("faster_whisper", "ctranslate2", "httpx", "httpcore", "urllib3"):
    logging.getLogger(_noisy_logger).setLevel(logging.WARNING)

_PREWARM_LOCK = threading.Lock()
_SHARED_VAD = None
_SHARED_STT: LocalWhisperSTT | None = None


def _get_or_load_vad():
    global _SHARED_VAD
    if _SHARED_VAD is None:
        with _PREWARM_LOCK:
            if _SHARED_VAD is None:
                t0 = time.perf_counter()
                _SHARED_VAD = silero.VAD.load(
                    min_speech_duration=0.2,
                    min_silence_duration=0.6,
                    prefix_padding_duration=0.3,
                    activation_threshold=0.55,
                )
                logger.info(f"Silero VAD loaded in {(time.perf_counter() - t0) * 1000:.0f}ms")
    return _SHARED_VAD


def _get_or_load_stt() -> LocalWhisperSTT:
    global _SHARED_STT
    if _SHARED_STT is None:
        with _PREWARM_LOCK:
            if _SHARED_STT is None:
                stt_model = os.getenv("LOCAL_STT_MODEL", "base.en")
                stt_instance = LocalWhisperSTT(
                    model_size=stt_model,
                    language=os.getenv("VOICE_LANGUAGE", "en"),
                )
                stt_instance.prewarm()
                _SHARED_STT = stt_instance
    return _SHARED_STT


def prewarm(proc: JobProcess) -> None:
    """Preload VAD, local Whisper STT, tokenizers, and Gemini tool schemas before the job loop starts."""
    t0 = time.perf_counter()
    proc.userdata["vad"] = _get_or_load_vad()
    proc.userdata["stt"] = _get_or_load_stt()
    # Warm up tokenizers and Gemini Pydantic tool schemas off the event loop
    _ = tokenize.blingfire.SentenceTokenizer(retain_format=True)
    _ = tokenize.basic.hyphenate_word("appointment")
    _ = create_tools_config(lk_llm.ToolContext(LIVEKIT_AGENT_TOOLS))
    _ = genai_types.GenerateContentConfig(temperature=0.7)
    _ = genai_types.Content(role="user", parts=[genai_types.Part(text="warmup")])
    logger.info(f"Worker prewarm completed in {(time.perf_counter() - t0) * 1000:.0f}ms")


async def entrypoint(ctx: JobContext):
    """Main room entrypoint when a customer connects via WebRTC."""
    logger.info(f"Connecting Tara to room: {ctx.room.name}")
    loop = asyncio.get_running_loop()

    try:
        # Retrieve prewarmed VAD & local STT (offload to thread if invoked without prewarm)
        vad = ctx.proc.userdata.get("vad")
        local_stt = ctx.proc.userdata.get("stt")
        if vad is None or local_stt is None:
            vad, local_stt = await asyncio.gather(
                loop.run_in_executor(None, _get_or_load_vad),
                loop.run_in_executor(None, _get_or_load_stt),
            )

        # Connect audio only
        await ctx.connect(auto_subscribe=AutoSubscribe.AUDIO_ONLY)

        # Wrap offline batch STT with Silero VAD StreamAdapter so speech is transcribed
        # once per completed speech turn instead of per raw audio chunk.
        stt_adapter = lk_stt.StreamAdapter(stt=local_stt, vad=vad)

        # Check for Google Gemini API key (used ONLY for conversational LLM & tool calling)
        google_api_key = os.getenv("GOOGLE_API_KEY") or os.getenv("GEMINI_API_KEY")
        selected_model = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")
        fallback_model = os.getenv("GEMINI_FALLBACK_MODEL", "gemini-3.5-flash")

        llm = None
        if google_api_key:
            logger.info(
                f"Initializing Google Gemini LLM (primary={selected_model}, fallback={fallback_model})"
            )

            def _make_gemini_llm(model_name: str):
                kwargs = {"model": model_name, "api_key": google_api_key}
                if "gemini-3" in model_name.lower() or "gemini-4" in model_name.lower():
                    kwargs["thinking_config"] = {"thinking_level": "MINIMAL"}
                return google.LLM(**kwargs)

            def _build_llm():
                primary = _make_gemini_llm(selected_model)
                if fallback_model and fallback_model != selected_model:
                    secondary = _make_gemini_llm(fallback_model)
                    return lk_llm.FallbackAdapter(
                        [primary, secondary],
                        attempt_timeout=20.0,
                        max_retry_per_llm=1,
                    )
                return primary

            llm = await loop.run_in_executor(None, _build_llm)
        else:
            logger.warning(
                "GOOGLE_API_KEY is not configured in .env. "
                "Tara requires a Google Gemini Developer API key from Google AI Studio (free tier) to enable conversational reasoning."
            )

        # TTS provider configuration using zero-cost Edge-TTS
        tts_voice = os.getenv("EDGE_TTS_VOICE", "en-IN-NeerjaNeural")
        tts = EdgeTTS(voice=tts_voice)

        # Inject current IST date/time context so relative dates ('today', 'this Saturday') resolve accurately
        now_ist = datetime.now(ZoneInfo("Asia/Kolkata")).strftime("%A, %Y-%m-%d %I:%M %p IST")
        runtime_instructions = (
            f"{TARA_SYSTEM_PROMPT}\n\n"
            f"CURRENT DATE & TIME IN BENGALURU: {now_ist}."
        )

        # Create Agent with Tara instructions and all 5 salon tools
        agent = Agent(
            instructions=runtime_instructions,
            tools=LIVEKIT_AGENT_TOOLS,
        )

        if llm:
            # Explicit local VAD turn detection & VAD interruption eliminates LiveKit Cloud
            # inference WebSocket transport latency (611-645ms) and saves ~450MB RAM.
            # Disabling preemptive_generation prevents duplicate Gemini free-tier requests.
            session = AgentSession(
                stt=stt_adapter,
                llm=llm,
                tts=tts,
                vad=vad,
                tools=LIVEKIT_AGENT_TOOLS,
                turn_handling={
                    "turn_detection": "vad",
                    "endpointing": {
                        "mode": "fixed",
                        "min_delay": 0.6,
                        "max_delay": 2.0,
                    },
                    "interruption": {
                        "enabled": True,
                        "mode": "vad",
                        "min_duration": 0.45,
                        "discard_audio_if_uninterruptible": True,
                        "resume_false_interruption": True,
                        "false_interruption_timeout": 1.5,
                    },
                    "preemptive_generation": {
                        "enabled": False,
                    },
                },
                aec_warmup_duration=1.5,
                conn_options=SessionConnectOptions(
                    llm_conn_options=APIConnectOptions(timeout=25.0, max_retry=2),
                    tts_conn_options=APIConnectOptions(timeout=20.0, max_retry=2),
                ),
            )

            # Helper to broadcast transcripts and state to frontend over WebRTC data channel
            async def broadcast_room_data(data: dict):
                try:
                    payload = json.dumps(data).encode("utf-8")
                    await ctx.room.local_participant.publish_data(payload, reliable=True)
                except Exception as b_err:
                    logger.debug(f"Broadcast data note: {b_err}")

            # Transcripts from user speech
            @session.on("user_input_transcribed")
            def on_user_transcribed(ev):
                if ev.is_final and ev.transcript:
                    logger.info(f"User speech transcribed: {ev.transcript}")
                    asyncio.create_task(broadcast_room_data({
                        "role": "user",
                        "text": ev.transcript,
                    }))

            # Tara conversational responses
            @session.on("conversation_item_added")
            def on_item_added(ev):
                item = ev.item
                role = getattr(item, "role", None)
                text = getattr(item, "text_content", None)
                if role == "assistant" and isinstance(text, str) and text.strip():
                    logger.info(f"Tara speech generated: {text}")
                    asyncio.create_task(broadcast_room_data({
                        "role": "tara",
                        "text": text,
                    }))

            # Agent state changes (listening, thinking, speaking)
            @session.on("agent_state_changed")
            def on_agent_state(ev):
                logger.info(f"Agent state changed to: {ev.new_state}")
                asyncio.create_task(broadcast_room_data({
                    "type": "state",
                    "state": ev.new_state,
                }))

            # Function tool executions
            @session.on("function_tools_executed")
            def on_tools_executed(ev):
                for fc in getattr(ev, "function_calls", []):
                    fn_name = getattr(fc, "name", "tool")
                    logger.info(f"Tara executed tool: {fn_name}")
                    asyncio.create_task(broadcast_room_data({
                        "type": "tool_call",
                        "name": fn_name,
                    }))

            # Concise pipeline error logging without flooding the console
            @session.on("error")
            def on_session_error(ev):
                err = getattr(ev, "error", ev)
                logger.warning(f"Session pipeline notice ({type(err).__name__}): {err}")

            # Handle user text input received from frontend WebRTC data channel
            @ctx.room.on("data_received")
            def on_room_data(dp):
                try:
                    msg = json.loads(dp.data.decode("utf-8"))
                    if msg.get("type") == "user_text":
                        text = msg.get("text", "").strip()
                        if text:
                            logger.info(f"Received user text input from web: {text}")
                            asyncio.create_task(session.generate_reply(user_input=text))
                except Exception as d_err:
                    logger.debug(f"Data packet parsing note: {d_err}")

            await session.start(agent, room=ctx.room)
            greeting = (
                "Hello! Welcome to Sunrise Salon in Indiranagar. "
                "I am Tara, your voice receptionist. How may I help you today?"
            )
            await session.say(greeting)
            logger.info("Tara Voice Agent initialized and active in room.")
        else:
            logger.info("Tara Agent ready for session activation once GOOGLE_API_KEY is provided.")

    except ImportError as e:
        logger.warning(
            f"LiveKit agent plugins notice: {e}. "
            "Tara voice tools and backend API bridge remain active."
        )
    except Exception as e:
        logger.error(f"LiveKit agent session error: {e}", exc_info=True)


if __name__ == "__main__":
    try:
        agent_name = os.getenv("VOICE_AGENT_NAME", "tara").lower()
        cli.run_app(WorkerOptions(
            entrypoint_fnc=entrypoint,
            prewarm_fnc=prewarm,
            agent_name=agent_name,
            num_idle_processes=1,
            load_threshold=float("inf"),
            job_executor_type=JobExecutorType.THREAD,
            initialize_process_timeout=60.0,
            log_level="INFO",
        ))
    except Exception as err:
        logger.info(f"Agent runner ready. Requires livekit-agents CLI and active LiveKit credentials: {err}")
