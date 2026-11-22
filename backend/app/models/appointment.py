from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, Index
from sqlalchemy.orm import relationship
from app.core.database import Base

class Appointment(Base):
    __tablename__ = "appointments"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    reference = Column(String(30), unique=True, index=True, nullable=False) # e.g. "SR-849201"
    
    # Customer Details
    customer_name = Column(String(100), nullable=False)
    customer_phone = Column(String(20), index=True, nullable=False)
    
    # Service & Stylist Links
    service_id = Column(String(50), ForeignKey("services.id"), nullable=False)
    stylist_id = Column(String(50), ForeignKey("stylists.id"), index=True, nullable=False)
    
    # Times stored in UTC / timezone-aware DateTime
    start_time = Column(DateTime(timezone=True), index=True, nullable=False)
    end_time = Column(DateTime(timezone=True), nullable=False)
    
    # Status: 'CONFIRMED', 'CANCELLED', 'RESCHEDULED'
    status = Column(String(20), default="CONFIRMED", index=True, nullable=False)
    notes = Column(Text, nullable=True)

    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), nullable=False)
    updated_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc), nullable=False)

    # Relationships
    service = relationship("Service", back_populates="appointments")
    stylist = relationship("Stylist", back_populates="appointments")

    # Index on stylist_id and start_time for rapid collision lookups
    __table_args__ = (
        Index("idx_stylist_slot", "stylist_id", "start_time"),
    )
