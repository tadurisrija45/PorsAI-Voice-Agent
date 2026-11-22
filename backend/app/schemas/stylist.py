from typing import List, Optional
from pydantic import BaseModel, ConfigDict

class StylistBase(BaseModel):
    id: str
    name: str
    role: str
    speciality: str
    bio: Optional[str] = None
    days_active: List[str]
    start_hour: int
    end_hour: int
    hours_display: str

class StylistResponse(StylistBase):
    model_config = ConfigDict(from_attributes=True)
