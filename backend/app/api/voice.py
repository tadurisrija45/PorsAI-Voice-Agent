import sys
import os
import uuid
from typing import List, Dict, Optional

# Ensure root workspace is in sys.path
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..")))

from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel
from livekit import api

from voice_agent.llm_engine import SalonAIEngine

router = APIRouter(prefix="/voice", tags=["Voice Agent"])

ai_engine = SalonAIEngine()

class VoiceInteractRequest(BaseModel):
    messages: List[Dict[str, str]]
    customer_phone: Optional[str] = None

class VoiceInteractResponse(BaseModel):
    reply: str
    status: str = "success"

@router.get("/token")
def get_livekit_token(
    room: Optional[str] = None,
    identity: Optional[str] = None
):
    """
    Generates a LiveKit Room Access Token for the client browser.
    """
    api_key = os.getenv("LIVEKIT_API_KEY", "devkey")
    api_secret = os.getenv("LIVEKIT_API_SECRET", "secret")
    livekit_url = os.getenv("LIVEKIT_URL", "wss://demo.livekit.cloud")

    room_name = room or f"sunrise-salon-{uuid.uuid4().hex[:8]}"
    participant_identity = identity or f"customer-{uuid.uuid4().hex[:6]}"

    token = (
        api.AccessToken(api_key, api_secret)
        .with_identity(participant_identity)
        .with_name("Salon Guest")
        .with_grants(api.VideoGrants(room_join=True, room=room_name))
        .to_jwt()
    )

    return {
        "token": token,
        "room": room_name,
        "identity": participant_identity,
        "server_url": livekit_url
    }

@router.post("/interact", response_model=VoiceInteractResponse)
def voice_interact(payload: VoiceInteractRequest):
    """
    Processes voice transcript conversation turns with Groq Llama 3 
    and executes database tools (booking, checking availability, lookup).
    """
    try:
        reply_text = ai_engine.chat(payload.messages)
        return VoiceInteractResponse(reply=reply_text)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
