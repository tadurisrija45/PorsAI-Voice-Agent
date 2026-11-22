from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.stylist import Stylist
from app.schemas.stylist import StylistResponse

router = APIRouter(prefix="/stylists", tags=["Stylists"])

@router.get("", response_model=List[StylistResponse])
def get_all_stylists(db: Session = Depends(get_db)):
    """
    Returns all resident stylists, working days, and exact schedules.
    """
    stylists = db.query(Stylist).all()
    return stylists
