import React from 'react';
import { SALON_INFO } from '../data/salonData';
import { MapPin, Phone, Mail, Clock, Sparkles } from 'lucide-react';

export default function Footer({ onOpenVoice }) {
  return (
    <footer id="contact" className="bg-[#292D28] text-[#F8EBDD] pt-16 pb-12 border-t-4 border-[#D98B73]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/10">
          
          {/* Brand Info */}
          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-full bg-[#D98B73] flex items-center justify-center text-white shadow-md">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <span className="font-serif text-2xl font-bold tracking-tight text-white">
                Sunrise Salon
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#F8EBDD]/70 font-light max-w-sm leading-relaxed">
              {SALON_INFO.description}
            </p>
            <div className="pt-2">
              <button
                onClick={onOpenVoice}
                className="px-5 py-2.5 rounded-full bg-[#D98B73] hover:bg-[#BD6F57] text-white text-xs font-bold transition-all shadow-md inline-flex items-center space-x-2"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>Call AI Receptionist Now</span>
              </button>
            </div>
          </div>

          {/* Location & Contact */}
          <div className="lg:col-span-4 space-y-3">
            <h4 className="font-serif text-lg font-bold text-white mb-4">
              Visit Our Studio
            </h4>
            <div className="flex items-start space-x-3 text-xs text-[#F8EBDD]/80">
              <MapPin className="w-4 h-4 text-[#D98B73] mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-medium text-white">{SALON_INFO.address}</p>
                <p>{SALON_INFO.city}</p>
                <p className="text-[11px] text-[#6F8065] font-semibold mt-1">Street parking available on Lake Road</p>
              </div>
            </div>
            <div className="flex items-center space-x-3 text-xs text-[#F8EBDD]/80">
              <Phone className="w-4 h-4 text-[#D98B73] flex-shrink-0" />
              <span>{SALON_INFO.phone}</span>
            </div>
            <div className="flex items-center space-x-3 text-xs text-[#F8EBDD]/80">
              <Mail className="w-4 h-4 text-[#D98B73] flex-shrink-0" />
              <span>{SALON_INFO.email}</span>
            </div>
          </div>

          {/* Hours & Policies */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="font-serif text-lg font-bold text-white mb-4">
              Hours & Policies
            </h4>
            <div className="flex items-start space-x-3 text-xs text-[#F8EBDD]/80">
              <Clock className="w-4 h-4 text-[#6F8065] mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-medium text-white">Mon – Sat: 9:00 AM – 8:00 PM</p>
                <p className="text-red-400 font-semibold mt-0.5">Sunday: Closed</p>
              </div>
            </div>
            <div className="pt-2 text-xs text-[#F8EBDD]/60 leading-relaxed font-light">
              <p>• Appointments: 30-min duration</p>
              <p>• Free cancellation up to 2 hours before</p>
              <p>• Payments: UPI, Cards & Cash</p>
            </div>
          </div>

        </div>

        {/* Bottom Credits */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-[#F8EBDD]/50 space-y-4 sm:space-y-0">
          <p>© {new Date().getFullYear()} Sunrise Salon. All rights reserved.</p>
          <p className="text-[11px]">
            PorsAI Forward Deployed Engineer Assignment • AI Voice Receptionist
          </p>
        </div>

      </div>
    </footer>
  );
}
