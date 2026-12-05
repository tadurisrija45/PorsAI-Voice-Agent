from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
from datetime import datetime

class StylistBase(BaseModel):
    id: str
    name: str
    role: str
    specialties: List[str]
    service_ids: List[str]
    schedule_days: str
    schedule_hours: str
    start_hour: int
    end_hour: int
    bio: str
    image: str
    rating: str
    reviews_count: int

class StylistOut(StylistBase):
    model_config = ConfigDict(from_attributes=True)

class ServiceBase(BaseModel):
    id: str
    name: str
    category: str
    price: int
    price_display: str
    duration_mins: int
    description: str
    stylist_id: str
    image: str
    badge: Optional[str] = None

class ServiceOut(ServiceBase):
    stylist_name: Optional[str] = None
    model_config = ConfigDict(from_attributes=True)

class SlotLookupRequest(BaseModel):
    stylist_id: str
    date: str # YYYY-MM-DD

class AvailableSlotsResponse(BaseModel):
    stylist_id: str
    stylist_name: str
    date: str
    is_sunday: bool = False
    is_working_day: bool = True
    slots: List[str]

class AppointmentCreate(BaseModel):
    customer_name: str = Field(..., min_length=2, max_length=100)
    customer_phone: str = Field(..., min_length=10, max_length=15)
    customer_notes: Optional[str] = None
    service_id: str
    stylist_id: str
    appointment_date: str # YYYY-MM-DD
    appointment_time: str # "10:30 AM"
    channel: Optional[str] = "Website"

class AppointmentReschedule(BaseModel):
    new_date: str
    new_time: str

class AppointmentCancel(BaseModel):
    reason: Optional[str] = None

class AppointmentOut(BaseModel):
    id: str
    customer_name: str
    customer_phone: str
    customer_notes: Optional[str] = None
    service_id: str
    service_name: Optional[str] = None
    stylist_id: str
    stylist_name: Optional[str] = None
    appointment_date: str
    appointment_time: str
    duration_mins: int
    price_charged: str
    status: str
    cancellation_reason: Optional[str] = None
    channel: str
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)
