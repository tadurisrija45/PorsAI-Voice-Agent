import random
from datetime import datetime, date, time, timedelta
from zoneinfo import ZoneInfo
from typing import List, Optional
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_
from fastapi import HTTPException, status

from app.models.appointment import Appointment
from app.models.stylist import Stylist
from app.models.service import Service
from app.schemas.appointment import (
    AppointmentCreate, 
    AppointmentResponse, 
    SlotAvailabilityResponse
)
from app.core.config import settings

KOLKATA_TZ = ZoneInfo(settings.SALON_TIMEZONE)
WEEKDAY_MAP = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]

def get_now_ist() -> datetime:
    return datetime.now(KOLKATA_TZ)

def ensure_kolkata(dt: datetime) -> datetime:
    """Ensure datetime is timezone-aware and converted to Asia/Kolkata."""
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=KOLKATA_TZ)
    else:
        dt = dt.astimezone(KOLKATA_TZ)
    return dt

def generate_booking_reference() -> str:
    """Generates unique booking reference e.g. SR-829145"""
    return f"SR-{random.randint(100000, 999999)}"

def format_appointment_response(appt: Appointment) -> AppointmentResponse:
    start_ist = ensure_kolkata(appt.start_time)
    end_ist = ensure_kolkata(appt.end_time)
    created_ist = ensure_kolkata(appt.created_at)

    return AppointmentResponse(
        id=appt.id,
        reference=appt.reference,
        customer_name=appt.customer_name,
        customer_phone=appt.customer_phone,
        service_id=appt.service_id,
        service_name=appt.service.name if appt.service else "Salon Service",
        stylist_id=appt.stylist_id,
        stylist_name=appt.stylist.name if appt.stylist else "Salon Stylist",
        price=appt.service.price_display if appt.service else "₹600",
        start_time_ist=start_ist.strftime("%Y-%m-%d %I:%M %p"),
        end_time_ist=end_ist.strftime("%Y-%m-%d %I:%M %p"),
        status=appt.status,
        notes=appt.notes,
        created_at_ist=created_ist.strftime("%Y-%m-%d %I:%M %p")
    )

def validate_slot_rules(stylist: Stylist, start_ist: datetime) -> datetime:
    """
    Validates salon business constraints:
    - 30-min duration alignment (:00 or :30)
    - Closed on Sunday
    - Stylist working days
    - Stylist working hours
    """
    # 1. Closed on Sunday
    if start_ist.weekday() == 6:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Sunrise Salon is closed on Sundays. Please choose a slot between Monday and Saturday."
        )

    # 2. Check 30-minute interval boundary
    if start_ist.minute not in (0, 30) or start_ist.second != 0 or start_ist.microsecond != 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Appointments must start exactly on the hour or half-hour (e.g. 10:00 or 10:30)."
        )

    # 3. Check stylist working days
    day_name = WEEKDAY_MAP[start_ist.weekday()]
    if day_name not in stylist.days_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"{stylist.name} is only available on: {', '.join(stylist.days_active)}. Selected day ({day_name}) is not available."
        )

    # 4. Check stylist working hours (30 min slot must finish by end_hour)
    slot_hour = start_ist.hour
    slot_minute = start_ist.minute
    end_time_total_minutes = (slot_hour * 60 + slot_minute) + settings.APPOINTMENT_DURATION_MINUTES
    stylist_end_total_minutes = stylist.end_hour * 60

    if slot_hour < stylist.start_hour or end_time_total_minutes > stylist_end_total_minutes:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"{stylist.name}'s working hours are {stylist.hours_display}. Requested slot falls outside working hours."
        )

    # 5. Must not book in the past
    now_ist = get_now_ist()
    if start_ist <= now_ist:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot book an appointment in the past."
        )

    end_ist = start_ist + timedelta(minutes=settings.APPOINTMENT_DURATION_MINUTES)
    return end_ist


