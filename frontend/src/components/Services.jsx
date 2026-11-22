import React, { useState } from 'react';
import { SERVICES, NOT_OFFERED } from '../data/salonData';
import { Sparkles, Clock, User, Ban, ArrowRight } from 'lucide-react';

export default function Services({ onSelectService }) {
  const [activeCategory, setActiveCategory] = useState('All');

  const categories = ['All', 'Hair', 'Colour & Spa', 'Skincare'];

  const filteredServices = activeCategory === 'All'
    ? SERVICES
    : SERVICES.filter(s => s.category === activeCategory);

  return (
    <section id="services" className="py-20 bg-[#FAF5EE] border-y border-[#D98B73]/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs uppercase tracking-widest text-[#D98B73] font-bold">
            Transparent Menu & Pricing
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#292D28] mt-2 mb-4">
            Curated Services, Honest Craft
          </h2>
          <p className="text-sm sm:text-base text-[#292D28]/75 font-light">
            Each appointment is dedicated to individual attention. Every service is provided in focused 30-minute blocks by our experienced resident stylists.
          </p>

          {/* Filter Pills */}
          <div className="flex flex-wrap items-center justify-center gap-2 mt-8">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-5 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all ${
                  activeCategory === cat
                    ? 'bg-[#292D28] text-[#F8EBDD] shadow-sm'
                    : 'bg-white text-[#292D28] border border-[#292D28]/15 hover:border-[#D98B73]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredServices.map((service) => (
            <div
              key={service.id}
              className="group bg-white rounded-2xl p-6 shadow-sm hover:shadow-xl border border-[#D98B73]/15 transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                {/* Header with Badge & Price */}
                <div className="flex items-start justify-between gap-2 mb-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#6F8065]">
                    {service.category}
                  </span>
                  {service.badge && (
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#D98B73]/15 text-[#D98B73]">
                      {service.badge}
                    </span>
                  )}
                </div>

                <h3 className="font-serif text-xl font-bold text-[#292D28] group-hover:text-[#D98B73] transition-colors">
                  {service.name}
                </h3>
                
                <p className="text-xs text-[#292D28]/70 mt-2 leading-relaxed font-light">
                  {service.description}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-[#F8EBDD]">
                <div className="flex items-center justify-between text-xs text-[#292D28]/70 mb-3">
                  <div className="flex items-center space-x-1.5">
                    <User className="w-3.5 h-3.5 text-[#D98B73]" />
                    <span className="font-medium text-[#292D28]">{service.stylist}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Clock className="w-3.5 h-3.5 text-[#6F8065]" />
                    <span>{service.duration}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="text-2xl font-serif font-bold text-[#292D28]">
                    {service.price}
                  </div>
                  <button
                    onClick={() => onSelectService(service)}
                    className="px-4 py-2 rounded-xl bg-[#F8EBDD] hover:bg-[#D98B73] hover:text-white text-[#292D28] text-xs font-bold transition-all flex items-center space-x-1.5"
                  >
                    <span>Book Slot</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Explicit What We Don't Offer Notice */}
        <div className="mt-14 max-w-4xl mx-auto bg-white/70 border border-[#292D28]/10 rounded-2xl p-6 sm:p-8">
          <div className="flex items-start space-x-4">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex-shrink-0 flex items-center justify-center text-amber-700">
              <Ban className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-serif text-base font-bold text-[#292D28]">
                Services We Proudly Specialize In (And What We Don't Do)
              </h4>
              <p className="text-xs text-[#292D28]/80 mt-1 leading-relaxed">
                To maintain the highest quality and hygiene standards, Sunrise Salon concentrates strictly on hair and facial skincare rituals.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <span className="text-xs text-[#292D28]/60 font-semibold uppercase tracking-wider self-center mr-1">
                  We do NOT offer:
                </span>
                {NOT_OFFERED.map((item) => (
                  <span
                    key={item}
                    className="px-3 py-1 rounded-full text-xs font-medium bg-red-50 text-red-700 border border-red-200/60"
                  >
                    ✕ {item}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
