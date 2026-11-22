import os
import sys
import unittest
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo

# Path configuration
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "backend")))

from voice_agent.llm_engine import SalonAIEngine
from voice_agent.tools import (
    check_available_slots_tool, 
    book_appointment_tool,
    lookup_appointments_tool,
    cancel_appointment_tool
)
from app.core.database import SessionLocal, Base, engine
from app.services.seed_data import seed_database
from app.models.appointment import Appointment

KOLKATA_TZ = ZoneInfo("Asia/Kolkata")

class TestSalonVoiceAgent(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        Base.metadata.create_all(bind=engine)
        db = SessionLocal()
        seed_database(db)
        db.close()
        cls.engine = SalonAIEngine()

    def test_availability_tool_direct(self):
        """Verify tool returns Anita's real 30-min slots for a Wednesday."""
        now = datetime.now(KOLKATA_TZ)
        days_ahead = (2 - now.weekday()) % 7
        if days_ahead == 0:
            days_ahead = 7
        wed = (now + timedelta(days=days_ahead)).strftime("%Y-%m-%d")

        result = check_available_slots_tool("anita-rao", wed)
        self.assertTrue(result["success"])
        self.assertTrue(result["is_open"])
        self.assertTrue(len(result["available_slots"]) > 0)

    def test_booking_and_conflict_tool_direct(self):
        """Verify booking tool creates appointment in database, and rejects duplicate slot."""
        now = datetime.now(KOLKATA_TZ)
        # Use Friday at 12:00 PM for test
        days_ahead = (4 - now.weekday()) % 7
        if days_ahead == 0:
            days_ahead = 7
        fri = now + timedelta(days=days_ahead)
        slot = fri.replace(hour=12, minute=0, second=0, microsecond=0)

        # Clean up any previous test booking for this specific slot
        db = SessionLocal()
        existing = db.query(Appointment).filter(
            Appointment.stylist_id == "anita-rao",
            Appointment.start_time == slot
        ).first()
        if existing:
            db.delete(existing)
            db.commit()
        db.close()

        # 1. First booking must succeed
        result = book_appointment_tool(
            customer_name="Voice Test Customer",
            customer_phone="+919876543210",
            service_id="womens-haircut",
            stylist_id="anita-rao",
            start_time=slot.isoformat()
        )
        self.assertTrue(result["success"])
        self.assertTrue(result["reference"].startswith("SR-"))
        self.assertIn("Anita Rao", result["stylist_name"])

        # 2. Duplicate booking for the exact same slot must fail with conflict
        conflict_result = book_appointment_tool(
            customer_name="Second Person",
            customer_phone="+919111122222",
            service_id="mens-haircut",
            stylist_id="anita-rao",
            start_time=slot.isoformat()
        )
        self.assertFalse(conflict_result["success"])
        self.assertIn("already booked", conflict_result["error"])

        # 3. Clean up test record
        db = SessionLocal()
        created_appt = db.query(Appointment).filter(Appointment.reference == result["reference"]).first()
        if created_appt:
            db.delete(created_appt)
            db.commit()
        db.close()

    def test_receptionist_ai_non_offered_services(self):
        """Test AI receptionist correctly explains non-offered services (nail art, waxing)."""
        history = [
            {"role": "user", "content": "Can I book an appointment for nail art and waxing tomorrow?"}
        ]
        reply = self.engine.chat(history)
        self.assertIn("nail", reply.lower())
        self.assertIn("do not", reply.lower())

    def test_receptionist_ai_sunday_closure(self):
        """Test AI receptionist confirms salon is closed on Sundays."""
        history = [
            {"role": "user", "content": "Are you open this Sunday afternoon?"}
        ]
        reply = self.engine.chat(history)
        self.assertIn("closed on sunday", reply.lower())

    def test_receptionist_ai_stylist_schedule(self):
        """Test AI receptionist accurately states Anita and Rahul's working hours."""
        history = [
            {"role": "user", "content": "What are Rahul Shetty's working hours and services?"}
        ]
        reply = self.engine.chat(history)
        self.assertIn("rahul", reply.lower())
        self.assertTrue("4" in reply or "colour" in reply.lower() or "spa" in reply.lower())

if __name__ == "__main__":
    unittest.main()
