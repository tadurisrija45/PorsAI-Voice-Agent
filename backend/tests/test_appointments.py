import pytest

def test_services_list(client):
    res = client.get("/api/v1/services")
    assert res.status_code == 200
    services = res.json()
    assert len(services) == 7
    names = [s["name"] for s in services]
    assert "Women's Haircut" in names
    assert "Hair Colour" in names
    assert "Facial" in names

def test_stylists_list(client):
    res = client.get("/api/v1/stylists")
    assert res.status_code == 200
    stylists = res.json()
    assert len(stylists) == 3
    ids = [s["id"] for s in stylists]
    assert "anita-rao" in ids
    assert "rahul-shetty" in ids
    assert "kavya-nair" in ids

def test_slot_availability(client):
    # Anita on Monday 2026-11-30 (10 AM to 2 PM)
    res = client.get("/api/v1/stylists/anita-rao/availability?date=2026-11-30")
    assert res.status_code == 200
    data = res.json()
    assert data["is_sunday"] is False
    assert data["is_working_day"] is True
    assert "10:00 AM" in data["slots"]
    assert "1:30 PM" in data["slots"]

def test_reject_sunday_booking(client):
    # 2026-11-29 is Sunday
    payload = {
        "customer_name": "Pooja Hegde",
        "customer_phone": "9845011223",
        "service_id": "womens-haircut",
        "stylist_id": "anita-rao",
        "appointment_date": "2026-11-29",
        "appointment_time": "10:00 AM"
    }
    res = client.post("/api/v1/appointments", json=payload)
    assert res.status_code == 400
    assert "Sunday" in res.json()["detail"]

def test_reject_outside_stylist_schedule(client):
    # Rahul only works Tue, Thu, Sat from 4 PM to 8 PM. Attempt Monday booking:
    payload = {
        "customer_name": "Rohan Mehra",
        "customer_phone": "9845033445",
        "service_id": "hair-colour",
        "stylist_id": "rahul-shetty",
        "appointment_date": "2026-11-30", # Monday
        "appointment_time": "4:00 PM"
    }
    res = client.post("/api/v1/appointments", json=payload)
    assert res.status_code == 400
    assert "outside" in res.json()["detail"].lower()

def test_successful_booking_and_double_booking_prevention(client):
    # Book Anita on Monday 2026-11-30 at 10:00 AM
    payload = {
        "customer_name": "Sunita Rao",
        "customer_phone": "9845077889",
        "service_id": "womens-haircut",
        "stylist_id": "anita-rao",
        "appointment_date": "2026-11-30",
        "appointment_time": "10:00 AM"
    }
    res = client.post("/api/v1/appointments", json=payload)
    assert res.status_code == 201
    apt = res.json()
    assert apt["id"].startswith("APT-")
    assert apt["status"] == "confirmed"
    booking_id = apt["id"]

    # ATTEMPT DOUBLE BOOKING on the exact same stylist, date, and slot:
    dup_payload = {
        "customer_name": "Another Guest",
        "customer_phone": "9845099999",
        "service_id": "womens-haircut",
        "stylist_id": "anita-rao",
        "appointment_date": "2026-11-30",
        "appointment_time": "10:00 AM"
    }
    dup_res = client.post("/api/v1/appointments", json=dup_payload)
    # Must be rejected with 409 Conflict
    assert dup_res.status_code == 409
    assert "already booked" in dup_res.json()["detail"].lower()

    # Verify slot is no longer in available list
    avail_res = client.get("/api/v1/stylists/anita-rao/availability?date=2026-11-30")
    assert "10:00 AM" not in avail_res.json()["slots"]

    # Lookup appointment
    lookup_res = client.get(f"/api/v1/appointments/lookup?query={booking_id}")
    assert lookup_res.status_code == 200
    assert len(lookup_res.json()) >= 1
    assert lookup_res.json()[0]["id"] == booking_id

    # Reschedule appointment to 10:30 AM
    reschedule_res = client.post(
        f"/api/v1/appointments/{booking_id}/reschedule",
        json={"new_date": "2026-11-30", "new_time": "10:30 AM"}
    )
    assert reschedule_res.status_code == 200
    assert reschedule_res.json()["appointment_time"] == "10:30 AM"
    assert reschedule_res.json()["status"] == "rescheduled"

    # Cancel appointment
    cancel_res = client.post(
        f"/api/v1/appointments/{booking_id}/cancel",
        json={"reason": "Schedule conflict"}
    )
    assert cancel_res.status_code == 200
    assert cancel_res.json()["status"] == "cancelled"

def test_admin_stats(client):
    res = client.get("/api/v1/admin/stats")
    assert res.status_code == 200
    stats = res.json()
    assert stats["total_stylists"] == 3
    assert stats["total_appointments"] >= 2
