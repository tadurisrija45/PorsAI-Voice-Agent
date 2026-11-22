import React from 'react';
import { PhoneCall, Calendar, Sparkles, Clock, MapPin, CheckCircle2 } from 'lucide-react';

export default function Hero({ onOpenVoice, onOpenBooking }) {
  return (
    <section className="relative pt-32 pb-20 md:pt-40 md:pb-32 overflow-hidden">
      {/* Background Subtle Gradient Blobs */}
      <div className="absolute top-10 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[500px] pointer-events-none opacity-40">
        <div className="absolute top-0 right-10 w-96 h-96 bg-[#D98B73]/20 rounded-full blur-3xl" />
        <div className="absolute bottom-10 left-10 w-80 h-80 bg-[#6F8065]/15 rounded-full blur-3xl" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          
          {/* Left Column: Headlines & Call to Action */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            
            {/* Pill status */}
            <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-[#FAF5EE] border border-[#D98B73]/30 shadow-sm text-xs font-semibold text-[#6F8065]">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>AI Receptionist Live • 24/7 Voice Booking</span>
            </div>

            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#292D28] leading-[1.15]">
              Effortless beauty, <br />
              <span className="italic font-normal text-[#D98B73]">personalized rituals</span> <br />
              in Indiranagar.
            </h1>

            <p className="text-base sm:text-lg text-[#292D28]/80 max-w-2xl mx-auto lg:mx-0 leading-relaxed font-light">
              Welcome to <strong className="font-semibold text-[#292D28]">Sunrise Salon</strong>. From bespoke hair transformations by Anita & Rahul to restorative herbal facials by Kavya. Book instantly just by speaking with our voice receptionist.
            </p>

            {/* CTAs */}
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
              <button
                onClick={onOpenVoice}
                className="w-full sm:w-auto px-8 py-4 rounded-full bg-gradient-to-r from-[#D98B73] via-[#BD6F57] to-[#D98B73] text-white font-semibold text-base shadow-xl hover:shadow-2xl hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center space-x-3 group"
              >
                <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center group-hover:rotate-12 transition-transform">
                  <PhoneCall className="w-4 h-4 text-white" />
                </div>
                <div className="text-left">
                  <span className="text-xs uppercase tracking-wider block font-medium opacity-90">Talk to AI Receptionist</span>
                  <span className="text-base font-bold">Call Now • Free & Live</span>
                </div>
              </button>

              <button
                onClick={onOpenBooking}
                className="w-full sm:w-auto px-6 py-4 rounded-full bg-[#FAF5EE] border border-[#292D28]/20 text-[#292D28] font-semibold text-base hover:bg-white hover:border-[#D98B73] transition-all flex items-center justify-center space-x-2"
              >
                <Calendar className="w-5 h-5 text-[#6F8065]" />
                <span>Check Stylist Availability</span>
              </button>
            </div>

            {/* Trust Points */}
            <div className="pt-4 grid grid-cols-3 gap-2 sm:gap-4 border-t border-[#D98B73]/20 max-w-lg mx-auto lg:mx-0 text-left">
              <div>
                <p className="font-serif text-2xl font-bold text-[#292D28]">30m</p>
                <p className="text-xs text-[#292D28]/70">Bespoke Slots</p>
              </div>
              <div>
                <p className="font-serif text-2xl font-bold text-[#6F8065]">0 Hold</p>
                <p className="text-xs text-[#292D28]/70">Zero Waiting Time</p>
              </div>
              <div>
                <p className="font-serif text-2xl font-bold text-[#D98B73]">2 Hours</p>
                <p className="text-xs text-[#292D28]/70">Free Cancellation</p>
              </div>
            </div>

          </div>

          {/* Right Column: Imagery & Visual Badge */}
          <div className="lg:col-span-5 relative">
            <div className="relative mx-auto max-w-md lg:max-w-none">
              
              {/* Main Image with decorative border frame */}
              <div className="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-white aspect-[4/5] bg-stone-200">
                <img
                  src="https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=1000&q=80"
                  alt="Sunrise Salon interior and styling station"
                  className="w-full h-full object-cover transform hover:scale-105 transition-transform duration-700"
                />
                
                {/* Subtle vignette gradient */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#292D28]/80 via-transparent to-transparent" />
                
                <div className="absolute bottom-6 left-6 right-6 text-white">
                  <div className="flex items-center space-x-2 text-xs font-semibold uppercase tracking-wider text-[#F8EBDD]">
                    <MapPin className="w-4 h-4 text-[#D98B73]" />
                    <span>12 Lake Road, Indiranagar</span>
                  </div>
                  <p className="text-sm font-light text-white/90 mt-1">
                    Warm aesthetics, serene vibes & organic hair treatments.
                  </p>
                </div>
              </div>

              {/* Floating Voice Receptionist Interactive Card */}
              <div className="absolute -top-6 -left-6 sm:-left-8 bg-white/95 backdrop-blur-md rounded-2xl p-4 shadow-xl border border-[#D98B73]/20 flex items-center space-x-3.5 max-w-xs animate-bounce duration-1000">
                <div className="w-12 h-12 rounded-xl bg-[#D98B73]/15 flex items-center justify-center text-[#D98B73]">
                  <Sparkles className="w-6 h-6 animate-spin" />
                </div>
                <div>
                  <div className="flex items-center space-x-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">Voice Assistant Ready</span>
                  </div>
                  <p className="text-xs text-[#292D28] font-medium mt-0.5">
                    "Book a haircut with Anita for tomorrow at 11 AM"
                  </p>
                </div>
              </div>

              {/* Floating Stylist Hours Card */}
              <div className="absolute -bottom-6 -right-4 sm:-right-6 bg-white/95 backdrop-blur-md rounded-2xl p-4 shadow-xl border border-[#6F8065]/20 flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-[#6F8065]/15 flex items-center justify-center text-[#6F8065]">
                  <Clock className="w-5 h-5" />
                </div>
                <div className="text-xs">
                  <p className="font-bold text-[#292D28]">Open Mon–Sat</p>
                  <p className="text-[#292D28]/70">9:00 AM – 8:00 PM</p>
                  <p className="text-[10px] text-[#D98B73] font-semibold">Closed on Sundays</p>
                </div>
              </div>

            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
