import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, MapPin, Phone, Mail, Clock, ShieldCheck, Heart, Mic } from 'lucide-react';
import { SALON_INFO } from '../data/salonData';

export default function Footer() {
  return (
    <footer className="bg-[#292D28] text-[#F8EBDD] pt-16 pb-8 border-t border-[#D98B73]/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          
          {/* Brand Column */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-[#D98B73] flex items-center justify-center text-white">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <span className="font-serif text-2xl font-bold tracking-tight text-white">
                {SALON_INFO.name}
              </span>
            </div>
            <p className="text-sm text-[#F8EBDD]/75 leading-relaxed">
              {SALON_INFO.description}
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#3C423B] border border-[#6F8065]/40 text-xs text-[#8FA185]">
              <Mic className="w-3.5 h-3.5 text-[#D98B73]" />
              <span>Voice Receptionist <strong>Tara</strong> Ready</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-serif text-lg font-semibold text-white mb-4">Quick Navigation</h4>
            <ul className="space-y-2.5 text-sm text-[#F8EBDD]/80">
              <li>
                <Link to="/" className="hover:text-[#D98B73] transition-colors">Home Experience</Link>
              </li>
              <li>
                <Link to="/services" className="hover:text-[#D98B73] transition-colors">Our Services & Pricing</Link>
              </li>
              <li>
                <Link to="/team" className="hover:text-[#D98B73] transition-colors">Meet Our Stylists</Link>
              </li>
              <li>
                <Link to="/book" className="hover:text-[#D98B73] transition-colors">Book an Appointment</Link>
              </li>
              <li>
                <Link to="/my-appointments" className="hover:text-[#D98B73] transition-colors">Manage My Appointments</Link>
              </li>
              <li>
                <Link to="/voice-receptionist" className="hover:text-[#D98B73] transition-colors flex items-center gap-1.5 text-[#D98B73]">
                  <Mic className="w-3.5 h-3.5" />
                  Voice Receptionist (Tara)
                </Link>
              </li>
            </ul>
          </div>

          {/* Salon Hours & Rules */}
          <div>
            <h4 className="font-serif text-lg font-semibold text-white mb-4">Sanctuary Hours</h4>
            <ul className="space-y-3 text-sm text-[#F8EBDD]/80">
              <li className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-[#D98B73] mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-medium text-white">Mon – Sat</p>
                  <p className="text-xs text-[#F8EBDD]/70">9:00 AM – 8:00 PM</p>
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-[#6F8065] mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-medium text-white">Sunday</p>
                  <p className="text-xs text-rose-300 font-semibold">Closed for Rest & Renewal</p>
                </div>
              </li>
              <li className="text-xs text-[#F8EBDD]/60 pt-1">
                • 30-Minute precision appointments<br />
                • Cancellation requires 2 hrs notice
              </li>
            </ul>
          </div>

          {/* Sanctuary Location & Contact */}
          <div>
            <h4 className="font-serif text-lg font-semibold text-white mb-4">Indiranagar Studio</h4>
            <ul className="space-y-3 text-sm text-[#F8EBDD]/80">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#D98B73] mt-0.5 flex-shrink-0" />
                <span className="text-xs leading-relaxed">{SALON_INFO.location}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#D98B73] flex-shrink-0" />
                <span className="text-xs">{SALON_INFO.phone}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#D98B73] flex-shrink-0" />
                <span className="text-xs">{SALON_INFO.email}</span>
              </li>
              <li className="pt-2">
                <span className="text-[11px] uppercase tracking-wider text-[#6F8065] font-semibold block mb-1">
                  Accepted Payments
                </span>
                <div className="flex gap-2">
                  <span className="px-2 py-0.5 bg-[#3C423B] rounded text-[11px] text-[#F8EBDD]">UPI</span>
                  <span className="px-2 py-0.5 bg-[#3C423B] rounded text-[11px] text-[#F8EBDD]">Card</span>
                  <span className="px-2 py-0.5 bg-[#3C423B] rounded text-[11px] text-[#F8EBDD]">Cash</span>
                </div>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="pt-8 mt-8 border-t border-[#3C423B] flex flex-col sm:flex-row items-center justify-between text-xs text-[#F8EBDD]/60 gap-4">
          <p>© {new Date().getFullYear()} {SALON_INFO.name}. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <Link to="/about" className="hover:text-white transition-colors">Philosophy</Link>
            <span>•</span>
            <Link to="/contact" className="hover:text-white transition-colors">Location</Link>
            <span>•</span>
            <Link to="/admin" className="hover:text-white transition-colors flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              Staff Login
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
