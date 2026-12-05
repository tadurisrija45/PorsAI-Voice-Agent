from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List
from backend.app.database import get_db
from backend.app.models.models import Service
from backend.app.schemas.schemas import ServiceOut

router = APIRouter(prefix="/api/v1/services", tags=["Services"])

@router.get("", response_model=List[ServiceOut])
def list_services(db: Session = Depends(get_db)):
    services = db.query(Service).all()
    results = []
    for s in services:
        out = ServiceOut.model_validate(s)
        if s.stylist:
            out.stylist_name = s.stylist.name
        results.append(out)
    return results
