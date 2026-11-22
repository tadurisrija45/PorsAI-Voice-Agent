from sqlalchemy import Column, String, Integer, Text, JSON
from sqlalchemy.orm import relationship
from app.core.database import Base

class Stylist(Base):
    __tablename__ = "stylists"

    id = Column(String(50), primary_key=True, index=True) # e.g. 'anita-rao'
    name = Column(String(100), nullable=False)
    role = Column(String(100), nullable=False)
    speciality = Column(String(150), nullable=False)
    bio = Column(Text, nullable=True)
    
    # Schedule definition
    days_active = Column(JSON, nullable=False) # e.g. ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
    start_hour = Column(Integer, nullable=False) # e.g. 10 (10:00 AM)
    end_hour = Column(Integer, nullable=False)   # e.g. 14 (2:00 PM)
    hours_display = Column(String(100), nullable=False)

    # Relationships
    services = relationship("Service", back_populates="stylist", cascade="all, delete-orphan")
    appointments = relationship("Appointment", back_populates="stylist")
