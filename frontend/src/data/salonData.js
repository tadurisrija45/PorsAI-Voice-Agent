export const SALON_INFO = {
  name: "Sunrise Salon",
  tagline: "Modern Hair & Skin Rituals in Indiranagar",
  description: "Experience bespoke hair styling, restorative spa treatments, and glow-inducing facial rituals in a warm, serene studio designed for mindful self-care.",
  address: "12 Lake Road, Indiranagar, Bengaluru",
  city: "Bengaluru, Karnataka 560038",
  phone: "+91 80 4123 9876",
  email: "hello@sunrisesalon.in",
  openingHours: "Monday to Saturday: 9:00 AM – 8:00 PM (Closed on Sundays)",
  appointmentDuration: "30 minutes",
  timezone: "Asia/Kolkata",
  cancellationPolicy: "Free cancellation up to 2 hours before your scheduled appointment."
};

export const STYLISTS = [
  {
    id: "anita-rao",
    name: "Anita Rao",
    role: "Senior Hair Stylist & Director",
    speciality: "Haircuts & Precision Styling",
    bio: "With over 8 years curating chic silhouettes and effortless textures, Anita crafts custom cuts that complement your face structure and lifestyle.",
    schedule: "Monday – Saturday: 10:00 AM – 2:00 PM",
    days: "Mon, Tue, Wed, Thu, Fri, Sat",
    hours: "10:00 AM – 2:00 PM",
    image: "https://images.unsplash.com/photo-1595152772835-219674b2a8a6?auto=format&fit=crop&w=800&q=80",
    services: ["Women's Haircut", "Men's Haircut", "Blow Dry & Styling"]
  },
  {
    id: "rahul-shetty",
    name: "Rahul Shetty",
    role: "Colorist & Scalp Specialist",
    speciality: "Hair Colour & Restorative Hair Spa",
    bio: "Rahul specializes in organic tones, sun-kissed balayage, and intensive scalp wellness treatments using nourishing botanical extracts.",
    schedule: "Tuesday, Thursday & Saturday: 4:00 PM – 8:00 PM",
    days: "Tue, Thu, Sat",
    hours: "4:00 PM – 8:00 PM",
    image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80",
    services: ["Hair Colour", "Hair Spa"]
  },
  {
    id: "kavya-nair",
    name: "Kavya Nair",
    role: "Lead Aesthetician & Skin Therapist",
    speciality: "Facials & Deep Clean-ups",
    bio: "Kavya blends modern skincare technology with gentle holistic massage techniques to deeply detoxify, hydrate, and revive tired skin.",
    schedule: "Monday, Wednesday & Friday: 9:00 AM – 1:00 PM",
    days: "Mon, Wed, Fri",
    hours: "9:00 AM – 1:00 PM",
    image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=800&q=80",
    services: ["Facial", "Clean-up"]
  }
];

export const SERVICES = [
  {
    id: "womens-haircut",
    name: "Women's Haircut",
    category: "Hair",
    price: "₹600",
    priceNumber: 600,
    duration: "30 mins",
    stylist: "Anita Rao",
    description: "Personalized consultation, precision hair wash, bespoke cut, and light blow-dry styling.",
    badge: "Popular"
  },
  {
    id: "mens-haircut",
    name: "Men's Haircut",
    category: "Hair",
    price: "₹400",
    priceNumber: 400,
    duration: "30 mins",
    stylist: "Anita Rao",
    description: "Classic or modern taper, scissor work, neck shave, and scalp rinse with premium pomade styling.",
    badge: null
  },
  {
    id: "blow-dry-styling",
    name: "Blow Dry / Styling",
    category: "Hair",
    price: "₹500",
    priceNumber: 500,
    duration: "30 mins",
    stylist: "Anita Rao",
    description: "Volumizing blowout, soft waves or sleek straightening for events or weekend glam.",
    badge: null
  },
  {
    id: "hair-colour",
    name: "Hair Colour",
    category: "Colour & Spa",
    price: "From ₹2,500*",
    priceNumber: 2500,
    duration: "Consultation / Session",
    stylist: "Rahul Shetty",
    description: "Global tint, highlights, or balayage. *Starting from ₹2,500; final price depends on hair length & density.",
    badge: "Custom"
  },
  {
    id: "hair-spa",
    name: "Hair Spa",
    category: "Colour & Spa",
    price: "₹1,200",
    priceNumber: 1200,
    duration: "30 mins",
    stylist: "Rahul Shetty",
    description: "Deep conditioning steam ritual, acupressure scalp massage, and moisture lock treatment.",
    badge: "Relaxing"
  },
  {
    id: "facial",
    name: "Revitalizing Facial",
    category: "Skincare",
    price: "₹1,500",
    priceNumber: 1500,
    duration: "30 mins",
    stylist: "Kavya Nair",
    description: "Gentle lymphatic drainage, brightening vitamin-infused mask, and ultrasonic hydration infuse.",
    badge: "Signature"
  },
  {
    id: "clean-up",
    name: "Skin Clean-up",
    category: "Skincare",
    price: "₹800",
    priceNumber: 800,
    duration: "30 mins",
    stylist: "Kavya Nair",
    description: "Pore cleansing, enzymatic exfoliation, blackhead extraction, and soothing antioxidant mist.",
    badge: null
  }
];

export const NOT_OFFERED = [
  "Nail art",
  "Waxing",
  "Bridal & party makeup",
  "Tattoos",
  "Home salon services"
];

export const FAQS = [
  {
    q: "How can I book an appointment?",
    a: "You can click the 'Call AI Receptionist' button to speak naturally in real time, or use our instant online booking button. Our AI receptionist will check live availability for Anita, Rahul, or Kavya and confirm your slot instantly."
  },
  {
    q: "What payment methods do you accept?",
    a: "We accept Cash, UPI (Google Pay, PhonePe, Paytm), and all major Credit/Debit Cards."
  },
  {
    q: "Can I walk in without an appointment?",
    a: "Walk-ins are warmly welcome! However, appointments receive priority. We strongly suggest booking in advance, especially for weekend slots with Anita and Rahul."
  },
  {
    q: "What is your cancellation and rescheduling policy?",
    a: "Free cancellation and rescheduling are available up to 2 hours before your appointment time. You can simply call our AI receptionist or manage it online."
  },
  {
    q: "What happens if I arrive late?",
    a: "We offer a 15-minute grace period. If you arrive more than 15 minutes late, we may need to adjust or reschedule your appointment to respect other guests' bookings."
  },
  {
    q: "Is parking available at the salon?",
    a: "Yes, dedicated street parking is available along 12 Lake Road right outside our studio."
  },
  {
    q: "Do you offer discounts or annual memberships?",
    a: "We do not offer seasonal discounts or memberships. Our pricing is transparent and reflects the high-grade organic products and individual attention each guest receives."
  },
  {
    q: "Do you offer nail art, waxing, or makeup?",
    a: "No, Sunrise Salon specializes exclusively in hair styling, hair colour & spa, and facial skincare. We do not provide nail art, waxing, makeup, tattoos, or home services."
  }
];
