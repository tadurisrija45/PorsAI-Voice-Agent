export const SALON_INFO = {
  name: "Sunrise Salon",
  tagline: "Your Beauty, Our Passion",
  description: "A sanctuary of mindful beauty, bespoke styling, and restorative wellness nestled in Indiranagar. Experience personalized care paired with real-time AI voice hospitality.",
  location: "12 Lake Road, Indiranagar, Bengaluru, Karnataka 560038",
  phone: "+91 98450 12345",
  email: "care@sunrisesalon.com",
  receptionist: "Tara",
  timezone: "Asia/Kolkata",
  hoursText: "Monday to Saturday, 9:00 AM – 8:00 PM",
  sundayStatus: "Closed",
  appointmentDurationMins: 30,
  minCancellationNoticeHours: 2,
  paymentMethods: ["UPI", "Cash", "Card"],
};

export const SERVICES = [
  {
    id: "womens-haircut",
    name: "Women's Haircut",
    category: "Hair Styling",
    price: 600,
    priceDisplay: "₹600",
    duration: "30 mins",
    description: "Precision consultation, customized architectural cut, scalp rinse, and signature polished blowout finish.",
    stylistName: "Anita Rao",
    image: "https://images.unsplash.com/photo-1560869713-7d0a29430803?auto=format&fit=crop&w=800&q=80",
    badge: "Popular"
  },
  {
    id: "mens-haircut",
    name: "Men's Haircut",
    category: "Hair Styling",
    price: 400,
    priceDisplay: "₹400",
    duration: "30 mins",
    description: "Tailored scissor cut, precision neck taper, clarifying wash, and lightweight matte styling paste.",
    stylistName: "Anita Rao",
    image: "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=800&q=80",
    badge: null
  },
  {
    id: "blow-dry",
    name: "Blow Dry",
    category: "Hair Styling",
    price: 500,
    priceDisplay: "₹500",
    duration: "30 mins",
    description: "Lustrous thermal styling, bouncy bounce or sleek finish with thermal protective botanical serums.",
    stylistName: "Anita Rao",
    image: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=800&q=80",
    badge: null
  },
  {
    id: "hair-colour",
    name: "Hair Colour",
    category: "Colour & Treatments",
    price: 2500,
    priceDisplay: "From ₹2,500",
    duration: "30 mins consult",
    description: "Ammonia-free organic formulations, customized grey coverage, radiant balayage or tonal gloss glossing.",
    stylistName: "Rahul Shetty",
    image: "https://images.unsplash.com/photo-1562322140-8baeececf3df?auto=format&fit=crop&w=800&q=80",
    badge: "Signature"
  },
  {
    id: "hair-spa",
    name: "Hair Spa",
    category: "Colour & Treatments",
    price: 1200,
    priceDisplay: "₹1,200",
    duration: "30 mins",
    description: "Deep restorative hydration mask, steamed botanical infusion, and relaxing neck and scalp acupressure.",
    stylistName: "Rahul Shetty",
    image: "https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?auto=format&fit=crop&w=800&q=80",
    badge: "Relaxing"
  },
  {
    id: "facial",
    name: "Facial",
    category: "Skin & Glow",
    price: 1500,
    priceDisplay: "₹1,500",
    duration: "30 mins",
    description: "Radiance boosting botanical skin ritual with gentle lymphatic drainage and brightening antioxidant serum.",
    stylistName: "Kavya Nair",
    image: "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=800&q=80",
    badge: "Best Seller"
  },
  {
    id: "clean-up",
    name: "Clean-up",
    category: "Skin & Glow",
    price: 800,
    priceDisplay: "₹800",
    duration: "30 mins",
    description: "Instant skin refresh with enzymatic exfoliation, extraction, soothing toner, and pore-refining herbal mask.",
    stylistName: "Kavya Nair",
    image: "https://images.unsplash.com/photo-1512290900672-1f02e6b0ce3f?auto=format&fit=crop&w=800&q=80",
    badge: null
  }
];

export const STYLISTS = [
  {
    id: "anita-rao",
    name: "Anita Rao",
    role: "Senior Hair Stylist & Creative Director",
    specialties: ["Haircut and Blow Dry"],
    serviceIds: ["womens-haircut", "mens-haircut", "blow-dry"],
    scheduleDays: "Monday to Saturday",
    scheduleHours: "10:00 AM – 2:00 PM",
    availableDaysIndices: [1, 2, 3, 4, 5, 6], // 1=Mon .. 6=Sat
    startHour: 10,
    endHour: 14,
    bio: "With over 9 years of precision cutting experience, Anita blends timeless silhouettes with contemporary textures to reveal each client's individual grace.",
    image: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=800&q=80",
    rating: "4.9",
    reviewsCount: 142
  },
  {
    id: "rahul-shetty",
    name: "Rahul Shetty",
    role: "Master Colorist & Scalp Specialist",
    specialties: ["Hair Colour and Hair Spa"],
    serviceIds: ["hair-colour", "hair-spa"],
    scheduleDays: "Tuesday, Thursday and Saturday",
    scheduleHours: "4:00 PM – 8:00 PM",
    availableDaysIndices: [2, 4, 6], // Tue, Thu, Sat
    startHour: 16,
    endHour: 20,
    bio: "Certified by top European academies, Rahul specializes in multi-dimensional hair colour transformations and holistic restorative scalp therapies.",
    image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80",
    rating: "4.95",
    reviewsCount: 189
  },
  {
    id: "kavya-nair",
    name: "Kavya Nair",
    role: "Holistic Aesthetician & Skin Therapist",
    specialties: ["Facial and Clean-up"],
    serviceIds: ["facial", "clean-up"],
    scheduleDays: "Monday, Wednesday and Friday",
    scheduleHours: "9:00 AM – 1:00 PM",
    availableDaysIndices: [1, 3, 5], // Mon, Wed, Fri
    startHour: 9,
    endHour: 13,
    bio: "Kavya combines pure Ayurvedic organic botanical formulations with cutting-edge skincare techniques to deliver unmatched relaxation and glowing skin.",
    image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=800&q=80",
    rating: "5.0",
    reviewsCount: 167
  }
];

export const TESTIMONIALS = [
  {
    id: 1,
    name: "Pooja Hegde",
    role: "Indiranagar Resident",
    comment: "Sunrise Salon is pure tranquility in Bangalore. Anita gave me the best layered haircut I've had in years, and talking to Tara to schedule was remarkably smooth!",
    rating: 5,
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80"
  },
  {
    id: 2,
    name: "Arjun Venkat",
    role: "Tech Lead",
    comment: "The precision of Rahul's hair spa and scalp treatment is unmatched. The ambient music, warm terracotta decor, and genuine hospitality make it worth every visit.",
    rating: 5,
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80"
  },
  {
    id: 3,
    name: "Meera Krishnan",
    role: "Architect & Designer",
    comment: "Kavya's facial rituals are magic. My skin felt renewed for weeks. Plus, the salon's aesthetic is calm, editorial, and deeply respectful of client time.",
    rating: 5,
    avatar: "https://images.unsplash.com/photo-1534751516642-a171edd25218?auto=format&fit=crop&w=200&q=80"
  }
];