def check_availability(db: Session, stylist_id: str, query_date: date) -> SlotAvailabilityResponse:
    """
    Computes all open 30-minute slots for a stylist on a given date.
    """
    stylist = db.query(Stylist).filter(Stylist.id == stylist_id).first()
    if not stylist:
        raise HTTPException(status_code=404, detail=f"Stylist with id '{stylist_id}' not found.")

    weekday_idx = query_date.weekday()
    day_name = WEEKDAY_MAP[weekday_idx]

    # Sunday check
    if weekday_idx == 6:
        return SlotAvailabilityResponse(
            date=query_date.isoformat(),
            stylist_id=stylist.id,
            stylist_name=stylist.name,
            working_hours=stylist.hours_display,
            is_open=False,
            message="Sunrise Salon is closed on Sundays.",
            available_slots=[],
            booked_slots=[]
        )

    # Working day check
    if day_name not in stylist.days_active:
        return SlotAvailabilityResponse(
            date=query_date.isoformat(),
            stylist_id=stylist.id,
            stylist_name=stylist.name,
            working_hours=stylist.hours_display,
            is_open=False,
            message=f"{stylist.name} is off on {day_name}s. Working days: {', '.join(stylist.days_active)}.",
            available_slots=[],
            booked_slots=[]
        )

    # Generate candidate slots
    candidate_slots = []
    current_time_slot = datetime.combine(query_date, time(stylist.start_hour, 0), tzinfo=KOLKATA_TZ)
    end_boundary = datetime.combine(query_date, time(stylist.end_hour, 0), tzinfo=KOLKATA_TZ)

    while current_time_slot + timedelta(minutes=settings.APPOINTMENT_DURATION_MINUTES) <= end_boundary:
        candidate_slots.append(current_time_slot)
        current_time_slot += timedelta(minutes=settings.APPOINTMENT_DURATION_MINUTES)

    # Query active bookings on that day
    day_start = datetime.combine(query_date, time.min, tzinfo=KOLKATA_TZ)
    day_end = datetime.combine(query_date, time.max, tzinfo=KOLKATA_TZ)

    active_appointments = db.query(Appointment).filter(
        Appointment.stylist_id == stylist_id,
        Appointment.status.in_(["CONFIRMED", "RESCHEDULED"]),
        Appointment.start_time >= day_start,
        Appointment.start_time <= day_end
    ).all()

    booked_times = {ensure_kolkata(a.start_time).strftime("%H:%M") for a in active_appointments}
    now_ist = get_now_ist()

    available = []
    booked = []

    for slot in candidate_slots:
        time_str = slot.strftime("%H:%M")
        # If in the past today, mark unavailable
        if slot <= now_ist:
            booked.append(time_str)
        elif time_str in booked_times:
            booked.append(time_str)
        else:
            available.append(time_str)

    return SlotAvailabilityResponse(
        date=query_date.isoformat(),
        stylist_id=stylist.id,
        stylist_name=stylist.name,
        working_hours=stylist.hours_display,
        is_open=True,
        message=f"Available slots for {stylist.name} on {query_date.isoformat()}",
        available_slots=available,
        booked_slots=booked
    )


def book_appointment(db: Session, payload: AppointmentCreate) -> AppointmentResponse:
    """
    Creates an appointment with ACID transaction and row-level locking 
    to guarantee zero double bookings.
    """
    # 1. Verify service
    service = db.query(Service).filter(Service.id == payload.service_id).first()
    if not service:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, 
            detail=f"Service with id '{payload.service_id}' does not exist."
        )

    # 2. Determine and verify stylist
    stylist_id = payload.stylist_id or service.stylist_id
    stylist = db.query(Stylist).filter(Stylist.id == stylist_id).first()
    if not stylist:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, 
            detail=f"Stylist with id '{stylist_id}' does not exist."
        )

    # Verify this stylist actually performs this service
    if service.stylist_id != stylist.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"{service.name} is handled exclusively by {service.stylist.name if service.stylist else service.stylist_id}, not {stylist.name}."
        )

    # 3. Convert to Asia/Kolkata & validate business hours
    start_ist = ensure_kolkata(payload.start_time)
    end_ist = validate_slot_rules(stylist, start_ist)

    # 4. Strict concurrency check: with_for_update() inside transaction
    # Locks conflicting rows during query
    collision_query = db.query(Appointment).filter(
        Appointment.stylist_id == stylist.id,
        Appointment.status.in_(["CONFIRMED", "RESCHEDULED"]),
        or_(
            and_(Appointment.start_time <= start_ist, Appointment.end_time > start_ist),
            and_(Appointment.start_time < end_ist, Appointment.end_time >= end_ist)
        )
    )

    # with_for_update is supported in PostgreSQL (ignored/no-op on SQLite for local tests)
    try:
        collision_query = collision_query.with_for_update()
    except Exception:
        pass

    collision = collision_query.first()
    if collision:
        time_display = ensure_kolkata(start_ist).strftime("%I:%M %p on %d %b %Y")
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Conflict: Slot {time_display} with {stylist.name} is already booked. Please choose another time."
        )

    # 5. Persist booking
    reference = generate_booking_reference()
    while db.query(Appointment).filter(Appointment.reference == reference).first():
        reference = generate_booking_reference()

    appointment = Appointment(
        reference=reference,
        customer_name=payload.customer_name,
        customer_phone=payload.customer_phone,
        service_id=service.id,
        stylist_id=stylist.id,
        start_time=start_ist,
        end_time=end_ist,
        status="CONFIRMED",
        notes=payload.notes
    )

    db.add(appointment)
    db.commit()
    db.refresh(appointment)

    return format_appointment_response(appointment)


