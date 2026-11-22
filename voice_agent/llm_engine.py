import os
import json
from typing import List, Dict, Any, Optional
from groq import Groq
from voice_agent.prompts import SALON_RECEPTIONIST_SYSTEM_PROMPT
from voice_agent.tools import (
    VOICE_AGENT_TOOLS,
    check_available_slots_tool,
    book_appointment_tool,
    lookup_appointments_tool,
    cancel_appointment_tool,
    reschedule_appointment_tool
)

TOOL_MAP = {
    "check_available_slots": check_available_slots_tool,
    "book_appointment": book_appointment_tool,
    "lookup_appointments": lookup_appointments_tool,
    "cancel_appointment": cancel_appointment_tool,
    "reschedule_appointment": reschedule_appointment_tool,
}

class SalonAIEngine:
    def __init__(self, api_key: Optional[str] = None):
        self.api_key = api_key or os.getenv("GROQ_API_KEY", "")
        self.client = Groq(api_key=self.api_key) if self.api_key else None
        # Use open-source Llama 3 hosted on Groq
        self.model = "llama-3.3-70b-versatile"

    def chat(self, conversation_history: List[Dict[str, str]]) -> str:
        """
        Processes conversation turns with Groq Llama 3, executing function calls
        against the PostgreSQL database.
        """
        # If no Groq API key provided yet, provide deterministic intelligent responses
        if not self.client:
            return self._offline_fallback_response(conversation_history)

        messages = [
            {"role": "system", "content": SALON_RECEPTIONIST_SYSTEM_PROMPT}
        ] + conversation_history

        try:
            # 1. First inference call with tool schemas
            response = self.client.chat.completions.create(
                model=self.model,
                messages=messages,
                tools=VOICE_AGENT_TOOLS,
                tool_choice="auto",
                temperature=0.3,
                max_tokens=400
            )

            response_message = response.choices[0].message
            tool_calls = response_message.tool_calls

            # 2. If the LLM requested a database tool call
            if tool_calls:
                messages.append(response_message)
                for tool_call in tool_calls:
                    fn_name = tool_call.function.name
                    fn_args = json.loads(tool_call.function.arguments)

                    # Execute the database function
                    fn = TOOL_MAP.get(fn_name)
                    if fn:
                        try:
                            tool_result = fn(**fn_args)
                        except Exception as e:
                            tool_result = {"success": False, "error": str(e)}
                    else:
                        tool_result = {"success": False, "error": f"Unknown tool {fn_name}"}

                    messages.append({
                        "role": "tool",
                        "tool_call_id": tool_call.id,
                        "name": fn_name,
                        "content": json.dumps(tool_result)
                    })

                # 3. Second inference call with tool results to generate spoken response
                second_response = self.client.chat.completions.create(
                    model=self.model,
                    messages=messages,
                    temperature=0.3,
                    max_tokens=300
                )
                return second_response.choices[0].message.content

            return response_message.content

        except Exception as e:
            # Graceful error handling
            print(f"[Groq LLM Error]: {e}")
            return self._offline_fallback_response(conversation_history)

    def _offline_fallback_response(self, conversation_history: List[Dict[str, str]]) -> str:
        """
        Deterministic, rule-based fallback when Groq API key is not yet set.
        Ensures the agent is 100% testable out of the box.
        """
        latest_user_msg = ""
        for m in reversed(conversation_history):
            if m["role"] == "user":
                latest_user_msg = m["content"].lower()
                break

        if "nail" in latest_user_msg or "wax" in latest_user_msg or "makeup" in latest_user_msg or "tattoo" in latest_user_msg:
            return "I'm sorry, Sunrise Salon specializes exclusively in hair styling, colour rituals, and facial skincare. We do not offer nail art, waxing, makeup, tattoos, or home services."

        if "price" in latest_user_msg or "cost" in latest_user_msg or "menu" in latest_user_msg:
            return "Our haircuts by Anita are ₹600 for women and ₹400 for men. Hair colour starts from ₹2,500 and hair spa is ₹1,200 with Rahul. Revitalizing facials are ₹1,500 and clean-ups are ₹800 with Kavya."

        if "sunday" in latest_user_msg:
            return "Sunrise Salon is strictly closed on Sundays. Our resident stylists are available Monday through Saturday from 9:00 AM to 8:00 PM."

        if "anita" in latest_user_msg:
            return "Anita Rao is our Senior Stylist for haircuts and styling. She is in the salon Monday to Saturday from 10:00 AM to 2:00 PM."

        if "rahul" in latest_user_msg:
            return "Rahul Shetty handles hair colour and hair spa treatments on Tuesdays, Thursdays, and Saturdays from 4:00 PM to 8:00 PM."

        if "kavya" in latest_user_msg:
            return "Kavya Nair is our Lead Aesthetician for facials and clean-ups. She is available on Mondays, Wednesdays, and Fridays from 9:00 AM to 1:00 PM."

        if "cancel" in latest_user_msg or "reschedule" in latest_user_msg:
            return "Free cancellation and rescheduling are available up to 2 hours before your scheduled appointment. Please provide your phone number to proceed."

        return "Welcome to Sunrise Salon, Indiranagar. I can help you check available appointment slots for Anita, Rahul, or Kavya, confirm a 30-minute booking, or answer questions about our hair and facial services. What would you like to do?"
