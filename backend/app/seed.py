from backend.app.database import SessionLocal, engine, Base
from backend.app.models.models import Stylist, Service, Appointment

def seed_database():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    try:
        # Check if already seeded
        if db.query(Stylist).first():
            return

        # 1. Seed Stylists
        stylists_data = [
            Stylist(
                id="anita-rao",
                name="Anita Rao",
                role="Senior Hair Stylist & Creative Director",
                specialties=["Haircut and Blow Dry"],
                service_ids=["womens-haircut", "mens-haircut", "blow-dry"],
                schedule_days="Monday to Saturday",
                schedule_hours="10:00 AM – 2:00 PM",
                available_days_indices=[1, 2, 3, 4, 5, 6],
                start_hour=10,
                end_hour=14,
                bio="With over 9 years of precision cutting experience, Anita blends timeless silhouettes with contemporary textures.",
                image="https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=800&q=80",
                rating="4.9",
                reviews_count=142
            ),
            Stylist(
                id="rahul-shetty",
                name="Rahul Shetty",
                role="Master Colorist & Scalp Specialist",
                specialties=["Hair Colour and Hair Spa"],
                service_ids=["hair-colour", "hair-spa"],
                schedule_days="Tuesday, Thursday and Saturday",
                schedule_hours="4:00 PM – 8:00 PM",
                available_days_indices=[2, 4, 6],
                start_hour=16,
                end_hour=20,
                bio="Certified by top European academies, Rahul specializes in multi-dimensional hair colour transformations and holistic scalp therapies.",
                image="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80",
                rating="4.95",
                reviews_count=189
            ),
            Stylist(
                id="kavya-nair",
                name="Kavya Nair",
                role="Holistic Aesthetician & Skin Therapist",
                specialties=["Facial and Clean-up"],
                service_ids=["facial", "clean-up"],
                schedule_days="Monday, Wednesday and Friday",
                schedule_hours="9:00 AM – 1:00 PM",
                available_days_indices=[1, 3, 5],
                start_hour=9,
                end_hour=13,
                bio="Kavya combines pure Ayurvedic organic botanical formulations with cutting-edge skincare techniques.",
                image="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=800&q=80",
                rating="5.0",
                reviews_count=167
            )
        ]

        for s in stylists_data:
            db.add(s)
        db.commit()

        # 2. Seed Services
        services_data = [
            Service(
                id="womens-haircut",
                name="Women's Haircut",
                category="Hair Styling",
                price=600,
                price_display="₹600",
                duration_mins=30,
                description="Precision consultation, customized architectural cut, scalp rinse, and signature polished blowout finish.",
                stylist_id="anita-rao",
                image="https://images.unsplash.com/photo-1560869713-7d0a29430803?auto=format&fit=crop&w=800&q=80",
                badge="Popular"
            ),
            Service(
                id="mens-haircut",
                name="Men's Haircut",
                category="Hair Styling",
                price=400,
                price_display="₹400",
                duration_mins=30,
                description="Tailored scissor cut, precision neck taper, clarifying wash, and lightweight matte styling paste.",
                stylist_id="anita-rao",
                image="https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=800&q=80",
                badge=None
            ),
            Service(
                id="blow-dry",
                name="Blow Dry",
                category="Hair Styling",
                price=500,
                price_display="₹500",
                duration_mins=30,
                description="Lustrous thermal styling, bouncy bounce or sleek finish with thermal protective botanical serums.",
                stylist_id="anita-rao",
                image="https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=800&q=80",
                badge=None
            ),
            Service(
                id="hair-colour",
                name="Hair Colour",
                category="Colour & Treatments",
                price=2500,
                price_display="From ₹2,500",
                duration_mins=30,
                description="Ammonia-free organic formulations, customized grey coverage, radiant balayage or tonal gloss glossing.",
                stylist_id="rahul-shetty",
                image="https://images.unsplash.com/photo-1562322140-8baeececf3df?auto=format&fit=crop&w=800&q=80",
                badge="Signature"
            ),
            Service(
                id="hair-spa",
                name="Hair Spa",
                category="Colour & Treatments",
                price=1200,
                price_display="₹1,200",
                duration_mins=30,
                description="Deep restorative hydration mask, steamed botanical infusion, and relaxing neck and scalp acupressure.",
                stylist_id="rahul-shetty",
                image="https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?auto=format&fit=crop&w=800&q=80",
                badge="Relaxing"
            ),
            Service(
                id="facial",
                name="Facial",
                category="Skin & Glow",
                price=1500,
                price_display="₹1,500",
                duration_mins=30,
                description="Radiance boosting botanical skin ritual with gentle lymphatic drainage and brightening antioxidant serum.",
                stylist_id="kavya-nair",
                image="https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=800&q=80",
                badge="Best Seller"
            ),
            Service(
                id="clean-up",
                name="Clean-up",
                category="Skin & Glow",
                price=800,
                price_display="₹800",
                duration_mins=30,
                description="Instant skin refresh with enzymatic exfoliation, extraction, soothing toner, and pore-refining herbal mask.",
                stylist_id="kavya-nair",
                image="https://images.unsplash.com/photo-1512290900672-1f02e6b0ce3f?auto=format&fit=crop&w=800&q=80",
                badge=None
            )
        ]

        for s in services_data:
            db.add(s)
        db.commit()

        # 3. Seed Initial Realistic Appointments
        initial_appointments = [
            Appointment(
                id="APT-1001",
                customer_name="Deepika Padukone",
                customer_phone="+91 98200 11223",
                customer_notes="Prefers layer cut with volume blowout",
                service_id="womens-haircut",
                stylist_id="anita-rao",
                appointment_date="2026-11-28",
                appointment_time="10:30 AM",
                duration_mins=30,
                price_charged="₹600",
                status="confirmed",
                channel="Tara Voice AI"
            ),
            Appointment(
                id="APT-1002",
                customer_name="Ranveer Singh",
                customer_phone="+91 98200 44556",
                customer_notes="Ammonia-free organic shade",
                service_id="hair-colour",
                stylist_id="rahul-shetty",
                appointment_date="2026-11-28",
                appointment_time="4:00 PM",
                duration_mins=30,
                price_charged="₹2,500",
                status="confirmed",
                channel="Website"
            )
        ]

        for a in initial_appointments:
            db.add(a)
        db.commit()

    finally:
        db.close()

if __name__ == "__main__":
    seed_database()
    print("Sunrise Salon database seeded successfully.")
