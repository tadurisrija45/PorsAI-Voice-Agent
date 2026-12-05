import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Calendar, Clock, Star, Award, Scissors, CheckCircle2 } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import { STYLISTS, SERVICES } from '../data/salonData';

export default function TeamPage() {
  return (
    <div className="bg-[#FAF5EE] min-h-screen pb-24">
      
      <PageHeader
        title="Meet Our Master Stylists"
        subtitle="Our team is composed of seasoned artisans dedicated to individual beauty disciplines with strict dedicated working hours."
        breadcrumb="Our Team"
        badge="Styling Masters"
      />

      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        
        <div className="space-y-12">
          {STYLISTS.map((stylist, index) => {
            const stylistServices = SERVICES.filter(s => stylist.serviceIds.includes(s.id));
            const isEven = index % 2 === 0;

            return (
              <div
                key={stylist.id}
                className={`bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-[#D98B73]/20 grid grid-cols-1 lg:grid-cols-12 items-center`}
              >
                {/* Stylist Image (Col 5) */}
                <div className={`lg:col-span-5 h-full min-h-[360px] relative overflow-hidden ${isEven ? 'lg:order-1' : 'lg:order-2'}`}>
                  <img
                    src={stylist.image}
                    alt={stylist.name}
                    className="w-full h-full object-cover object-top hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                  
                  <div className="absolute bottom-4 left-4 right-4 text-white">
                    <div className="flex items-center gap-1.5 text-[#D98B73] mb-1">
                      <Star className="w-4 h-4 fill-current" />
                      <span className="text-xs font-bold text-white">{stylist.rating}</span>
                      <span className="text-[11px] text-white/70">({stylist.reviewsCount} reviews)</span>
                    </div>
                    <span className="text-xs font-serif uppercase tracking-wider text-[#D98B73]">
                      {stylist.role}
                    </span>
                    <h3 className="font-serif text-2xl font-bold">{stylist.name}</h3>
                  </div>
                </div>

                {/* Stylist Details & Schedule (Col 7) */}
                <div className={`lg:col-span-7 p-8 sm:p-10 flex flex-col justify-between ${isEven ? 'lg:order-2' : 'lg:order-1'}`}>
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <span className="px-3 py-1 rounded-full bg-[#6F8065]/15 text-[#6F8065] text-xs font-semibold uppercase tracking-wider">
                        {stylist.scheduleDays}
                      </span>
                      <span className="px-3 py-1 rounded-full bg-[#FAF5EE] border border-[#D98B73]/20 text-[#292D28] text-xs font-medium">
                        {stylist.scheduleHours}
                      </span>
                    </div>

                    <h3 className="font-serif text-3xl font-bold text-[#292D28] mb-3">
                      {stylist.name}
                    </h3>

                    <p className="text-sm text-[#292D28]/80 leading-relaxed mb-6 font-normal">
                      {stylist.bio}
                    </p>

                    {/* Dedicated Services */}
                    <div className="mb-6">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[#D98B73] mb-3 flex items-center gap-1.5">
                        <Scissors className="w-3.5 h-3.5" />
                        Signature Services Handled
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {stylistServices.map((srv) => (
                          <div
                            key={srv.id}
                            className="p-3 rounded-xl bg-[#FAF5EE] border border-[#D98B73]/20 flex items-center justify-between text-xs"
                          >
                            <span className="font-semibold text-[#292D28]">{srv.name}</span>
                            <span className="font-serif font-bold text-[#D98B73]">{srv.priceDisplay}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Booking CTA */}
                  <div className="pt-6 border-t border-[#F8EBDD] flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="text-xs text-[#292D28]/70">
                      <p>• 30-min booking intervals</p>
                      <p>• Database-enforced scheduling</p>
                    </div>

                    <Link
                      to={`/book?stylist=${stylist.id}`}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#D98B73] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#B86851] shadow transition-all"
                    >
                      <Calendar className="w-3.5 h-3.5" />
                      Book with {stylist.name.split(' ')[0]}
                    </Link>
                  </div>

                </div>
              </div>
            );
          })}
        </div>

      </div>

    </div>
  );
}
