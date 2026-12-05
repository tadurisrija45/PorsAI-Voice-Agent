import random
from datetime import datetime, timedelta, timezone
from zoneinfo import ZoneInfo
from sqlalchemy.orm import Session
from fastapi import HTTPException
from backend.app.models.models import Appointment, Service, Stylist
from backend.app.schemas.schemas import AppointmentCreate, AppointmentReschedule, AppointmentCancel
from backend.app.services.availability_service import compute_available_slots, get_day_of_week
from backend.app.config import settings

def parse_slot_datetime(date_str: str, time_str: str) -> datetime:
    """Parses date string and slot string (e.g. '10:30 AM') into a localized datetime in Asia/Kolkata."""
    try:
        dt_naive = datetime.strptime(f"{date_str} {time_str}", "%Y-%m-%d %I:%M %p")
        return dt_naive.replace(tzinfo=ZoneInfo(settings.TIMEZONE))
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid date or time slot format.")

def generate_booking_id(db: Session) -> str:
    for _ in range(10):
        code = f"APT-{random.randint(10000, 99999)}"
        exists = db.query(Appointment).filter(Appointment.id == code).first()
        if not exists:
            return code
    return f"APT-{int(datetime.utcnow().timestamp())}"

def create_appointment(db: Session, payload: AppointmentCreate) -> Appointment:
    # 1. Verify Sunday closed
    day_of_week = get_day_of_week(payload.appointment_date)
    if day_of_week == 0:
        raise HTTPException(status_code=400, detail="Sunrise Salon is closed on Sundays.")

    # 2. Verify Service exists
    service = db.query(Service).filter(Service.id == payload.service_id).first()
    if not service:
        raise HTTPException(status_code=404, detail=f"Service '{payload.service_id}' does not exist.")

    # 3. Verify Stylist exists
    stylist = db.query(Stylist).filter(Stylist.id == payload.stylist_id).first()
    if not stylist:
        raise HTTPException(status_code=404, detail=f"Stylist '{payload.stylist_id}' does not exist.")

    # 4. Verify Stylist handles this service
    if payload.service_id not in stylist.service_ids:
        raise HTTPException(
            status_code=400,
            detail=f"{stylist.name} does not perform '{service.name}'. Compatible services: {', '.join(stylist.specialties)}"
        )

    # 5. Check Stylist available slots on this date
    available_slots = compute_available_slots(db, payload.stylist_id, payload.appointment_date)
    if payload.appointment_time not in available_slots:
        # Check if it was because already booked or outside schedule
        existing = db.query(Appointment).filter(
            Appointment.stylist_id == payload.stylist_id,
            Appointment.appointment_date == payload.appointment_date,
            Appointment.appointment_time == payload.appointment_time,
            Appointment.status.in_(["confirmed", "rescheduled"])
        ).first()
        if existing:
            raise HTTPException(
                status_code=409,
                detail=f"Slot '{payload.appointment_time}' on {payload.appointment_date} with {stylist.name} is already booked. Please choose an available slot."
            )
        else:
            raise HTTPException(
                status_code=400,
                detail=f"Requested slot '{payload.appointment_time}' is outside {stylist.name}'s schedule ({stylist.scheduleDays if hasattr(stylist, 'scheduleDays') else stylist.schedule_hours} on {stylist.schedule_days})."
            )

    # 6. Create appointment
    booking_id = generate_booking_id(db)
    appointment = Appointment(
        id=booking_id,
        customer_name=payload.customer_name.strip(),
        customer_phone=payload.customer_phone.strip(),
        customer_notes=payload.customer_notes,
        service_id=service.id,
        stylist_id=stylist.id,
        appointment_date=payload.appointment_date,
        appointment_time=payload.appointment_time,
        duration_mins=service.duration_mins,
        price_charged=service.price_display,
        status="confirmed",
        channel=payload.channel or "Website",
        created_at=datetime.now(timezone.utc)
    )

    db.add(appointment)
    db.commit()
    db.refresh(appointment)
    return appointment

def lookup_appointments(db: Session, query_str: str) -> list[Appointment]:
    clean_query = query_str.strip()
    digits = "".join(ch for ch in clean_query if ch.isdigit())

    all_apts = db.query(Appointment).order_by(Appointment.created_at.desc()).all()
    matched = []
    seen_ids = set()

    for apt in all_apts:
        apt_phone_digits = "".join(ch for ch in apt.customer_phone if ch.isdigit())
        if (clean_query.lower() in apt.id.lower() or
            clean_query.lower() in apt.customer_name.lower() or
            clean_query in apt.customer_phone or
            (len(digits) >= 4 and digits in apt_phone_digits)):
            if apt.id not in seen_ids:
                seen_ids.add(apt.id)
                matched.append(apt)
    return matched

def cancel_appointment(db: Session, booking_id: str, cancel_payload: AppointmentCancel) -> Appointment:
    appointment = db.query(Appointment).filter(Appointment.id == booking_id).first()
    if not appointment:
        raise HTTPException(status_code=404, detail="Appointment not found.")

    if appointment.status == "cancelled":
        raise HTTPException(status_code=400, detail="Appointment is already cancelled.")

    # Enforce minimum 2-hour notice policy
    try:
        apt_datetime = parse_slot_datetime(appointment.appointment_date, appointment.appointment_time)
        now_ist = datetime.now(ZoneInfo(settings.TIMEZONE))
        if apt_datetime - now_ist < timedelta(hours=settings.MIN_CANCELLATION_HOURS):
            # Less than 2 hours notice
            raise HTTPException(
                status_code=400,
                detail=f"Cancellations require at least {settings.MIN_CANCELLATION_HOURS} hours' advance notice per salon policy."
            )
    except HTTPException:
        raise
    except Exception:
        pass # If date is past, cancellation rule still applies or allowed

    appointment.status = "cancelled"
    appointment.cancellation_reason = cancel_payload.reason or "Customer requested cancellation"
    appointment.updated_at = datetime.now(timezone.utc)

    db.commit()
    db.refresh(appointment)
    return appointment

def reschedule_appointment(db: Session, booking_id: str, payload: AppointmentReschedule) -> Appointment:
    appointment = db.query(Appointment).filter(Appointment.id == booking_id).first()
    if not appointment:
        raise HTTPException(status_code=404, detail="Appointment not found.")

    if appointment.status == "cancelled":
        raise HTTPException(status_code=400, detail="Cannot reschedule a cancelled appointment. Please book a new session.")

    # Check new slot availability
    available_slots = compute_available_slots(db, appointment.stylist_id, payload.new_date)
    if payload.new_time not in available_slots:
        raise HTTPException(
            status_code=409,
            detail=f"Slot '{payload.new_time}' on {payload.new_date} is not available for rescheduling."
        )

    appointment.appointment_date = payload.new_date
    appointment.appointment_time = payload.new_time
    appointment.status = "rescheduled"
    appointment.updated_at = datetime.now(timezone.utc)

    db.commit()
    db.refresh(appointment)
    return appointment
