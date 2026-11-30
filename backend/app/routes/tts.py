"""
TTS (Text-to-Speech) endpoints for JanSetu.
Allows converting complaints and official responses into spoken voice scripts using NVIDIA TTS AI.
"""
from fastapi import APIRouter, HTTPException, status
from fastapi.responses import Response
from pydantic import BaseModel, Field
from typing import Optional
import edge_tts
from app.services.tts_service import tts_service
from app.config import settings

FEMALE_NEURAL_VOICES = {
    "hi-IN": "hi-IN-SwaraNeural",
    "mr-IN": "mr-IN-AarohiNeural",
    "gu-IN": "gu-IN-DhwaniNeural",
    "ta-IN": "ta-IN-PallaviNeural",
    "te-IN": "te-IN-ShrutiNeural",
    "bn-IN": "bn-IN-TanishaaNeural",
    "kn-IN": "kn-IN-SapnaNeural",
    "ml-IN": "ml-IN-SobhanaNeural",
    "pa-IN": "pa-IN-VaaniNeural",
    "en-IN": "en-IN-NeerjaNeural",
}

router = APIRouter(prefix="/api/v1/tts", tags=["Text-To-Speech"])


class TTSRequest(BaseModel):
    text: str = Field(..., description="Text content to be converted into spoken speech script")
    language: Optional[str] = Field("hi-IN", description="Target language: 'hi-IN' for Hindi or 'en-IN' for English")
    voice: Optional[str] = Field("female", description="Voice preference: 'female' or 'male'")
    speed: Optional[float] = Field(1.0, ge=0.5, le=2.0, description="Speech playback speed multiplier (0.5x to 2.0x)")


class TTSResponse(BaseModel):
    status: str
    original_text: str
    spoken_text: str
    language: str
    voice: str
    speed: float
    estimated_duration_seconds: float
    engine: str
    nvidia_active: bool


@router.post("/synthesize", response_model=TTSResponse, summary="Synthesize spoken speech script using NVIDIA TTS AI")
async def synthesize_tts(request: TTSRequest):
    """
    Process text into optimized spoken speech script using NVIDIA Text-To-Speech AI.
    Supports Hindi (`hi-IN`) and English (`en-IN`).
    """
    if not request.text or not request.text.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Text payload cannot be empty."
        )

    try:
        result = await tts_service.synthesize_speech(
            text=request.text,
            language=request.language or "hi-IN",
            voice=request.voice or "female",
            speed=request.speed or 1.0
        )
        return result
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to process TTS synthesis: {str(e)}"
        )


@router.get("/status", summary="Check NVIDIA TTS engine status")
async def get_tts_status():
    """Returns operational status of the NVIDIA TTS engine."""
    has_key = bool(settings.nvidia_tts_api_key or settings.nvidia_api_key)
    return {
        "status": "operational",
        "nvidia_tts_enabled": has_key,
        "supported_languages": ["hi-IN", "mr-IN", "gu-IN", "ta-IN", "en-IN"],
        "supported_voices": ["female", "male"],
        "engine": "NVIDIA_TTS_Engine" if has_key else "Web_Speech_Fallback"
    }


@router.post("/audio", summary="Generate real female neural MP3 audio in 10 Indian languages")
async def synthesize_tts_audio(request: TTSRequest):
    """Generates spoken MP3 audio using Microsoft Neural Female Voices via edge-tts."""
    if not request.text or not request.text.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Text payload cannot be empty."
        )

    lang = request.language or "hi-IN"
    voice_name = FEMALE_NEURAL_VOICES.get(lang, "hi-IN-SwaraNeural")
    speed = request.speed or 1.0
    rate_pct = int(round((speed - 1.0) * 100))
    rate_str = f"{rate_pct:+d}%"

    async def _gen(v_name: str) -> bytes:
        comm = edge_tts.Communicate(request.text.strip(), v_name, rate=rate_str)
        chunks = bytearray()
        async for chunk in comm.stream():
            if chunk["type"] == "audio":
                chunks.extend(chunk["data"])
        return bytes(chunks)

    try:
        audio_bytes = await _gen(voice_name)
    except Exception:
        audio_bytes = await _gen("hi-IN-SwaraNeural")

    return Response(content=audio_bytes, media_type="audio/mpeg")
