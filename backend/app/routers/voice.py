from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional
from backend.app.database import get_db
from backend.app.config import settings
from backend.app.schemas.schemas import AppointmentCreate, AppointmentCancel, AppointmentReschedule
from backend.app.services.appointment_service import (
    create_appointment,
    lookup_appointments,
    cancel_appointment,
    reschedule_appointment,
)
from backend.app.services.availability_service import compute_available_slots

router = APIRouter(prefix="/api/v1/voice", tags=["Voice & Tara AI"])

class VoiceSessionRequest(BaseModel):
    room_name: Optional[str] = "sunrise-salon-reception"
    participant_identity: Optional[str] = "guest-user"

class VoiceSessionResponse(BaseModel):
    agent_name: str
    status: str
    livekit_configured: bool
    token: Optional[str] = None
    server_url: Optional[str] = None
    message: str

@router.post("/session", response_model=VoiceSessionResponse)
async def get_voice_session(payload: VoiceSessionRequest):
    """Generates a connection token for LiveKit Agents WebRTC session
    and dispatches the Tara voice agent to the room.
    If LIVEKIT credentials are empty, returns safe architectural configuration info."""
    livekit_ready = bool(settings.LIVEKIT_URL and settings.LIVEKIT_API_KEY and settings.LIVEKIT_API_SECRET)
    
    if not livekit_ready:
        return VoiceSessionResponse(
            agent_name=settings.VOICE_AGENT_NAME,
            status="pending_credentials",
            livekit_configured=False,
            token=None,
            server_url=None,
            message="LiveKit credentials (LIVEKIT_URL, LIVEKIT_API_KEY, LIVEKIT_API_SECRET) are not yet configured in .env. Voice Agent is ready to connect upon credential authorization."
        )

    # If LiveKit credentials exist, issue LiveKit token and dispatch agent
    try:
        from livekit import api
        token = (
            api.AccessToken(settings.LIVEKIT_API_KEY, settings.LIVEKIT_API_SECRET)
            .with_identity(payload.participant_identity)
            .with_name("Salon Guest")
            .with_grants(api.VideoGrants(room_join=True, room=payload.room_name))
            .to_jwt()
        )

        agent_name = (settings.VOICE_AGENT_NAME or "tara").lower()
        lkapi = api.LiveKitAPI(
            url=settings.LIVEKIT_URL,
            api_key=settings.LIVEKIT_API_KEY,
            api_secret=settings.LIVEKIT_API_SECRET,
        )
        try:
            # Ensure room exists before dispatch
            try:
                await lkapi.room.create_room(
                    api.CreateRoomRequest(name=payload.room_name, empty_timeout=300)
                )
            except Exception:
                # If room already exists or created concurrently, continue
                pass

            # Check for existing dispatch in room to avoid duplicate dispatches
            existing_dispatches = await lkapi.agent_dispatch.list_dispatch(room_name=payload.room_name)
            has_active_dispatch = any(d.agent_name == agent_name for d in existing_dispatches)
            if not has_active_dispatch:
                await lkapi.agent_dispatch.create_dispatch(
                    api.CreateAgentDispatchRequest(
                        agent_name=agent_name,
                        room=payload.room_name,
                    )
                )
        finally:
            await lkapi.aclose()

        return VoiceSessionResponse(
            agent_name=settings.VOICE_AGENT_NAME,
            status="active",
            livekit_configured=True,
            token=token,
            server_url=settings.LIVEKIT_URL,
            message=f"LiveKit session active with agent '{agent_name}' dispatched to room '{payload.room_name}'."
        )
    except Exception as e:
        raise HTTPException(
            status_code=502,
            detail=f"LiveKit agent dispatch or session error: {str(e)}"
        )

# Tool Dispatch endpoints callable by Tara's AI LLM / Function Calling
@router.post("/tools/check_availability")
def voice_tool_check_availability(stylist_id: str, date: str, db: Session = Depends(get_db)):
    slots = compute_available_slots(db, stylist_id, date)
    return {
        "stylist_id": stylist_id,
        "date": date,
        "available_slots": slots,
        "has_availability": len(slots) > 0
    }

@router.post("/tools/book_appointment")
def voice_tool_book_appointment(payload: AppointmentCreate, db: Session = Depends(get_db)):
    payload.channel = "Tara Voice AI"
    appointment = create_appointment(db, payload)
    return {
        "success": True,
        "booking_id": appointment.id,
        "customer": appointment.customer_name,
        "stylist_id": appointment.stylist_id,
        "service_id": appointment.service_id,
        "date": appointment.appointment_date,
        "time": appointment.appointment_time,
        "confirmation_message": f"Appointment {appointment.id} successfully booked for {appointment.customer_name} on {appointment.appointment_date} at {appointment.appointment_time}."
    }
