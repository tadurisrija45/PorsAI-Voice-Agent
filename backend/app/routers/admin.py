from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from pydantic import BaseModel
from typing import List
from backend.app.database import get_db
from backend.app.models.models import Appointment, Stylist, Service
from backend.app.schemas.schemas import AppointmentOut

router = APIRouter(prefix="/api/v1/admin", tags=["Admin Portal"])

class StatusUpdatePayload(BaseModel):
    status: str # confirmed, completed, cancelled

@router.get("/stats")
def get_admin_dashboard_stats(db: Session = Depends(get_db)):
    total_appointments = db.query(Appointment).count()
    active_appointments = db.query(Appointment).filter(Appointment.status.in_(["confirmed", "rescheduled"])).count()
    tara_voice_count = db.query(Appointment).filter(Appointment.channel == "Tara Voice AI").count()
    total_stylists = db.query(Stylist).count()
    
    tara_ratio = f"{int((tara_voice_count / total_appointments) * 100)}%" if total_appointments > 0 else "0%"

    return {
        "total_appointments": total_appointments,
        "active_appointments": active_appointments,
        "tara_voice_bookings": tara_voice_count,
        "tara_ratio": tara_ratio,
        "total_stylists": total_stylists,
        "location": "12 Lake Road, Indiranagar, Bengaluru"
    }

@router.get("/appointments", response_model=List[AppointmentOut])
def get_admin_appointments(db: Session = Depends(get_db)):
    appointments = db.query(Appointment).order_by(Appointment.created_at.desc()).all()
    results = []
    for apt in appointments:
        out = AppointmentOut.model_validate(apt)
        if apt.service:
            out.service_name = apt.service.name
        if apt.stylist:
            out.stylist_name = apt.stylist.name
        results.append(out)
    return results

@router.patch("/appointments/{booking_id}/status", response_model=AppointmentOut)
def update_appointment_status(
    booking_id: str,
    payload: StatusUpdatePayload,
    db: Session = Depends(get_db)
):
    appointment = db.query(Appointment).filter(Appointment.id == booking_id).first()
    if not appointment:
        raise HTTPException(status_code=404, detail="Appointment not found.")

    appointment.status = payload.status.lower()
    db.commit()
    db.refresh(appointment)

    out = AppointmentOut.model_validate(appointment)
    if appointment.service:
        out.service_name = appointment.service.name
    if appointment.stylist:
        out.stylist_name = appointment.stylist.name
    return out
