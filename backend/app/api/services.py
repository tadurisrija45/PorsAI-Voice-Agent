from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.service import Service
from app.schemas.service import ServiceResponse

router = APIRouter(prefix="/services", tags=["Services"])

@router.get("", response_model=List[ServiceResponse])
def get_all_services(db: Session = Depends(get_db)):
    """
    Returns all Sunrise Salon services, pricing and duration.
    """
    services = db.query(Service).all()
    result = []
    for s in services:
        resp = ServiceResponse.model_validate(s)
        resp.stylist_name = s.stylist.name if s.stylist else None
        result.append(resp)
    return result
