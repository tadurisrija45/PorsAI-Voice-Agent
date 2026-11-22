import sys
import os
from datetime import datetime, date
from typing import Dict, Any

# Ensure backend package can be imported
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "backend")))

from app.core.database import SessionLocal
from app.models.service import Service
from app.models.stylist import Stylist
from app.schemas.appointment import AppointmentCreate, RescheduleRequest, CancelRequest
from app.services.booking_service import (
    check_availability,
    book_appointment as db_book_appointment,
    reschedule_appointment as db_reschedule_appointment,
    cancel_appointment as db_cancel_appointment,
    format_appointment_response
)
from app.models.appointment import Appointment

def check_available_slots_tool(stylist_id: str, target_date: str) -> Dict[str, Any]:
    """
    Check real available 30-minute appointment slots for a stylist on a given date.
    Args:
        stylist_id: ID of stylist ('anita-rao', 'rahul-shetty', or 'kavya-nair')
        target_date: Target date in YYYY-MM-DD format (e.g. '2026-11-25')
    """
    db = SessionLocal()
    try:
        parsed_date = date.fromisoformat(target_date)
        res = check_availability(db, stylist_id, parsed_date)
        return {
            "success": True,
            "stylist": res.stylist_name,
            "date": res.date,
            "is_open": res.is_open,
            "message": res.message,
            "available_slots": res.available_slots,
            "booked_slots": res.booked_slots
        }
    except Exception as e:
        return {"success": False, "error": str(e)}
    finally:
        db.close()

def book_appointment_tool(
    customer_name: str, 
    customer_phone: str, 
    service_id: str, 
    stylist_id: str, 
    start_time: str
) -> Dict[str, Any]:
    """
    Book a guaranteed 30-minute appointment in PostgreSQL.
    Args:
        customer_name: Full name of the customer
        customer_phone: Customer's 10-digit phone number
        service_id: ID of service ('womens-haircut', 'mens-haircut', 'blow-dry-styling', 'hair-colour', 'hair-spa', 'facial', 'clean-up')
        stylist_id: ID of stylist ('anita-rao', 'rahul-shetty', 'kavya-nair')
        start_time: Start time in ISO-8601 format (e.g. '2026-11-25T11:00:00+05:30')
    """
    db = SessionLocal()
    try:
        dt = datetime.fromisoformat(start_time)
        payload = AppointmentCreate(
            customer_name=customer_name,
            customer_phone=customer_phone,
            service_id=service_id,
            stylist_id=stylist_id,
            start_time=dt
        )
        res = db_book_appointment(db, payload)
        return {
            "success": True,
            "reference": res.reference,
            "customer_name": res.customer_name,
            "service_name": res.service_name,
            "stylist_name": res.stylist_name,
            "price": res.price,
            "start_time_ist": res.start_time_ist,
            "message": f"Appointment successfully confirmed with {res.stylist_name} on {res.start_time_ist}. Booking reference is {res.reference}."
        }
    except Exception as e:
        return {"success": False, "error": getattr(e, "detail", str(e))}
    finally:
        db.close()

def reschedule_appointment_tool(
    appointment_id: int, 
    customer_phone: str, 
    new_start_time: str
) -> Dict[str, Any]:
    """
    Reschedule an existing appointment.
    Notice: Rescheduling is only permitted up to 2 hours before the appointment.
    """
    db = SessionLocal()
    try:
        new_dt = datetime.fromisoformat(new_start_time)
        payload = RescheduleRequest(customer_phone=customer_phone, new_start_time=new_dt)
        res = db_reschedule_appointment(db, appointment_id, payload)
        return {
            "success": True,
            "reference": res.reference,
            "new_time_ist": res.start_time_ist,
            "message": f"Appointment {res.reference} rescheduled successfully to {res.start_time_ist}."
        }
    except Exception as e:
        return {"success": False, "error": getattr(e, "detail", str(e))}
    finally:
        db.close()

def cancel_appointment_tool(
    appointment_id: int, 
    customer_phone: str, 
    reason: str = ""
) -> Dict[str, Any]:
    """
    Cancel an existing appointment.
    Notice: Free cancellation is only allowed up to 2 hours before the start time.
    """
    db = SessionLocal()
    try:
        payload = CancelRequest(customer_phone=customer_phone, reason=reason)
        res = db_cancel_appointment(db, appointment_id, payload)
        return {
            "success": True,
            "reference": res.reference,
            "status": "CANCELLED",
            "message": f"Appointment {res.reference} has been cancelled successfully."
        }
    except Exception as e:
        return {"success": False, "error": getattr(e, "detail", str(e))}
    finally:
        db.close()

