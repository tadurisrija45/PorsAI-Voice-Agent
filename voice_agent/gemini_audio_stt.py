"""LiveKit-compatible STT plugin using Google Gemini Developer API multimodal transcription."""

import asyncio
import logging
from typing import Any
from google.genai import Client, types
from livekit import rtc
from livekit.agents import stt, utils, APIConnectOptions, DEFAULT_API_CONNECT_OPTIONS
from livekit.agents.types import NOT_GIVEN, NotGivenOr

logger = logging.getLogger("GeminiAudioSTT")

class GeminiAudioSTT(stt.STT):
    """Zero-cost, highly accurate speech-to-text using Gemini 3.5 Flash / 2.5 Flash audio transcription.
    
    Integrates directly with Silero VAD in LiveKit Agents 1.9.0 without requiring
    Google Cloud Service Accounts or WebSockets.
    """

    def __init__(
        self,
        *,
        model: str = "gemini-3.5-flash",
        api_key: str,
        language: str = "en",
    ):
        super().__init__(
            capabilities=stt.STTCapabilities(
                streaming=False,
                interim_results=False,
            )
        )
        self._model = model
        self._api_key = api_key
        self._language = language
        self._client = Client(api_key=api_key)

    @property
    def model(self) -> str:
        return self._model

    @property
    def provider(self) -> str:
        return "google"

    async def _recognize_impl(
        self,
        buffer: utils.AudioBuffer,
        *,
        language: NotGivenOr[str] = NOT_GIVEN,
        conn_options: APIConnectOptions = DEFAULT_API_CONNECT_OPTIONS,
    ) -> stt.SpeechEvent:
        try:
            # Combine audio frames into a single WAV byte stream
            frame = rtc.combine_audio_frames(buffer)
            wav_bytes = frame.to_wav_bytes()

            # Ignore tiny empty buffers (< 0.2s of audio)
            if len(wav_bytes) < 6400:
                return stt.SpeechEvent(
                    type=stt.SpeechEventType.FINAL_TRANSCRIPT,
                    alternatives=[]
                )

            # Call Gemini in a thread so as not to block asyncio event loop
            part = types.Part.from_bytes(data=wav_bytes, mime_type="audio/wav")
            prompt = (
                "Listen carefully to this audio recording of a customer speaking to a salon receptionist in India. "
                "Transcribe the customer's exact words in English or Indian English. "
                "Output ONLY the transcribed words. Do not add quotes, markdown, explanations, or labels."
            )

            loop = asyncio.get_running_loop()
            response = await loop.run_in_executor(
                None,
                lambda: self._client.models.generate_content(
                    model=self._model,
                    contents=[part, prompt]
                )
            )

            text = (response.text or "").strip()
            # Clean up quotation marks or noise phrases
            if text.startswith('"') and text.endswith('"'):
                text = text[1:-1].strip()

            # Filter out non-speech responses
            if not text or text.lower() in ["silence", "no speech", "none", "no words", "nothing", "background noise"]:
                return stt.SpeechEvent(
                    type=stt.SpeechEventType.FINAL_TRANSCRIPT,
                    alternatives=[]
                )

            logger.info(f"Gemini STT Transcribed: '{text}'")
            return stt.SpeechEvent(
                type=stt.SpeechEventType.FINAL_TRANSCRIPT,
                alternatives=[
                    stt.SpeechData(
                        language="en",
                        text=text,
                        confidence=0.95
                    )
                ]
            )

        except Exception as e:
            logger.warning(f"GeminiAudioSTT transcription error: {e}")
            return stt.SpeechEvent(
                type=stt.SpeechEventType.FINAL_TRANSCRIPT,
                alternatives=[]
            )
