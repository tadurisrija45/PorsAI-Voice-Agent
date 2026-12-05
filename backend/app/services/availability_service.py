from datetime import datetime
from sqlalchemy.orm import Session
from fastapi import HTTPException
from backend.app.models.models import Stylist, Appointment

def get_day_of_week(date_str: str) -> int:
    """Returns day of week index: 0=Mon, 1=Tue, ..., 5=Sat, 6=Sun (Python convention).
    We map it to 1=Mon, ..., 6=Sat, 0=Sun for salon business logic."""
    dt = datetime.strptime(date_str, "%Y-%m-%d")
    py_weekday = dt.weekday() # 0 is Monday, 6 is Sunday
    if py_weekday == 6:
        return 0 # Sunday
    return py_weekday + 1 # 1=Mon .. 6=Sat

def format_hour_slot(hour: int, minute: int) -> str:
    ampm = "AM" if hour < 12 else "PM"
    display_hour = hour if hour <= 12 else hour - 12
    if display_hour == 0:
        display_hour = 12
    return f"{display_hour}:{minute:02d} {ampm}"

def compute_available_slots(db: Session, stylist_id: str, date_str: str) -> list[str]:
    stylist = db.query(Stylist).filter(Stylist.id == stylist_id).first()
    if not stylist:
        raise HTTPException(status_code=404, detail="Stylist not found")

    try:
        dt = datetime.strptime(date_str, "%Y-%m-%d")
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid date format. Expected YYYY-MM-DD.")

    salon_day = get_day_of_week(date_str)

    # Business rule: Sunday is strictly closed
    if salon_day == 0:
        return []

    # Business rule: Check if stylist works on this day
    if salon_day not in stylist.available_days_indices:
        return []

    # Generate all theoretical 30-min slots within stylist schedule
    theoretical_slots = []
    for hour in range(stylist.start_hour, stylist.end_hour):
        theoretical_slots.append(format_hour_slot(hour, 0))
        theoretical_slots.append(format_hour_slot(hour, 30))

    # Query existing active bookings for this stylist on this date
    active_appointments = db.query(Appointment).filter(
        Appointment.stylist_id == stylist_id,
        Appointment.appointment_date == date_str,
        Appointment.status.in_(["confirmed", "rescheduled"])
    ).all()

    booked_slots = {apt.appointment_time for apt in active_appointments}

    # Filter out already booked slots (zero double-booking)
    available_slots = [slot for slot in theoretical_slots if slot not in booked_slots]

    return available_slots