def lookup_appointments_tool(customer_phone: str) -> Dict[str, Any]:
    """
    Lookup existing appointments for a customer using their 10-digit phone number.
    """
    db = SessionLocal()
    try:
        clean_digits = "".join(ch for ch in customer_phone if ch.isdigit())
        if len(clean_digits) < 10:
            return {"success": False, "error": "Phone number must be at least 10 digits."}

        all_appts = db.query(Appointment).all()
        matched = [
            format_appointment_response(a)
            for a in all_appts
            if "".join(ch for ch in a.customer_phone if ch.isdigit())[-10:] == clean_digits[-10:]
            and a.status in ("CONFIRMED", "RESCHEDULED")
        ]

        return {
            "success": True,
            "count": len(matched),
            "appointments": [
                {
                    "id": a.id,
                    "reference": a.reference,
                    "service": a.service_name,
                    "stylist": a.stylist_name,
                    "start_time_ist": a.start_time_ist,
                    "status": a.status
                }
                for a in matched
            ]
        }
    except Exception as e:
        return {"success": False, "error": str(e)}
    finally:
        db.close()

# Tool schemas definition formatted for Groq / OpenAI function calling
VOICE_AGENT_TOOLS = [
    {
        "type": "function",
        "function": {
            "name": "check_available_slots",
            "description": "Check open 30-minute appointment slots for Anita Rao, Rahul Shetty, or Kavya Nair on a date.",
            "parameters": {
                "type": "object",
                "properties": {
                    "stylist_id": {
                        "type": "string",
                        "enum": ["anita-rao", "rahul-shetty", "kavya-nair"],
                        "description": "ID of stylist: 'anita-rao' (Haircuts), 'rahul-shetty' (Colour/Spa), 'kavya-nair' (Facials)"
                    },
                    "target_date": {
                        "type": "string",
                        "description": "Date in YYYY-MM-DD format (e.g. '2026-11-25')"
                    }
                },
                "required": ["stylist_id", "target_date"]
            }
        }
    },
    {
        "type": "function",
        "function": {
            "name": "book_appointment",
            "description": "Book a guaranteed 30-minute slot in the salon database after customer confirms details.",
            "parameters": {
                "type": "object",
                "properties": {
                    "customer_name": {
                        "type": "string",
                        "description": "Customer's full name"
                    },
                    "customer_phone": {
                        "type": "string",
                        "description": "Customer's 10-digit mobile number"
                    },
                    "service_id": {
                        "type": "string",
                        "enum": ["womens-haircut", "mens-haircut", "blow-dry-styling", "hair-colour", "hair-spa", "facial", "clean-up"],
                        "description": "Exact service ID"
                    },
                    "stylist_id": {
                        "type": "string",
                        "enum": ["anita-rao", "rahul-shetty", "kavya-nair"],
                        "description": "Stylist ID"
                    },
                    "start_time": {
                        "type": "string",
                        "description": "ISO-8601 datetime with +05:30 offset (e.g. '2026-11-25T11:00:00+05:30')"
                    }
                },
                "required": ["customer_name", "customer_phone", "service_id", "stylist_id", "start_time"]
            }
        }
    },
    {
        "type": "function",
        "function": {
            "name": "lookup_appointments",
            "description": "Look up existing active appointments for a customer using their phone number.",
            "parameters": {
                "type": "object",
                "properties": {
                    "customer_phone": {
                        "type": "string",
                        "description": "Customer's 10-digit mobile number"
                    }
                },
                "required": ["customer_phone"]
            }
        }
    },
    {
        "type": "function",
        "function": {
            "name": "cancel_appointment",
            "description": "Cancel an appointment (only allowed at least 2 hours before the start time).",
            "parameters": {
                "type": "object",
                "properties": {
                    "appointment_id": {
                        "type": "integer",
                        "description": "Appointment database ID (from lookup)"
                    },
                    "customer_phone": {
                        "type": "string",
                        "description": "Customer's phone number for authentication"
                    },
                    "reason": {
                        "type": "string",
                        "description": "Optional cancellation reason"
                    }
                },
                "required": ["appointment_id", "customer_phone"]
            }
        }
    }
]
