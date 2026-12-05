"""OpenAI Function Calling Tools for Tara Voice Agent linked to Sunrise Salon Backend."""

import httpx
from typing import Dict, Any

API_BASE_URL = "http://127.0.0.1:8000/api/v1"

TOOLS_SCHEMA = [
    {
        "type": "function",
        "function": {
            "name": "check_availability",
            "description": "Check real-time available 30-minute booking slots for a stylist on a specific date.",
            "parameters": {
                "type": "object",
                "properties": {
                    "stylist_id": {
                        "type": "string",
                        "enum": ["anita-rao", "rahul-shetty", "kavya-nair"],
                        "description": "The unique ID of the stylist."
                    },
                    "date": {
                        "type": "string",
                        "description": "The requested date in YYYY-MM-DD format (Asia/Kolkata)."
                    }
                },
                "required": ["stylist_id", "date"]
            }
        }
    },
    {
        "type": "function",
        "function": {
            "name": "book_appointment",
            "description": "Book a confirmed appointment in the salon database.",
            "parameters": {
                "type": "object",
                "properties": {
                    "customer_name": {"type": "string", "description": "Full name of the customer."},
                    "customer_phone": {"type": "string", "description": "10-digit Indian phone number."},
                    "service_id": {
                        "type": "string",
                        "enum": ["womens-haircut", "mens-haircut", "blow-dry", "hair-colour", "hair-spa", "facial", "clean-up"],
                        "description": "ID of the service to book."
                    },
                    "stylist_id": {
                        "type": "string",
                        "enum": ["anita-rao", "rahul-shetty", "kavya-nair"],
                        "description": "ID of the assigned stylist."
                    },
                    "appointment_date": {"type": "string", "description": "Date in YYYY-MM-DD format."},
                    "appointment_time": {"type": "string", "description": "Slot string, e.g. '10:30 AM' or '4:00 PM'."},
                    "customer_notes": {"type": "string", "description": "Optional notes or preferences."}
                },
                "required": ["customer_name", "customer_phone", "service_id", "stylist_id", "appointment_date", "appointment_time"]
            }
        }
    },
    {
        "type": "function",
        "function": {
            "name": "lookup_appointment",
            "description": "Look up an existing appointment by customer phone number or reference code.",
            "parameters": {
                "type": "object",
                "properties": {
                    "query": {"type": "string", "description": "Phone number or reference code (e.g. APT-1001)."}
                },
                "required": ["query"]
            }
        }
    },
    {
        "type": "function",
        "function": {
            "name": "cancel_appointment",
            "description": "Cancel an existing appointment (subject to 2 hours minimum notice).",
            "parameters": {
                "type": "object",
                "properties": {
                    "booking_id": {"type": "string", "description": "Booking reference ID, e.g. APT-1001."},
                    "reason": {"type": "string", "description": "Reason for cancellation."}
                },
                "required": ["booking_id"]
            }
        }
    },
    {
        "type": "function",
        "function": {
            "name": "reschedule_appointment",
            "description": "Reschedule an existing appointment to a new date and time slot after checking availability.",
            "parameters": {
                "type": "object",
                "properties": {
                    "booking_id": {"type": "string", "description": "Booking reference ID, e.g. APT-1001."},
                    "new_date": {"type": "string", "description": "New date in YYYY-MM-DD format."},
                    "new_time": {"type": "string", "description": "New slot string, e.g. '12:00 PM'."}
                },
                "required": ["booking_id", "new_date", "new_time"]
            }
        }
    }
]

