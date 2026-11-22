import React from 'react';
import { STYLISTS } from '../data/salonData';
import { Clock, Calendar, Check, Sparkles } from 'lucide-react';

export default function Stylists({ onBookStylist }) {
  return (
    <section id="stylists" className="py-20 bg-[#F8EBDD]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-xs uppercase tracking-widest text-[#6F8065] font-bold">
            Masters of the Craft
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#292D28] mt-2 mb-4">
            Meet Your Resident Specialists
          </h2>
          <p className="text-sm sm:text-base text-[#292D28]/75 font-light">
            Each stylist at Sunrise Salon operates on a dedicated schedule to ensure zero rush and mindful, unhurried appointments.
          </p>
        </div>

        {/* Stylists Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {STYLISTS.map((stylist) => (
            <div
              key={stylist.id}
              className="bg-white rounded-3xl overflow-hidden shadow-lg border border-[#D98B73]/20 flex flex-col justify-between hover:-translate-y-1 transition-all duration-300"
            >
              <div>
                {/* Photo Header */}
                <div className="relative h-72 w-full overflow-hidden bg-stone-200">
                  <img
                    src={stylist.image}
                    alt={stylist.name}
                    className="w-full h-full object-cover object-top hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-4 right-4 bg-white/95 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold text-[#6F8065] shadow-sm flex items-center space-x-1">
                    <Sparkles className="w-3.5 h-3.5 text-[#D98B73]" />
                    <span>Resident Pro</span>
                  </div>
                </div>

                {/* Content */}
                <div className="p-6">
                  <span className="text-[11px] uppercase tracking-wider font-semibold text-[#D98B73] block mb-1">
                    {stylist.speciality}
                  </span>
                  <h3 className="font-serif text-2xl font-bold text-[#292D28]">
                    {stylist.name}
                  </h3>
                  <p className="text-xs text-[#292D28]/60 font-medium mb-3">
                    {stylist.role}
                  </p>

                  <p className="text-xs text-[#292D28]/80 leading-relaxed font-light mb-4">
                    {stylist.bio}
                  </p>

                  {/* Schedule Box */}
                  <div className="bg-[#FAF5EE] rounded-2xl p-4 border border-[#D98B73]/15 space-y-2">
                    <div className="flex items-start space-x-2.5">
                      <Calendar className="w-4 h-4 text-[#D98B73] mt-0.5 flex-shrink-0" />
                      <div className="text-xs">
                        <span className="font-bold text-[#292D28]">Working Days:</span>
                        <p className="text-[#292D28]/80 font-medium">{stylist.days}</p>
                      </div>
                    </div>
                    <div className="flex items-start space-x-2.5">
                      <Clock className="w-4 h-4 text-[#6F8065] mt-0.5 flex-shrink-0" />
                      <div className="text-xs">
                        <span className="font-bold text-[#292D28]">Hours:</span>
                        <p className="text-[#292D28]/80 font-medium">{stylist.hours}</p>
                      </div>
                    </div>
                  </div>

                  {/* Services Handled */}
                  <div className="mt-4">
                    <span className="text-[11px] font-bold text-[#292D28]/70 uppercase tracking-wider block mb-2">
                      Services Handled:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {stylist.services.map((svc) => (
                        <span
                          key={svc}
                          className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-[#F8EBDD] text-[#292D28]"
                        >
                          {svc}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Button */}
              <div className="p-6 pt-0">
                <button
                  onClick={() => onBookStylist(stylist)}
                  className="w-full py-3 rounded-xl bg-[#292D28] hover:bg-[#D98B73] text-white text-xs font-bold transition-all shadow-md"
                >
                  Book with {stylist.name.split(' ')[0]}
                </button>
              </div>

            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
