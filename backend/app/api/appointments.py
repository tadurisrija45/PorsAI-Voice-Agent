from datetime import date, datetime
from typing import List, Optional
from fastapi import APIRouter, Depends, Query, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.appointment import Appointment
from app.schemas.appointment import (
    AppointmentCreate,
    AppointmentResponse,
    RescheduleRequest,
    CancelRequest,
    SlotAvailabilityResponse
)
from app.services.booking_service import (
    check_availability,
    book_appointment,
    reschedule_appointment,
    cancel_appointment,
    format_appointment_response
)

router = APIRouter(tags=["Appointments"])

@router.get("/availability", response_model=SlotAvailabilityResponse)
def get_slot_availability(
    stylist_id: str = Query(..., description="ID of stylist e.g. 'anita-rao'"),
    target_date: str = Query(..., description="Date in YYYY-MM-DD format"),
    db: Session = Depends(get_db)
):
    """
    Checks open 30-minute appointment slots for a specific stylist on a date.
    """
    try:
        parsed_date = date.fromisoformat(target_date)
    except ValueError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid date format. Use YYYY-MM-DD (e.g. 2026-11-25)."
        )

    return check_availability(db, stylist_id, parsed_date)


@router.post("/appointments", response_model=AppointmentResponse, status_code=status.HTTP_201_CREATED)
def create_appointment(
    payload: AppointmentCreate,
    db: Session = Depends(get_db)
):
    """
    Books an appointment in Asia/Kolkata timezone with strict anti-collision checks.
    """
    return book_appointment(db, payload)


@router.get("/appointments/lookup", response_model=List[AppointmentResponse])
def lookup_appointments(
    phone: str = Query(..., min_length=10, description="Customer phone number"),
    db: Session = Depends(get_db)
):
    """
    Looks up appointments by customer phone number without exposing other customers' data.
    """
    clean_digits = "".join(ch for ch in phone if ch.isdigit())
    if len(clean_digits) < 10:
        raise HTTPException(status_code=400, detail="Invalid phone number format.")

    # Match last 10 digits
    all_appts = db.query(Appointment).all()
    matched = [
        appt for appt in all_appts
        if "".join(ch for ch in appt.customer_phone if ch.isdigit())[-10:] == clean_digits[-10:]
    ]

    return [format_appointment_response(a) for a in matched]


@router.post("/appointments/{appointment_id}/reschedule", response_model=AppointmentResponse)
def reschedule_existing_appointment(
    appointment_id: int,
    payload: RescheduleRequest,
    db: Session = Depends(get_db)
):
    """
    Reschedules an existing appointment (requires 2 hours minimum advance notice).
    """
    return reschedule_appointment(db, appointment_id, payload)


@router.post("/appointments/{appointment_id}/cancel", response_model=AppointmentResponse)
def cancel_existing_appointment(
    appointment_id: int,
    payload: CancelRequest,
    db: Session = Depends(get_db)
):
    """
    Cancels an appointment (requires 2 hours minimum advance notice).
    """
    return cancel_appointment(db, appointment_id, payload)