async def dispatch_tool_call(tool_name: str, arguments: Dict[str, Any]) -> Dict[str, Any]:
    """Executes the function call against the FastAPI backend asynchronously."""
    # verify=False avoids synchronous Windows SSLContext creation on localhost HTTP calls
    async with httpx.AsyncClient(timeout=10.0, verify=False) as client:
        try:
            if tool_name == "check_availability":
                res = await client.get(
                    f"{API_BASE_URL}/stylists/{arguments['stylist_id']}/availability",
                    params={"date": arguments["date"]}
                )
                return res.json()

            elif tool_name == "book_appointment":
                arguments["channel"] = "Tara Voice AI"
                res = await client.post(f"{API_BASE_URL}/appointments", json=arguments)
                if res.status_code == 201:
                    return {"success": True, "appointment": res.json()}
                return {"success": False, "error": res.json().get("detail", "Booking failed")}

            elif tool_name == "lookup_appointment":
                res = await client.get(
                    f"{API_BASE_URL}/appointments/lookup",
                    params={"query": arguments["query"]}
                )
                return {"results": res.json()}

            elif tool_name == "cancel_appointment":
                res = await client.post(
                    f"{API_BASE_URL}/appointments/{arguments['booking_id']}/cancel",
                    json={"reason": arguments.get("reason", "Cancelled via voice")}
                )
                if res.status_code == 200:
                    return {"success": True, "appointment": res.json()}
                return {"success": False, "error": res.json().get("detail", "Cancellation failed")}

            elif tool_name == "reschedule_appointment":
                res = await client.post(
                    f"{API_BASE_URL}/appointments/{arguments['booking_id']}/reschedule",
                    json={"new_date": arguments["new_date"], "new_time": arguments["new_time"]}
                )
                if res.status_code == 200:
                    return {"success": True, "appointment": res.json()}
                return {"success": False, "error": res.json().get("detail", "Rescheduling failed")}

            else:
                return {"error": f"Unknown tool: {tool_name}"}

        except Exception as e:
            return {"error": f"Backend communication error: {str(e)}"}

# LiveKit Agents Function Tools Bindings
try:
    from livekit.agents import function_tool

    @function_tool
    async def check_availability_tool(stylist_id: str, date: str) -> str:
        """Check real-time available 30-minute booking slots for a stylist on a specific date.
        Args:
            stylist_id: The unique ID of the stylist (anita-rao, rahul-shetty, kavya-nair).
            date: The requested date in YYYY-MM-DD format.
        """
        res = await dispatch_tool_call("check_availability", {"stylist_id": stylist_id, "date": date})
        return str(res)

    @function_tool
    async def book_appointment_tool(
        customer_name: str,
        customer_phone: str,
        service_id: str,
        stylist_id: str,
        appointment_date: str,
        appointment_time: str,
        customer_notes: str = ""
    ) -> str:
        """Book a confirmed appointment in the salon database.
        Args:
            customer_name: Full name of the customer.
            customer_phone: 10-digit phone number.
            service_id: Service ID (womens-haircut, mens-haircut, blow-dry, hair-colour, hair-spa, facial, clean-up).
            stylist_id: Stylist ID (anita-rao, rahul-shetty, kavya-nair).
            appointment_date: Date in YYYY-MM-DD format.
            appointment_time: Slot string, e.g. '10:30 AM'.
            customer_notes: Optional notes.
        """
        res = await dispatch_tool_call("book_appointment", {
            "customer_name": customer_name,
            "customer_phone": customer_phone,
            "service_id": service_id,
            "stylist_id": stylist_id,
            "appointment_date": appointment_date,
            "appointment_time": appointment_time,
            "customer_notes": customer_notes
        })
        return str(res)

    @function_tool
    async def lookup_appointment_tool(query: str) -> str:
        """Look up an existing appointment by customer phone number or reference code.
        Args:
            query: Phone number or booking code (e.g. APT-1001).
        """
        res = await dispatch_tool_call("lookup_appointment", {"query": query})
        return str(res)

    @function_tool
    async def cancel_appointment_tool(booking_id: str, reason: str = "Customer requested cancellation") -> str:
        """Cancel an existing appointment subject to 2 hours advance notice policy.
        Args:
            booking_id: Booking reference code (e.g. APT-1001).
            reason: Optional reason for cancellation.
        """
        res = await dispatch_tool_call("cancel_appointment", {"booking_id": booking_id, "reason": reason})
        return str(res)

    @function_tool
    async def reschedule_appointment_tool(booking_id: str, new_date: str, new_time: str) -> str:
        """Reschedule an existing appointment to a new date and time.
        Args:
            booking_id: Booking reference code (e.g. APT-1001).
            new_date: New date in YYYY-MM-DD format.
            new_time: New time slot string (e.g. '12:00 PM').
        """
        res = await dispatch_tool_call("reschedule_appointment", {"booking_id": booking_id, "new_date": new_date, "new_time": new_time})
        return str(res)

    LIVEKIT_AGENT_TOOLS = [
        check_availability_tool,
        book_appointment_tool,
        lookup_appointment_tool,
        cancel_appointment_tool,
        reschedule_appointment_tool
    ]
except ImportError:
    LIVEKIT_AGENT_TOOLS = []
