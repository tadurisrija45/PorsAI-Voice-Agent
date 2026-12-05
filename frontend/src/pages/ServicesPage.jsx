import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Calendar, Clock, Check, Scissors, AlertCircle, ArrowRight } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import { SERVICES, SALON_INFO } from '../data/salonData';

export default function ServicesPage() {
  const [activeCategory, setActiveCategory] = useState('All');

  const categories = ['All', 'Hair Styling', 'Colour & Treatments', 'Skin & Glow'];

  const filteredServices = activeCategory === 'All'
    ? SERVICES
    : SERVICES.filter(s => s.category === activeCategory);

  return (
    <div className="bg-[#FAF5EE] min-h-screen pb-24">
      
      <PageHeader
        title="Sanctuary Services & Rituals"
        subtitle="Explore our seven curated signature services. Every ritual is 30 minutes of dedicated artisan attention using organic formulations."
        breadcrumb="Services"
        badge="Salon Menu"
      />

      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        
        {/* Category Filter Pills */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-12">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-5 py-2.5 rounded-full text-xs font-semibold tracking-wider transition-all duration-200 ${
                activeCategory === cat
                  ? 'bg-[#D98B73] text-white shadow-md'
                  : 'bg-white text-[#292D28]/80 hover:bg-[#F8EBDD] border border-[#D98B73]/20'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Services Grid (All 7 services) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredServices.map((service) => (
            <div
              key={service.id}
              className="bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-[#D98B73]/20 flex flex-col group"
            >
              <div className="aspect-[16/10] overflow-hidden relative">
                <img
                  src={service.image}
                  alt={service.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent"></div>
                
                {service.badge && (
                  <span className="absolute top-4 right-4 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#D98B73] text-white shadow-md">
                    {service.badge}
                  </span>
                )}

                <div className="absolute bottom-3 left-4 flex items-center gap-2 text-white text-xs">
                  <span className="flex items-center gap-1 bg-black/60 px-2.5 py-1 rounded-md backdrop-blur-sm">
                    <Clock className="w-3.5 h-3.5 text-[#D98B73]" />
                    {service.duration}
                  </span>
                </div>
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-baseline justify-between mb-2">
                    <span className="text-[11px] uppercase tracking-wider text-[#6F8065] font-semibold">
                      {service.category}
                    </span>
                    <span className="font-serif text-2xl font-bold text-[#D98B73]">
                      {service.priceDisplay}
                    </span>
                  </div>

                  <h3 className="font-serif text-xl font-bold text-[#292D28] mb-2">
                    {service.name}
                  </h3>

                  <p className="text-xs text-[#292D28]/70 leading-relaxed mb-6 font-normal">
                    {service.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-[#F8EBDD] flex items-center justify-between">
                  <div className="text-xs">
                    <span className="text-[#292D28]/60 block text-[10px] uppercase font-semibold">Dedicated Stylist</span>
                    <strong className="text-[#292D28]">{service.stylistName}</strong>
                  </div>

                  <Link
                    to={`/book?service=${service.id}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#D98B73] text-white text-xs font-semibold hover:bg-[#B86851] transition-colors shadow-sm"
                  >
                    <span>Book Now</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Salon Scope Notice (No unsupported services) */}
        <div className="mt-16 p-6 rounded-3xl bg-[#F8EBDD] border border-[#D98B73]/30 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#6F8065] text-white flex items-center justify-center flex-shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-serif text-base font-bold text-[#292D28]">Our Dedicated Service Philosophy</h4>
              <p className="text-xs text-[#292D28]/75">
                We specialize strictly in premium Hair and Facial wellness rituals. We do not offer nail treatments, waxing, makeup, tattoos or home services.
              </p>
            </div>
          </div>

          <Link
            to="/voice-receptionist"
            className="whitespace-nowrap px-5 py-2.5 rounded-full bg-[#6F8065] text-white text-xs font-semibold hover:bg-[#52614B] transition-colors"
          >
            Ask Tara about Services
          </Link>
        </div>

      </div>

    </div>
  );
}
