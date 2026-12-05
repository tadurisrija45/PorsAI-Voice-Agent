"""LiveKit-compatible TTS plugin adapter for Edge-TTS."""

from __future__ import annotations

import logging
import time

import edge_tts
from livekit.agents import (
    APIConnectionError,
    APIConnectOptions,
    APIError,
    DEFAULT_API_CONNECT_OPTIONS,
    tts,
    utils,
)

logger = logging.getLogger("EdgeTTSPlugin")


class EdgeTTS(tts.TTS):
    def __init__(
        self,
        *,
        voice: str = "en-IN-NeerjaNeural",
        sample_rate: int = 24000,
        num_channels: int = 1,
    ):
        super().__init__(
            capabilities=tts.TTSCapabilities(streaming=False),
            sample_rate=sample_rate,
            num_channels=num_channels,
        )
        self._voice = voice

    @property
    def model(self) -> str:
        return "edge-tts"

    @property
    def provider(self) -> str:
        return "microsoft-edge"

    def synthesize(
        self,
        text: str,
        *,
        conn_options: APIConnectOptions = DEFAULT_API_CONNECT_OPTIONS,
    ) -> tts.ChunkedStream:
        return EdgeTTSChunkedStream(
            tts=self,
            input_text=text,
            conn_options=conn_options,
            voice=self._voice,
        )


class EdgeTTSChunkedStream(tts.ChunkedStream):
    def __init__(
        self,
        *,
        tts: tts.TTS,
        input_text: str,
        conn_options: APIConnectOptions,
        voice: str,
    ):
        super().__init__(tts=tts, input_text=input_text, conn_options=conn_options)
        self._voice = voice

    async def _run(self, output_emitter: tts.AudioEmitter) -> None:
        text = (self._input_text or "").strip()
        if not text:
            return

        request_id = utils.shortuuid("edge_")
        t0 = time.perf_counter()
        output_emitter.initialize(
            request_id=request_id,
            sample_rate=self._tts.sample_rate,
            num_channels=self._tts.num_channels,
            mime_type="audio/mpeg",
        )

        audio_buf = bytearray()

        try:
            communicate = edge_tts.Communicate(text, self._voice)
            async for chunk in communicate.stream():
                if chunk.get("type") != "audio":
                    continue
                data = chunk.get("data") or b""
                if data:
                    audio_buf.extend(data)

            if audio_buf:
                output_emitter.push(bytes(audio_buf))
                output_emitter.flush()

            elapsed_ms = (time.perf_counter() - t0) * 1000
            if audio_buf:
                logger.debug(
                    f"EdgeTTS [{request_id}] synthesized {len(audio_buf)}B in {elapsed_ms:.0f}ms"
                )
        except Exception as e:
            logger.warning(f"EdgeTTS synthesis error ({type(e).__name__}): {e}")
            raise APIConnectionError(f"EdgeTTS synthesis failed: {e}") from e
