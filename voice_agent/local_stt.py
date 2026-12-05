"""Local offline Speech-to-Text plugin using faster-whisper (CTranslate2 int8).

Designed for low-RAM Windows 11 / Python 3.12 environments without paid APIs or
network dependencies once the Whisper model is cached. Intended to be paired
with LiveKit's Silero VAD via ``stt.StreamAdapter`` so transcription runs once
per completed speech turn rather than per raw audio chunk.
"""

from __future__ import annotations

import asyncio
import logging
import os
import threading
import time
from concurrent.futures import ThreadPoolExecutor
from typing import Any

import numpy as np
from livekit import rtc
from livekit.agents import APIConnectOptions, DEFAULT_API_CONNECT_OPTIONS, stt, utils
from livekit.agents.types import NOT_GIVEN, NotGivenOr
from livekit.agents.utils import is_given

logger = logging.getLogger("LocalWhisperSTT")

_TARGET_SAMPLE_RATE = 16000
_MIN_AUDIO_SECONDS = 0.25
_MIN_RMS_THRESHOLD = 0.004

_SALON_INITIAL_PROMPT = (
    "Sunrise Salon in Indiranagar, Bengaluru. Receptionist Tara. "
    "Stylists: Anita Rao, Rahul Shetty, Kavya Nair. "
    "Services: Women's Haircut, Men's Haircut, Blow Dry, Hair Colour, Hair Spa, Facial, Clean-up. "
    "Slots like 10:00 AM, 12:30 PM, 4:00 PM. Booking ID like APT-1001."
)

_HALLUCINATION_PHRASES = frozenset({
    "",
    "you",
    "thank you",
    "thank you.",
    "thanks for watching",
    "thanks for watching.",
    "thank you for watching",
    "thank you for watching.",
    "[blank_audio]",
    "(silence)",
    "[silence]",
    "silence",
    "...",
    ".",
})


def _to_mono_int16(frame: rtc.AudioFrame) -> np.ndarray:
    """Extract int16 PCM samples from an AudioFrame and downmix to mono if needed."""
    pcm = np.frombuffer(frame.data, dtype=np.int16)
    if frame.num_channels > 1:
        pcm = pcm.reshape(-1, frame.num_channels).mean(axis=1).astype(np.int16)
    return pcm


def _resample_to_16k(frame: rtc.AudioFrame) -> np.ndarray:
    """Convert any AudioFrame to 16kHz mono float32 normalized to [-1.0, 1.0]."""
    if frame.sample_rate == _TARGET_SAMPLE_RATE and frame.num_channels == 1:
        pcm = np.frombuffer(frame.data, dtype=np.int16)
        return pcm.astype(np.float32) / 32768.0

    # Downmix first if multichannel so AudioResampler works on a mono stream
    if frame.num_channels > 1:
        mono_pcm = _to_mono_int16(frame)
        mono_frame = rtc.AudioFrame(
            data=mono_pcm.tobytes(),
            sample_rate=frame.sample_rate,
            num_channels=1,
            samples_per_channel=len(mono_pcm),
        )
    else:
        mono_frame = frame

    if mono_frame.sample_rate != _TARGET_SAMPLE_RATE:
        resampler = rtc.AudioResampler(
            input_rate=mono_frame.sample_rate,
            output_rate=_TARGET_SAMPLE_RATE,
            num_channels=1,
        )
        out_frames = resampler.push(mono_frame) + resampler.flush()
        if not out_frames:
            return np.zeros(0, dtype=np.float32)
        combined = rtc.combine_audio_frames(out_frames)
        pcm = np.frombuffer(combined.data, dtype=np.int16)
    else:
        pcm = np.frombuffer(mono_frame.data, dtype=np.int16)

    return pcm.astype(np.float32) / 32768.0


class _SharedModelRegistry:
    """Process-wide singleton cache for WhisperModel instances to avoid duplicate RAM usage."""

    _lock = threading.Lock()
    _models: dict[tuple[str, str, int], Any] = {}
    _executor = ThreadPoolExecutor(max_workers=1, thread_name_prefix="whisper_stt")

    @classmethod
    def get_or_load(cls, model_size: str, compute_type: str, cpu_threads: int) -> Any:
        key = (model_size, compute_type, cpu_threads)
        with cls._lock:
            if key in cls._models:
                return cls._models[key]

            # Suppress noisy symlink/HF warnings on Windows
            os.environ.setdefault("HF_HUB_DISABLE_SYMLINKS_WARNING", "1")
            from faster_whisper import WhisperModel

            t0 = time.perf_counter()
            try:
                model = WhisperModel(
                    model_size,
                    device="cpu",
                    compute_type=compute_type,
                    cpu_threads=cpu_threads,
                    local_files_only=True,
                )
            except Exception:
                # First run before model is cached locally
                model = WhisperModel(
                    model_size,
                    device="cpu",
                    compute_type=compute_type,
                    cpu_threads=cpu_threads,
                )
            elapsed_ms = (time.perf_counter() - t0) * 1000
            logger.info(
                f"Loaded faster-whisper model '{model_size}' ({compute_type}, {cpu_threads} threads) in {elapsed_ms:.0f}ms"
            )
            cls._models[key] = model
            return model


