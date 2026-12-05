from sqlalchemy import Column, String, Integer, Float, DateTime, ForeignKey, Text, JSON
from sqlalchemy.orm import relationship
from datetime import datetime
from backend.app.database import Base

class Stylist(Base):
    __tablename__ = "stylists"

    id = Column(String, primary_key=True, index=True)
    name = Column(String, nullable=False)
    role = Column(String, nullable=False)
    specialties = Column(JSON, nullable=False) # list of specialties
    service_ids = Column(JSON, nullable=False) # list of allowed service ids
    schedule_days = Column(String, nullable=False)
    schedule_hours = Column(String, nullable=False)
    available_days_indices = Column(JSON, nullable=False) # e.g. [1, 2, 3, 4, 5, 6] (1=Mon..6=Sat)
    start_hour = Column(Integer, nullable=False) # e.g. 10
    end_hour = Column(Integer, nullable=False) # e.g. 14
    bio = Column(Text, nullable=False)
    image = Column(String, nullable=False)
    rating = Column(String, default="5.0")
    reviews_count = Column(Integer, default=100)

    services = relationship("Service", back_populates="stylist")
    appointments = relationship("Appointment", back_populates="stylist")

class Service(Base):
    __tablename__ = "services"

    id = Column(String, primary_key=True, index=True)
    name = Column(String, nullable=False)
    category = Column(String, nullable=False)
    price = Column(Integer, nullable=False)
    price_display = Column(String, nullable=False)
    duration_mins = Column(Integer, default=30)
    description = Column(Text, nullable=False)
    stylist_id = Column(String, ForeignKey("stylists.id"), nullable=False)
    image = Column(String, nullable=False)
    badge = Column(String, nullable=True)

    stylist = relationship("Stylist", back_populates="services")
    appointments = relationship("Appointment", back_populates="service")

class Appointment(Base):
    __tablename__ = "appointments"

    id = Column(String, primary_key=True, index=True) # e.g. APT-84920
    customer_name = Column(String, nullable=False)
    customer_phone = Column(String, nullable=False, index=True)
    customer_notes = Column(Text, nullable=True)
    service_id = Column(String, ForeignKey("services.id"), nullable=False)
    stylist_id = Column(String, ForeignKey("stylists.id"), nullable=False)
    appointment_date = Column(String, nullable=False, index=True) # YYYY-MM-DD
    appointment_time = Column(String, nullable=False) # e.g. "10:30 AM"
    duration_mins = Column(Integer, default=30)
    price_charged = Column(String, nullable=False)
    status = Column(String, default="confirmed", index=True) # confirmed, rescheduled, cancelled, completed
    cancellation_reason = Column(Text, nullable=True)
    channel = Column(String, default="Website") # Website, Tara Voice AI
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    service = relationship("Service", back_populates="appointments")
    stylist = relationship("Stylist", back_populates="appointments")
