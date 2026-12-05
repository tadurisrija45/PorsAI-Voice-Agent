from fastapi import APIRouter, Depends, Query, HTTPException
from sqlalchemy.orm import Session
from typing import List
from backend.app.database import get_db
from backend.app.schemas.schemas import (
    AppointmentCreate,
    AppointmentOut,
    AppointmentCancel,
    AppointmentReschedule,
)
from backend.app.services.appointment_service import (
    create_appointment,
    lookup_appointments,
    cancel_appointment,
    reschedule_appointment,
)
from backend.app.models.models import Appointment

router = APIRouter(prefix="/api/v1/appointments", tags=["Appointments"])

def serialize_appointment(apt: Appointment) -> AppointmentOut:
    out = AppointmentOut.model_validate(apt)
    if apt.service:
        out.service_name = apt.service.name
    if apt.stylist:
        out.stylist_name = apt.stylist.name
    return out

@router.post("", response_model=AppointmentOut, status_code=201)
def book_appointment_endpoint(
    payload: AppointmentCreate,
    db: Session = Depends(get_db)
):
    appointment = create_appointment(db, payload)
    return serialize_appointment(appointment)

@router.get("/lookup", response_model=List[AppointmentOut])
def lookup_appointment_endpoint(
    query: str = Query(..., description="Phone number or Reference Code (e.g. APT-XXXXX)"),
    db: Session = Depends(get_db)
):
    appointments = lookup_appointments(db, query)
    return [serialize_appointment(a) for a in appointments]

@router.post("/{booking_id}/cancel", response_model=AppointmentOut)
def cancel_appointment_endpoint(
    booking_id: str,
    payload: AppointmentCancel,
    db: Session = Depends(get_db)
):
    appointment = cancel_appointment(db, booking_id, payload)
    return serialize_appointment(appointment)

@router.post("/{booking_id}/reschedule", response_model=AppointmentOut)
def reschedule_appointment_endpoint(
    booking_id: str,
    payload: AppointmentReschedule,
    db: Session = Depends(get_db)
):
    appointment = reschedule_appointment(db, booking_id, payload)
    return serialize_appointment(appointment)

@router.get("", response_model=List[AppointmentOut])
def list_all_appointments(
    limit: int = 50,
    db: Session = Depends(get_db)
):
    appointments = db.query(Appointment).order_by(Appointment.created_at.desc()).limit(limit).all()
    return [serialize_appointment(a) for a in appointments]
