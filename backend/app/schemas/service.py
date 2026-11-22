from typing import Optional
from pydantic import BaseModel, ConfigDict

class ServiceBase(BaseModel):
    id: str
    name: str
    category: str
    price_display: str
    price_inr: int
    duration_minutes: int = 30
    stylist_id: str
    description: Optional[str] = None

class ServiceResponse(ServiceBase):
    stylist_name: Optional[str] = None
    model_config = ConfigDict(from_attributes=True)