class LocalWhisperSTT(stt.STT):
    """Offline Speech-to-Text backed by faster-whisper for LiveKit Agents."""

    def __init__(
        self,
        *,
        model_size: str | None = None,
        compute_type: str = "int8",
        cpu_threads: int | None = None,
        language: str = "en",
        initial_prompt: str = _SALON_INITIAL_PROMPT,
    ) -> None:
        super().__init__(
            capabilities=stt.STTCapabilities(
                streaming=False,
                interim_results=False,
            )
        )
        self._model_size = model_size or os.getenv("LOCAL_STT_MODEL", "base.en")
        self._compute_type = compute_type
        self._cpu_threads = cpu_threads or min(8, os.cpu_count() or 4)
        self._language = language.split("-", 1)[0] if language and "-" in language else language
        self._initial_prompt = initial_prompt
        self._model: Any | None = None
        self._warmed_up = False

    @property
    def model(self) -> str:
        return f"faster-whisper-{self._model_size}"

    @property
    def provider(self) -> str:
        return "faster-whisper-local"

    def prewarm(self) -> None:
        """Load the WhisperModel synchronously (call from WorkerOptions.prewarm_fnc)."""
        if self._model is None:
            self._model = _SharedModelRegistry.get_or_load(
                self._model_size, self._compute_type, self._cpu_threads
            )
        if not self._warmed_up:
            t0 = time.perf_counter()
            dummy = np.zeros(_TARGET_SAMPLE_RATE // 2, dtype=np.float32)
            segs, _ = self._model.transcribe(
                dummy,
                language=self._language,
                beam_size=1,
                vad_filter=False,
                without_timestamps=True,
                condition_on_previous_text=False,
            )
            list(segs)
            self._warmed_up = True
            logger.info(
                f"LocalWhisperSTT '{self._model_size}' prewarmed in {(time.perf_counter() - t0) * 1000:.0f}ms"
            )

    def _transcribe_sync(self, audio_16k: np.ndarray, lang: str) -> str:
        if self._model is None:
            self._model = _SharedModelRegistry.get_or_load(
                self._model_size, self._compute_type, self._cpu_threads
            )
        segments, _ = self._model.transcribe(
            audio_16k,
            language=lang,
            beam_size=1,
            best_of=1,
            vad_filter=False,
            condition_on_previous_text=False,
            without_timestamps=True,
            no_speech_threshold=0.6,
            log_prob_threshold=-1.0,
            initial_prompt=self._initial_prompt,
        )
        parts = [seg.text.strip() for seg in segments if seg.text and seg.text.strip()]
        return " ".join(parts).strip()

    async def _recognize_impl(
        self,
        buffer: utils.AudioBuffer,
        *,
        language: NotGivenOr[str] = NOT_GIVEN,
        conn_options: APIConnectOptions = DEFAULT_API_CONNECT_OPTIONS,
    ) -> stt.SpeechEvent:
        try:
            frame = rtc.combine_audio_frames(buffer)
            if frame.sample_rate <= 0 or frame.samples_per_channel <= 0:
                return stt.SpeechEvent(type=stt.SpeechEventType.FINAL_TRANSCRIPT, alternatives=[])

            audio_secs = frame.samples_per_channel / frame.sample_rate
            if audio_secs < _MIN_AUDIO_SECONDS:
                return stt.SpeechEvent(type=stt.SpeechEventType.FINAL_TRANSCRIPT, alternatives=[])

            audio_16k = _resample_to_16k(frame)
            if audio_16k.size == 0:
                return stt.SpeechEvent(type=stt.SpeechEventType.FINAL_TRANSCRIPT, alternatives=[])

            rms = float(np.sqrt(np.mean(audio_16k * audio_16k)))
            if rms < _MIN_RMS_THRESHOLD:
                return stt.SpeechEvent(type=stt.SpeechEventType.FINAL_TRANSCRIPT, alternatives=[])

            resolved_lang = language if is_given(language) else self._language
            # Normalize e.g. 'en-IN' -> 'en' for Whisper language code
            if resolved_lang and "-" in resolved_lang:
                resolved_lang = resolved_lang.split("-", 1)[0]

            t0 = time.perf_counter()
            loop = asyncio.get_running_loop()
            text = await loop.run_in_executor(
                _SharedModelRegistry._executor,
                self._transcribe_sync,
                audio_16k,
                resolved_lang or "en",
            )
            infer_ms = (time.perf_counter() - t0) * 1000

            normalized = text.strip().lower()
            if not text or normalized in _HALLUCINATION_PHRASES or "subtitles by" in normalized:
                return stt.SpeechEvent(type=stt.SpeechEventType.FINAL_TRANSCRIPT, alternatives=[])

            logger.info(
                f"LocalSTT [{audio_secs:.2f}s audio -> {infer_ms:.0f}ms]: '{text}'"
            )
            return stt.SpeechEvent(
                type=stt.SpeechEventType.FINAL_TRANSCRIPT,
                alternatives=[
                    stt.SpeechData(
                        language=resolved_lang or "en",
                        text=text,
                        confidence=0.92,
                    )
                ],
            )
        except Exception as e:
            logger.warning(f"LocalWhisperSTT transcription error: {e}")
            return stt.SpeechEvent(type=stt.SpeechEventType.FINAL_TRANSCRIPT, alternatives=[])