def reschedule_appointment(db: Session, appointment_id: int, payload) -> AppointmentResponse:
    """
    Reschedules an existing appointment:
    - Verifies phone authentication
    - Enforces the 2-hour minimum cancellation/reschedule policy
    - Validates new slot and prevents collisions
    """
    appt = db.query(Appointment).filter(Appointment.id == appointment_id).first()
    if not appt:
        raise HTTPException(status_code=404, detail="Appointment not found.")

    if appt.status == "CANCELLED":
        raise HTTPException(status_code=400, detail="Cannot reschedule a cancelled appointment.")

    # Authenticate phone
    clean_input_phone = "".join(ch for ch in payload.customer_phone if ch.isdigit())
    clean_db_phone = "".join(ch for ch in appt.customer_phone if ch.isdigit())
    if clean_input_phone[-10:] != clean_db_phone[-10:]:
        raise HTTPException(status_code=403, detail="Phone number does not match appointment record.")

    # 2-hour rule check on the CURRENT booking
    now_ist = get_now_ist()
    appt_start_ist = ensure_kolkata(appt.start_time)
    hours_remaining = (appt_start_ist - now_ist).total_seconds() / 3600.0

    if hours_remaining < settings.CANCELLATION_MIN_HOURS_BEFORE:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Rescheduling is only allowed up to {settings.CANCELLATION_MIN_HOURS_BEFORE} hours before the appointment. Time remaining: {hours_remaining:.1f} hours."
        )

    # Validate new slot
    new_start_ist = ensure_kolkata(payload.new_start_time)
    new_end_ist = validate_slot_rules(appt.stylist, new_start_ist)

    # Check conflict for new slot
    collision = db.query(Appointment).filter(
        Appointment.stylist_id == appt.stylist_id,
        Appointment.id != appt.id,
        Appointment.status.in_(["CONFIRMED", "RESCHEDULED"]),
        or_(
            and_(Appointment.start_time <= new_start_ist, Appointment.end_time > new_start_ist),
            and_(Appointment.start_time < new_end_ist, Appointment.end_time >= new_end_ist)
        )
    ).first()

    if collision:
        time_display = new_start_ist.strftime("%I:%M %p on %d %b %Y")
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Conflict: The requested new slot ({time_display}) is already booked."
        )

    appt.start_time = new_start_ist
    appt.end_time = new_end_ist
    appt.status = "RESCHEDULED"
    db.commit()
    db.refresh(appt)

    return format_appointment_response(appt)


def cancel_appointment(db: Session, appointment_id: int, payload) -> AppointmentResponse:
    """
    Cancels an appointment:
    - Enforces 2-hour minimum notice
    - Authenticates customer phone
    """
    appt = db.query(Appointment).filter(Appointment.id == appointment_id).first()
    if not appt:
        raise HTTPException(status_code=404, detail="Appointment not found.")

    if appt.status == "CANCELLED":
        return format_appointment_response(appt)

    # Authenticate phone
    clean_input_phone = "".join(ch for ch in payload.customer_phone if ch.isdigit())
    clean_db_phone = "".join(ch for ch in appt.customer_phone if ch.isdigit())
    if clean_input_phone[-10:] != clean_db_phone[-10:]:
        raise HTTPException(status_code=403, detail="Phone number does not match appointment record.")

    # 2-hour policy verification
    now_ist = get_now_ist()
    appt_start_ist = ensure_kolkata(appt.start_time)
    hours_remaining = (appt_start_ist - now_ist).total_seconds() / 3600.0

    if hours_remaining < settings.CANCELLATION_MIN_HOURS_BEFORE:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Free cancellation is only allowed up to {settings.CANCELLATION_MIN_HOURS_BEFORE} hours before the appointment. Time remaining: {hours_remaining:.1f} hours."
        )

    appt.status = "CANCELLED"
    if payload.reason:
        appt.notes = f"{appt.notes or ''} [Cancelled reason: {payload.reason}]".strip()

    db.commit()
    db.refresh(appt)

    return format_appointment_response(appt)
