import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Sparkles, Mic, Calendar, Clock, Star, ShieldCheck, Heart, 
  ArrowRight, CheckCircle2, Scissors, Flower2, Award, Users 
} from 'lucide-react';
import { SALON_INFO, SERVICES, STYLISTS, TESTIMONIALS } from '../data/salonData';

export default function HomePage() {
  const featuredServices = SERVICES.slice(0, 4);

  return (
    <div className="bg-[#FAF5EE] min-h-screen">
      
      {/* 1. HERO SECTION */}
      <section className="relative w-full overflow-hidden bg-gradient-to-b from-[#F8EBDD] via-[#FAF5EE] to-[#FAF5EE] pt-8 sm:pt-12 pb-16 sm:pb-24 lg:pt-16 lg:pb-28">
        {/* Soft aesthetic glow blobs */}
        <div className="absolute top-10 left-1/2 -translate-x-1/2 w-full max-w-3xl h-[350px] bg-[#D98B73]/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Content Column */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#D98B73]/15 border border-[#D98B73]/30 text-[#D98B73] text-xs font-semibold uppercase tracking-widest">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Indiranagar's Premier Hair & Wellness Sanctuary</span>
              </div>

              <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-[#292D28] tracking-tight leading-[1.15]">
                Your Beauty, <br />
                <span className="italic font-normal text-[#D98B73]">Our Passion.</span>
              </h1>

              <p className="text-base sm:text-lg text-[#292D28]/80 leading-relaxed max-w-xl mx-auto lg:mx-0 font-normal">
                Indulge in tailored haircut artistry, master balayage, and therapeutic Ayurvedic skin rituals. Meet <strong className="font-semibold text-[#292D28]">Tara</strong>, our conversational AI receptionist ready to answer your questions and manage your bookings in real time.
              </p>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
                <Link
                  to="/book"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-[#D98B73] text-white text-sm font-semibold tracking-wide hover:bg-[#B86851] shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200"
                >
                  <Calendar className="w-4 h-4" />
                  Book Appointment
                </Link>

                <Link
                  to="/voice-receptionist"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-[#6F8065] text-white text-sm font-semibold tracking-wide hover:bg-[#52614B] shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200"
                >
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
                  </span>
                  <Mic className="w-4 h-4 text-white" />
                  Talk to Tara (AI Voice)
                </Link>
              </div>

              {/* Quick Trust Highlights */}
              <div className="pt-6 border-t border-[#D98B73]/20 flex flex-wrap items-center justify-center lg:justify-start gap-6 text-xs text-[#292D28]/70">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#6F8065]" />
                  <span>30-Min Precision Slots</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#6F8065]" />
                  <span>Verified Master Stylists</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#6F8065]" />
                  <span>Transparent Pricing</span>
                </div>
              </div>
            </div>

            {/* Right Visual Composition */}
            <div className="lg:col-span-5 relative">
              <div className="relative mx-auto max-w-md lg:max-w-none">
                {/* Main Luxury Salon Image */}
                <div className="aspect-[4/5] rounded-3xl overflow-hidden shadow-2xl border-4 border-white/60 relative group">
                  <img
                    src="https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?auto=format&fit=crop&w=1000&q=80"
                    alt="Sunrise Salon Luxury Experience"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#292D28]/60 via-transparent to-transparent"></div>
                  
                  {/* Floating AI Receptionist Badge */}
                  <div className="absolute bottom-5 left-5 right-5 p-4 rounded-2xl bg-white/95 backdrop-blur-md shadow-lg border border-[#D98B73]/20">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-[#6F8065] flex items-center justify-center text-white flex-shrink-0">
                        <Mic className="w-5 h-5 animate-pulse" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <p className="text-xs font-bold text-[#292D28] font-serif">Tara • AI Receptionist</p>
                          <span className="text-[10px] text-[#6F8065] font-semibold uppercase tracking-wider bg-[#6F8065]/10 px-2 py-0.5 rounded-full">
                            Online
                          </span>
                        </div>
                        <p className="text-[11px] text-[#292D28]/70 truncate">
                          "Hello! Would you like to check Rahul's or Anita's availability?"
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Decorative background accent card */}
                <div className="absolute bottom-0 left-0 w-32 h-32 bg-[#D98B73]/20 rounded-full blur-2xl -z-10 pointer-events-none"></div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 2. FEATURED SERVICES SECTION */}
      <section className="py-20 bg-[#F8EBDD]/50 border-y border-[#D98B73]/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest text-[#D98B73] block mb-2">
                Tailored Services
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#292D28]">
                Signature Salon Experiences
              </h2>
            </div>
            <Link
              to="/services"
              className="mt-4 md:mt-0 inline-flex items-center gap-2 text-sm font-semibold text-[#D98B73] hover:text-[#B86851] transition-colors group"
            >
              <span>Explore All 7 Services</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredServices.map((service) => (
              <div
                key={service.id}
                className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-[#D98B73]/15 flex flex-col group"
              >
                <div className="aspect-[4/3] overflow-hidden relative">
                  <img
                    src={service.image}
                    alt={service.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  {service.badge && (
                    <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#D98B73] text-white shadow-sm">
                      {service.badge}
                    </span>
                  )}
                  <span className="absolute bottom-3 left-3 px-2.5 py-1 rounded-md text-xs font-semibold bg-[#292D28]/80 text-white backdrop-blur-sm">
                    {service.duration}
                  </span>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[11px] uppercase tracking-wider text-[#6F8065] font-semibold">
                        {service.category}
                      </span>
                      <span className="font-serif text-lg font-bold text-[#D98B73]">
                        {service.priceDisplay}
                      </span>
                    </div>
                    <h3 className="font-serif text-lg font-bold text-[#292D28] mb-2">
                      {service.name}
                    </h3>
                    <p className="text-xs text-[#292D28]/70 leading-relaxed mb-4 line-clamp-2">
                      {service.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#F8EBDD] flex items-center justify-between">
                    <span className="text-[11px] text-[#292D28]/60">
                      By <strong className="text-[#292D28]">{service.stylistName}</strong>
                    </span>
                    <Link
                      to={`/book?service=${service.id}`}
                      className="px-3 py-1.5 rounded-lg bg-[#FAF5EE] text-[#D98B73] hover:bg-[#D98B73] hover:text-white text-xs font-semibold transition-colors"
                    >
                      Book Now
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* 3. WHY CHOOSE SUNRISE SALON */}
      <section className="py-20 bg-[#FAF5EE]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#6F8065] block mb-2">
              The Sunrise Difference
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#292D28]">
              Where Precision Meets Serenity
            </h2>
            <p className="mt-3 text-sm text-[#292D28]/75 leading-relaxed">
              We cultivate a calming, unhurried atmosphere paired with state-of-the-art booking convenience.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-[#D98B73]/15 hover:-translate-y-1 transition-all">
              <div className="w-12 h-12 rounded-2xl bg-[#D98B73]/15 flex items-center justify-center text-[#D98B73] mb-6">
                <Scissors className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl font-bold text-[#292D28] mb-3">Master Craftsmen</h3>
              <p className="text-sm text-[#292D28]/70 leading-relaxed">
                Anita Rao, Rahul Shetty, and Kavya Nair specialize in defined crafts with fixed dedicated schedules to guarantee uncompromised focus.
              </p>
            </div>

            <div className="bg-white p-8 rounded-3xl shadow-sm border border-[#D98B73]/15 hover:-translate-y-1 transition-all">
              <div className="w-12 h-12 rounded-2xl bg-[#6F8065]/15 flex items-center justify-center text-[#6F8065] mb-6">
                <Mic className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl font-bold text-[#292D28] mb-3">Instant AI Voice Hospitality</h3>
              <p className="text-sm text-[#292D28]/70 leading-relaxed">
                Tara greets you in conversational voice, checks real-time slot availability, books instantly, and answers salon queries effortlessly.
              </p>
            </div>

            <div className="bg-white p-8 rounded-3xl shadow-sm border border-[#D98B73]/15 hover:-translate-y-1 transition-all">
              <div className="w-12 h-12 rounded-2xl bg-[#D98B73]/15 flex items-center justify-center text-[#D98B73] mb-6">
                <Flower2 className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl font-bold text-[#292D28] mb-3">Botanical Luxury</h3>
              <p className="text-sm text-[#292D28]/70 leading-relaxed">
                We formulate treatments with organic botanical essences, free from harsh ammonia, delivering long-lasting scalp and skin vitality.
              </p>
            </div>
          </div>

        </div>
      </section>

      {/* 4. MEET OUR STYLISTS PREVIEW */}
      <section className="py-20 bg-gradient-to-b from-[#FAF5EE] to-[#F8EBDD]/60 border-t border-[#D98B73]/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest text-[#D98B73] block mb-2">
                Our Specialists
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#292D28]">
                Bespoke Styling Masters
              </h2>
            </div>
            <Link
              to="/team"
              className="mt-4 md:mt-0 inline-flex items-center gap-2 text-sm font-semibold text-[#D98B73] hover:text-[#B86851] transition-colors group"
            >
              <span>View Full Schedule & Bios</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {STYLISTS.map((stylist) => (
              <div
                key={stylist.id}
                className="bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-[#D98B73]/15 group"
              >
                <div className="aspect-[4/5] overflow-hidden relative">
                  <img
                    src={stylist.image}
                    alt={stylist.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#292D28]/80 via-transparent to-transparent"></div>
                  <div className="absolute bottom-4 left-4 right-4 text-white">
                    <p className="text-xs font-medium text-[#D98B73] uppercase tracking-wider">{stylist.role}</p>
                    <h3 className="font-serif text-2xl font-bold">{stylist.name}</h3>
                  </div>
                </div>

                <div className="p-6">
                  <div className="mb-4">
                    <span className="text-[11px] uppercase tracking-wider text-[#6F8065] font-semibold block mb-1">
                      Speciality
                    </span>
                    <p className="text-sm font-medium text-[#292D28]">
                      {stylist.specialties.join(", ")}
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-[#FAF5EE] border border-[#D98B73]/20 mb-5 text-xs text-[#292D28]/80 space-y-1">
                    <p><strong className="text-[#292D28]">Days:</strong> {stylist.scheduleDays}</p>
                    <p><strong className="text-[#292D28]">Hours:</strong> {stylist.scheduleHours}</p>
                  </div>

                  <Link
                    to={`/book?stylist=${stylist.id}`}
                    className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#D98B73] text-white text-xs font-semibold hover:bg-[#B86851] transition-colors"
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    Book with {stylist.name.split(' ')[0]}
                  </Link>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* 5. TESTIMONIALS */}
      <section className="py-20 bg-[#FAF5EE]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#6F8065] block mb-2">
              Guest Reflections
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#292D28]">
              Loved by Bengaluru's Discerning Patrons
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {TESTIMONIALS.map((t) => (
              <div
                key={t.id}
                className="bg-white p-8 rounded-3xl shadow-sm border border-[#D98B73]/15 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-1 text-[#D98B73] mb-4">
                    {[...Array(t.rating)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                  <p className="text-sm text-[#292D28]/80 italic leading-relaxed mb-6 font-serif">
                    "{t.comment}"
                  </p>
                </div>

                <div className="flex items-center gap-3 pt-4 border-t border-[#F8EBDD]">
                  <img
                    src={t.avatar}
                    alt={t.name}
                    className="w-10 h-10 rounded-full object-cover border border-[#D98B73]/30"
                  />
                  <div>
                    <h4 className="font-serif text-sm font-bold text-[#292D28]">{t.name}</h4>
                    <p className="text-xs text-[#292D28]/60">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* 6. CALL TO ACTION BANNER */}
      <section className="py-16 bg-[#292D28] text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <span className="inline-block px-3.5 py-1 rounded-full bg-[#D98B73]/20 text-[#D98B73] text-xs font-semibold uppercase tracking-widest">
            Ready For Your Transformation?
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-white">
            Experience Sunrise Salon & Meet Tara Today
          </h2>
          <p className="text-sm sm:text-base text-[#F8EBDD]/75 max-w-xl mx-auto font-normal">
            Located at 12 Lake Road, Indiranagar. Open Monday to Saturday, 9 AM to 8 PM. Appointments recommended.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
            <Link
              to="/book"
              className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-[#D98B73] text-white text-sm font-semibold hover:bg-[#B86851] transition-all shadow-lg"
            >
              Book an Appointment
            </Link>
            <Link
              to="/voice-receptionist"
              className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-[#3C423B] border border-[#6F8065] text-white text-sm font-semibold hover:bg-[#6F8065] transition-all"
            >
              Start AI Voice Conversation
            </Link>
          </div>
        </div>
      </section>

    </div>
  );
}
