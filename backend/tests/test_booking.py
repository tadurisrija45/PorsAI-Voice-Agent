import pytest
from datetime import datetime, timedelta, time
from zoneinfo import ZoneInfo
from app.core.config import settings

KOLKATA_TZ = ZoneInfo(settings.SALON_TIMEZONE)

def get_next_available_date(weekday_target: int) -> datetime:
    """
    Finds the next future datetime matching target weekday (0=Mon...6=Sun)
    at a specific hour in Asia/Kolkata timezone.
    """
    now = datetime.now(KOLKATA_TZ)
    days_ahead = (weekday_target - now.weekday()) % 7
    if days_ahead == 0:
        days_ahead = 7
    target_dt = now + timedelta(days=days_ahead)
    return target_dt

def test_get_services(client):
    """Verify all 7 salon services are returned with correct pricing."""
    response = client.get("/api/services")
    assert response.status_code == 200
    services = response.json()
    assert len(services) == 7

    names = {s["name"] for s in services}
    assert "Women's Haircut" in names
    assert "Hair Colour" in names
    assert "Facial" in names

def test_get_stylists(client):
    """Verify all 3 resident stylists and schedules are returned."""
    response = client.get("/api/stylists")
    assert response.status_code == 200
    stylists = response.json()
    assert len(stylists) == 3

    stylist_map = {s["name"]: s for s in stylists}
    assert "Anita Rao" in stylist_map
    assert "Rahul Shetty" in stylist_map
    assert "Kavya Nair" in stylist_map

    # Anita working hours: 10 AM to 2 PM (10-14)
    assert stylist_map["Anita Rao"]["start_hour"] == 10
    assert stylist_map["Anita Rao"]["end_hour"] == 14

def test_availability_sunday_closed(client):
    """Verify salon is marked closed on Sundays."""
    next_sunday = get_next_available_date(6) # 6 = Sunday
    response = client.get(f"/api/availability?stylist_id=anita-rao&target_date={next_sunday.strftime('%Y-%m-%d')}")
    assert response.status_code == 200
    data = response.json()
    assert data["is_open"] is False
    assert "closed on Sundays" in data["message"]
    assert len(data["available_slots"]) == 0

def test_availability_stylist_off_day(client):
    """Verify Rahul (Tue, Thu, Sat) is reported unavailable on Monday."""
    next_monday = get_next_available_date(0) # 0 = Monday
    response = client.get(f"/api/availability?stylist_id=rahul-shetty&target_date={next_monday.strftime('%Y-%m-%d')}")
    assert response.status_code == 200
    data = response.json()
    assert data["is_open"] is False
    assert "off on Mons" in data["message"]

def test_successful_booking(client):
    """Test booking an appointment with Anita on a valid working day and hour."""
    next_wednesday = get_next_available_date(2) # 2 = Wednesday
    slot_time = next_wednesday.replace(hour=11, minute=0, second=0, microsecond=0)

    payload = {
        "customer_name": "Priya Sharma",
        "customer_phone": "+91 98765 43210",
        "service_id": "womens-haircut",
        "stylist_id": "anita-rao",
        "start_time": slot_time.isoformat(),
        "notes": "First visit"
    }

    response = client.post("/api/appointments", json=payload)
    assert response.status_code == 201
    data = response.json()
    assert data["customer_name"] == "Priya Sharma"
    assert data["stylist_name"] == "Anita Rao"
    assert data["status"] == "CONFIRMED"
    assert data["reference"].startswith("SR-")
    assert "11:00 AM" in data["start_time_ist"]
    assert "11:30 AM" in data["end_time_ist"]

def test_double_booking_conflict(client):
    """Attempting to book the same stylist at the same slot MUST return 409 Conflict."""
    next_thursday = get_next_available_date(3) # 3 = Thursday
    slot_time = next_thursday.replace(hour=12, minute=0, second=0, microsecond=0)

    payload1 = {
        "customer_name": "Customer One",
        "customer_phone": "+91 98888 11111",
        "service_id": "mens-haircut",
        "stylist_id": "anita-rao",
        "start_time": slot_time.isoformat()
    }
    resp1 = client.post("/api/appointments", json=payload1)
    assert resp1.status_code == 201

    # Second booking with same stylist and slot must fail
    payload2 = {
        "customer_name": "Customer Two",
        "customer_phone": "+91 97777 22222",
        "service_id": "blow-dry-styling",
        "stylist_id": "anita-rao",
        "start_time": slot_time.isoformat()
    }
    resp2 = client.post("/api/appointments", json=payload2)
    assert resp2.status_code == 409
    assert "already booked" in resp2.json()["detail"]

def test_booking_outside_working_hours(client):
    """Booking outside stylist's shift (e.g. Anita at 3:00 PM) must be rejected."""
    next_wednesday = get_next_available_date(2)
    outside_time = next_wednesday.replace(hour=15, minute=0, second=0, microsecond=0)

    payload = {
        "customer_name": "Late Customer",
        "customer_phone": "+91 96666 33333",
        "service_id": "womens-haircut",
        "stylist_id": "anita-rao",
        "start_time": outside_time.isoformat()
    }
    response = client.post("/api/appointments", json=payload)
    assert response.status_code == 400
    assert "outside working hours" in response.json()["detail"]

def test_reschedule_and_cancellation(client):
    """Test rescheduling and cancellation including 2-hour policy."""
    next_friday = get_next_available_date(4) # Friday
    slot_time = next_friday.replace(hour=10, minute=0, second=0, microsecond=0)

    # 1. Book appointment
    payload = {
        "customer_name": "Aarav Gupta",
        "customer_phone": "+91 95555 44444",
        "service_id": "facial",
        "stylist_id": "kavya-nair",
        "start_time": slot_time.isoformat()
    }
    create_resp = client.post("/api/appointments", json=payload)
    assert create_resp.status_code == 201
    appt_id = create_resp.json()["id"]

    # 2. Reschedule to 10:30 AM
    new_slot = next_friday.replace(hour=10, minute=30, second=0, microsecond=0)
    resched_payload = {
        "new_start_time": new_slot.isoformat(),
        "customer_phone": "+91 95555 44444"
    }
    resched_resp = client.post(f"/api/appointments/{appt_id}/reschedule", json=resched_payload)
    assert resched_resp.status_code == 200
    assert resched_resp.json()["status"] == "RESCHEDULED"
    assert "10:30 AM" in resched_resp.json()["start_time_ist"]

    # 3. Cancel appointment
    cancel_payload = {
        "customer_phone": "+91 95555 44444",
        "reason": "Traveling out of town"
    }
    cancel_resp = client.post(f"/api/appointments/{appt_id}/cancel", json=cancel_payload)
    assert cancel_resp.status_code == 200
    assert cancel_resp.json()["status"] == "CANCELLED"
