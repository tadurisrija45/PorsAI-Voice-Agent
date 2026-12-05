from fastapi import APIRouter, Depends, Query, HTTPException
from sqlalchemy.orm import Session
from typing import List
from backend.app.database import get_db
from backend.app.models.models import Stylist
from backend.app.schemas.schemas import StylistOut, AvailableSlotsResponse
from backend.app.services.availability_service import compute_available_slots, get_day_of_week

router = APIRouter(prefix="/api/v1/stylists", tags=["Stylists"])

@router.get("", response_model=List[StylistOut])
def list_stylists(db: Session = Depends(get_db)):
    stylists = db.query(Stylist).all()
    return stylists

@router.get("/{stylist_id}/availability", response_model=AvailableSlotsResponse)
def get_stylist_availability(
    stylist_id: str,
    date: str = Query(..., description="Date in YYYY-MM-DD format"),
    db: Session = Depends(get_db)
):
    stylist = db.query(Stylist).filter(Stylist.id == stylist_id).first()
    if not stylist:
        raise HTTPException(status_code=404, detail="Stylist not found")

    day_of_week = get_day_of_week(date)
    is_sunday = (day_of_week == 0)
    is_working = (day_of_week in stylist.available_days_indices) and not is_sunday

    slots = compute_available_slots(db, stylist_id, date)

    return AvailableSlotsResponse(
        stylist_id=stylist.id,
        stylist_name=stylist.name,
        date=date,
        is_sunday=is_sunday,
        is_working_day=is_working,
        slots=slots
    )
