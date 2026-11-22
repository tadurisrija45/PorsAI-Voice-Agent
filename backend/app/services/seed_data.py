from sqlalchemy.orm import Session
from app.models.stylist import Stylist
from app.models.service import Service

SEED_STYLISTS = [
    {
        "id": "anita-rao",
        "name": "Anita Rao",
        "role": "Senior Hair Stylist & Director",
        "speciality": "Haircuts & Precision Styling",
        "bio": "With over 8 years curating chic silhouettes and effortless textures, Anita crafts custom cuts that complement your face structure and lifestyle.",
        "days_active": ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
        "start_hour": 10,
        "end_hour": 14,
        "hours_display": "10:00 AM – 2:00 PM (Mon–Sat)"
    },
    {
        "id": "rahul-shetty",
        "name": "Rahul Shetty",
        "role": "Colorist & Scalp Specialist",
        "speciality": "Hair Colour & Restorative Hair Spa",
        "bio": "Rahul specializes in organic tones, sun-kissed balayage, and intensive scalp wellness treatments using nourishing botanical extracts.",
        "days_active": ["Tue", "Thu", "Sat"],
        "start_hour": 16,
        "end_hour": 20,
        "hours_display": "4:00 PM – 8:00 PM (Tue, Thu, Sat)"
    },
    {
        "id": "kavya-nair",
        "name": "Kavya Nair",
        "role": "Lead Aesthetician & Skin Therapist",
        "speciality": "Facials & Deep Clean-ups",
        "bio": "Kavya blends modern skincare technology with gentle holistic massage techniques to deeply detoxify, hydrate, and revive tired skin.",
        "days_active": ["Mon", "Wed", "Fri"],
        "start_hour": 9,
        "end_hour": 13,
        "hours_display": "9:00 AM – 1:00 PM (Mon, Wed, Fri)"
    }
]

SEED_SERVICES = [
    {
        "id": "womens-haircut",
        "name": "Women's Haircut",
        "category": "Hair",
        "price_display": "₹600",
        "price_inr": 600,
        "duration_minutes": 30,
        "stylist_id": "anita-rao",
        "description": "Personalized consultation, precision hair wash, bespoke cut, and light blow-dry styling."
    },
    {
        "id": "mens-haircut",
        "name": "Men's Haircut",
        "category": "Hair",
        "price_display": "₹400",
        "price_inr": 400,
        "duration_minutes": 30,
        "stylist_id": "anita-rao",
        "description": "Classic or modern taper, scissor work, neck shave, and scalp rinse with premium pomade styling."
    },
    {
        "id": "blow-dry-styling",
        "name": "Blow Dry / Styling",
        "category": "Hair",
        "price_display": "₹500",
        "price_inr": 500,
        "duration_minutes": 30,
        "stylist_id": "anita-rao",
        "description": "Volumizing blowout, soft waves or sleek straightening for events or weekend glam."
    },
    {
        "id": "hair-colour",
        "name": "Hair Colour",
        "category": "Colour & Spa",
        "price_display": "From ₹2,500*",
        "price_inr": 2500,
        "duration_minutes": 30,
        "stylist_id": "rahul-shetty",
        "description": "Global tint, highlights, or balayage. *Starting from ₹2,500; final price depends on hair length & density."
    },
    {
        "id": "hair-spa",
        "name": "Hair Spa",
        "category": "Colour & Spa",
        "price_display": "₹1,200",
        "price_inr": 1200,
        "duration_minutes": 30,
        "stylist_id": "rahul-shetty",
        "description": "Deep conditioning steam ritual, acupressure scalp massage, and moisture lock treatment."
    },
    {
        "id": "facial",
        "name": "Facial",
        "category": "Skincare",
        "price_display": "₹1,500",
        "price_inr": 1500,
        "duration_minutes": 30,
        "stylist_id": "kavya-nair",
        "description": "Gentle lymphatic drainage, brightening vitamin-infused mask, and ultrasonic hydration infuse."
    },
    {
        "id": "clean-up",
        "name": "Clean-up",
        "category": "Skincare",
        "price_display": "₹800",
        "price_inr": 800,
        "duration_minutes": 30,
        "stylist_id": "kavya-nair",
        "description": "Pore cleansing, enzymatic exfoliation, blackhead extraction, and soothing antioxidant mist."
    }
]

def seed_database(db: Session):
    """
    Seed initial Sunrise Salon stylists and services if they don't exist yet.
    """
    # 1. Seed Stylists
    for s_data in SEED_STYLISTS:
        existing = db.query(Stylist).filter(Stylist.id == s_data["id"]).first()
        if not existing:
            db.add(Stylist(**s_data))
    db.commit()

    # 2. Seed Services
    for svc_data in SEED_SERVICES:
        existing_svc = db.query(Service).filter(Service.id == svc_data["id"]).first()
        if not existing_svc:
            db.add(Service(**svc_data))
    db.commit()
