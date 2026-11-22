import os
import sys
import logging
from typing import Annotated

# Ensure root paths are in sys.path
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "backend")))

from livekit.agents import (
    AutoSubscribe,
    JobContext,
    WorkerOptions,
    cli,
    llm
)
from livekit.agents.voice_assistant import VoiceAssistant
from livekit.plugins import silero, groq, openai

from voice_agent.prompts import SALON_RECEPTIONIST_SYSTEM_PROMPT
from voice_agent.tools import (
    check_available_slots_tool,
    book_appointment_tool,
    lookup_appointments_tool,
    cancel_appointment_tool
)

logger = logging.getLogger("sunrise-voice-agent")
logger.setLevel(logging.INFO)

# Define LiveKit Tool Context with function calling annotations
class SalonTools(llm.FunctionContext):
    @llm.ai_callable(description="Check available 30-minute appointment slots for Anita, Rahul, or Kavya on a date.")
    def check_available_slots(
        self,
        stylist_id: Annotated[str, llm.TypeInfo(description="Stylist ID: 'anita-rao', 'rahul-shetty', or 'kavya-nair'")],
        target_date: Annotated[str, llm.TypeInfo(description="Target date in YYYY-MM-DD format (e.g. 2026-11-25)")]
    ) -> str:
        res = check_available_slots_tool(stylist_id, target_date)
        return str(res)

    @llm.ai_callable(description="Book a guaranteed 30-minute appointment slot in PostgreSQL.")
    def book_appointment(
        self,
        customer_name: Annotated[str, llm.TypeInfo(description="Customer's full name")],
        customer_phone: Annotated[str, llm.TypeInfo(description="Customer's 10-digit phone number")],
        service_id: Annotated[str, llm.TypeInfo(description="Service ID (e.g. womens-haircut, facial, hair-spa)")],
        stylist_id: Annotated[str, llm.TypeInfo(description="Stylist ID ('anita-rao', 'rahul-shetty', or 'kavya-nair')")],
        start_time: Annotated[str, llm.TypeInfo(description="ISO-8601 start time (e.g. '2026-11-25T11:00:00+05:30')")]
    ) -> str:
        res = book_appointment_tool(customer_name, customer_phone, service_id, stylist_id, start_time)
        return str(res)

    @llm.ai_callable(description="Look up active appointments for a customer using their 10-digit phone number.")
    def lookup_appointments(
        self,
        customer_phone: Annotated[str, llm.TypeInfo(description="Customer's 10-digit mobile number")]
    ) -> str:
        res = lookup_appointments_tool(customer_phone)
        return str(res)

    @llm.ai_callable(description="Cancel an appointment at least 2 hours before the start time.")
    def cancel_appointment(
        self,
        appointment_id: Annotated[int, llm.TypeInfo(description="Database appointment ID")],
        customer_phone: Annotated[str, llm.TypeInfo(description="Phone number for authentication")],
        reason: Annotated[str, llm.TypeInfo(description="Optional cancellation reason")] = ""
    ) -> str:
        res = cancel_appointment_tool(appointment_id, customer_phone, reason)
        return str(res)


async def entrypoint(ctx: JobContext):
    """
    Entrypoint executed when a customer connects to the Sunrise Salon voice room.
    """
    logger.info(f"Connecting to room: {ctx.room.name}")
    await ctx.connect(auto_subscribe=AutoSubscribe.AUDIO_ONLY)

    # 1. Voice Activity Detection (Silero VAD handles user interruption immediately)
    vad = silero.VAD.load()

    # 2. Speech-to-Text: Groq Whisper (open-source speech recognition)
    stt = groq.STT(model="whisper-large-v3")

    # 3. LLM: Groq Llama 3 (open-source conversational model with tool calling)
    llm_instance = groq.LLM(model="llama-3.3-70b-versatile")

    # 4. Text-to-Speech: Natural voice synthesis
    # Uses LiveKit OpenAI-compatible / Kokoro TTS
    tts = openai.TTS(voice="nova")

    # 5. Assemble Voice Assistant with interruption handling enabled
    assistant = VoiceAssistant(
        vad=vad,
        stt=stt,
        llm=llm_instance,
        tts=tts,
        fnc_ctx=SalonTools(),
        chat_ctx=llm.ChatContext().append(
            role="system",
            text=SALON_RECEPTIONIST_SYSTEM_PROMPT
        ),
        interrupt_speech_duration=0.5, # Interrupts AI after 0.5s of human speech
        interrupt_min_words=1
    )

    assistant.start(ctx.room)

    # Initial greeting to the customer
    await assistant.say(
        "Namaste! Welcome to Sunrise Salon, Indiranagar. I am Tara, your voice receptionist. How can I help you today?",
        allow_interruptions=True
    )


if __name__ == "__main__":
    cli.run_app(WorkerOptions(entrypoint_fnc=entrypoint))
