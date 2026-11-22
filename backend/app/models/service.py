from sqlalchemy import Column, String, Integer, Text, ForeignKey
from sqlalchemy.orm import relationship
from app.core.database import Base

class Service(Base):
    __tablename__ = "services"

    id = Column(String(50), primary_key=True, index=True) # e.g. 'womens-haircut'
    name = Column(String(100), nullable=False)
    category = Column(String(50), nullable=False) # 'Hair', 'Colour & Spa', 'Skincare'
    price_display = Column(String(50), nullable=False) # '₹600'
    price_inr = Column(Integer, nullable=False) # 600
    duration_minutes = Column(Integer, default=30, nullable=False)
    stylist_id = Column(String(50), ForeignKey("stylists.id"), nullable=False)
    description = Column(Text, nullable=True)

    # Relationships
    stylist = relationship("Stylist", back_populates="services")
    appointments = relationship("Appointment", back_populates="service")
