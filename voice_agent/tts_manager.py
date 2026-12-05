"""Singleton Warm Kokoro TTS Manager with Async Offloading and Latency Tracking."""

import asyncio
import time
import logging
from concurrent.futures import ThreadPoolExecutor
from typing import Optional, Tuple

logger = logging.getLogger("TTSManager")

class KokoroTTSManager:
    _instance: Optional['KokoroTTSManager'] = None
    _executor: ThreadPoolExecutor = ThreadPoolExecutor(max_workers=2, thread_name_prefix="kokoro_tts")

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super(KokoroTTSManager, cls).__new__(cls)
            cls._instance._initialized = False
        return cls._instance

    def __init__(self):
        if self._initialized:
            return
        self._model = None
        self._voice = "af_bella" # warm natural voice
        self._is_warmed_up = False
        self._warmup_latency_ms = 0.0
        self._last_latency_ms = 0.0
        self._initialized = True

    def initialize_and_warmup(self):
        """Loads model once synchronously in worker thread, runs a short warmup phrase."""
        if self._is_warmed_up:
            return

        start_time = time.perf_counter()
        try:
            # Check if kokoro or kokoro-onnx is installed
            try:
                from kokoro import KPipeline
                self._model = KPipeline(lang_code='a')
                # Run warmup phrase
                _ = list(self._model("Welcome to Sunrise Salon.", voice=self._voice, speed=1.0))
                self._warmup_latency_ms = (time.perf_counter() - start_time) * 1000
                self._is_warmed_up = True
                logger.info(f"Kokoro TTS warmed up successfully in {self._warmup_latency_ms:.1f}ms")
            except ImportError:
                logger.warning("Kokoro package not installed in environment. Falling back to live pipeline streaming.")
                self._is_warmed_up = False
        except Exception as e:
            logger.error(f"Kokoro warmup note: {e}")
            self._is_warmed_up = False

    async def generate_speech_async(self, text: str) -> Tuple[Optional[bytes], float]:
        """Asynchronously offloads TTS synthesis to ThreadPoolExecutor to prevent blocking the asyncio event loop."""
        loop = asyncio.get_running_loop()
        start = time.perf_counter()

        def _synthesize():
            if not self._model:
                return None
            try:
                generator = self._model(text, voice=self._voice, speed=1.0)
                audio_chunks = []
                for _, _, audio in generator:
                    audio_chunks.append(audio)
                return b"".join([a.tobytes() for a in audio_chunks]) if audio_chunks else None
            except Exception as e:
                logger.error(f"TTS Synthesis error: {e}")
                return None

        audio_bytes = await loop.run_in_executor(self._executor, _synthesize)
        elapsed_ms = (time.perf_counter() - start) * 1000
        self._last_latency_ms = elapsed_ms

        return audio_bytes, elapsed_ms

tts_manager = KokoroTTSManager()
