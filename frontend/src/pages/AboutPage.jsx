import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Heart, Leaf, Shield, Award, Users, ArrowRight, Mic } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import { SALON_INFO } from '../data/salonData';

export default function AboutPage() {
  return (
    <div className="bg-[#FAF5EE] min-h-screen pb-24">
      
      <PageHeader
        title="Our Story & Philosophy"
        subtitle="A contemporary sanctuary where traditional Indian wellness rituals and precision European styling blend with conversational AI."
        breadcrumb="About Us"
        badge="Our Sanctuary"
      />

      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-16 space-y-16 sm:space-y-20">
        
        {/* Story Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          <div className="lg:col-span-6 space-y-6">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#D98B73] block">
              Founded in Indiranagar
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#292D28] leading-tight">
              Reimagining the Salon Experience as a Peaceful Ritual
            </h2>
            <p className="text-sm sm:text-base text-[#292D28]/80 leading-relaxed font-normal">
              Located on tranquil Lake Road in Indiranagar, Sunrise Salon was conceived as an antidote to frantic, rushed salon appointments. We believe that true grooming is not simply an aesthetic transformation — it is a moment of calm, grounding restoration.
            </p>
            <p className="text-sm sm:text-base text-[#292D28]/80 leading-relaxed font-normal">
              Every detail of our space, from our warm cream and terracotta architecture to our chemical-free organic infusions, is intentionally curated to bring you back to your best self.
            </p>

            <div className="pt-2 flex items-center gap-4">
              <Link
                to="/services"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#D98B73] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#B86851] shadow transition-all"
              >
                <span>View Our Rituals</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                to="/team"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#FAF5EE] text-[#292D28] text-xs font-semibold uppercase tracking-wider hover:bg-[#F8EBDD] border border-[#D98B73]/20 transition-all"
              >
                Meet Our Artisans
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-4">
                <img
                  src="https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=600&q=80"
                  alt="Styling Station"
                  className="rounded-3xl shadow-lg w-full aspect-[4/5] object-cover"
                />
                <div className="p-6 rounded-3xl bg-[#F8EBDD] border border-[#D98B73]/20 text-center">
                  <span className="font-serif text-3xl font-bold text-[#D98B73] block">100%</span>
                  <span className="text-xs text-[#292D28]/70 uppercase font-semibold tracking-wider">Organic Formulations</span>
                </div>
              </div>

              <div className="space-y-4 pt-8">
                <div className="p-6 rounded-3xl bg-[#6F8065] text-white text-center">
                  <span className="font-serif text-3xl font-bold block">30 Min</span>
                  <span className="text-xs text-white/80 uppercase font-semibold tracking-wider">Dedicated Precision</span>
                </div>
                <img
                  src="https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=600&q=80"
                  alt="Salon Ambience"
                  className="rounded-3xl shadow-lg w-full aspect-[4/5] object-cover"
                />
              </div>
            </div>
          </div>

        </div>

        {/* Pillars / Values Section */}
        <div className="bg-white rounded-3xl p-8 sm:p-14 shadow-sm border border-[#D98B73]/20">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#6F8065] block mb-2">
              Our Core Principles
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#292D28]">
              The Four Pillars of Sunrise Sanctuary
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-[#D98B73]/15 flex items-center justify-center text-[#D98B73]">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-lg font-bold text-[#292D28]">1. Artisan Specialization</h3>
              <p className="text-xs text-[#292D28]/70 leading-relaxed">
                Rather than jacks-of-all-trades, Anita, Rahul, and Kavya practice strictly within their mastery fields with disciplined individual calendars.
              </p>
            </div>

            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-[#6F8065]/15 flex items-center justify-center text-[#6F8065]">
                <Mic className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-lg font-bold text-[#292D28]">2. Conversational AI Hospitality</h3>
              <p className="text-xs text-[#292D28]/70 leading-relaxed">
                Tara greets every customer without phone tag, answers salon queries instantly, and connects directly to backend slot registries.
              </p>
            </div>

            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-[#D98B73]/15 flex items-center justify-center text-[#D98B73]">
                <Leaf className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-lg font-bold text-[#292D28]">3. Mindful Botanicals</h3>
              <p className="text-xs text-[#292D28]/70 leading-relaxed">
                We reject harsh ammonia and micro-toxins in favor of clinically proven plant oils, herbal clays, and restorative keratin peptides.
              </p>
            </div>

            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-[#6F8065]/15 flex items-center justify-center text-[#6F8065]">
                <Heart className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-lg font-bold text-[#292D28]">4. Respect For Your Time</h3>
              <p className="text-xs text-[#292D28]/70 leading-relaxed">
                Zero double-booking guarantee. When you book a 30-minute slot, your stylist's focus is dedicated 100% to you.
              </p>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
