from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, Field, field_validator, ConfigDict

class AppointmentCreate(BaseModel):
    customer_name: str = Field(..., min_length=2, max_length=100, description="Full name of customer")
    customer_phone: str = Field(..., min_length=10, max_length=20, description="Contact phone number")
    service_id: str = Field(..., description="ID of salon service to book")
    stylist_id: Optional[str] = Field(None, description="Optional stylist ID. If omitted, will be assigned to service's stylist")
    start_time: datetime = Field(..., description="Appointment start time in ISO-8601 format")
    notes: Optional[str] = Field(None, max_length=500)

    @field_validator("customer_name")
    @classmethod
    def validate_name(cls, v: str) -> str:
        clean = v.strip()
        if len(clean) < 2:
            raise ValueError("Customer name must be at least 2 characters long")
        return clean

    @field_validator("customer_phone")
    @classmethod
    def validate_phone(cls, v: str) -> str:
        clean = "".join(ch for ch in v if ch.isdigit() or ch == "+")
        if len([ch for ch in clean if ch.isdigit()]) < 10:
            raise ValueError("Phone number must contain at least 10 digits")
        return clean

class RescheduleRequest(BaseModel):
    new_start_time: datetime = Field(..., description="Desired new start time in ISO-8601 format")
    customer_phone: str = Field(..., description="Phone number on the booking for authentication")

class CancelRequest(BaseModel):
    customer_phone: str = Field(..., description="Phone number on the booking for authentication")
    reason: Optional[str] = Field(None, max_length=300)

class AppointmentResponse(BaseModel):
    id: int
    reference: str
    customer_name: str
    customer_phone: str
    service_id: str
    service_name: str
    stylist_id: str
    stylist_name: str
    price: str
    start_time_ist: str
    end_time_ist: str
    status: str
    notes: Optional[str] = None
    created_at_ist: str

    model_config = ConfigDict(from_attributes=True)

class SlotAvailabilityResponse(BaseModel):
    date: str # YYYY-MM-DD
    stylist_id: str
    stylist_name: str
    working_hours: str
    is_open: bool
    message: Optional[str] = None
    available_slots: List[str]
    booked_slots: List[str]
