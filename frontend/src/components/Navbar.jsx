import React, { useState, useEffect } from 'react';
import { PhoneCall, Calendar, Menu, X, Sparkles } from 'lucide-react';

export default function Navbar({ onOpenVoice, onOpenBooking }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
      scrolled 
        ? 'bg-[#F8EBDD]/95 backdrop-blur-md shadow-sm py-3 border-b border-[#D98B73]/20' 
        : 'bg-transparent py-5'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          
          {/* Brand Logo */}
          <a href="#" className="flex items-center space-x-3 group">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#D98B73] to-[#F8EBDD] flex items-center justify-center text-white shadow-md group-hover:scale-105 transition-transform">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-serif text-2xl font-bold tracking-tight text-[#292D28] block leading-none">
                Sunrise
              </span>
              <span className="text-[10px] uppercase tracking-widest text-[#6F8065] font-semibold">
                Salon • Indiranagar
              </span>
            </div>
          </a>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8 text-sm font-medium text-[#292D28]">
            <a href="#services" className="hover:text-[#D98B73] transition-colors">Services & Pricing</a>
            <a href="#stylists" className="hover:text-[#D98B73] transition-colors">Our Stylists</a>
            <a href="#how-it-works" className="hover:text-[#D98B73] transition-colors">How It Works</a>
            <a href="#faqs" className="hover:text-[#D98B73] transition-colors">FAQs</a>
            <a href="#contact" className="hover:text-[#D98B73] transition-colors">Location</a>
          </nav>

          {/* Action CTAs */}
          <div className="hidden lg:flex items-center space-x-3">
            <button
              onClick={onOpenBooking}
              className="px-4 py-2.5 rounded-full border border-[#292D28]/30 text-[#292D28] text-sm font-medium hover:bg-[#292D28] hover:text-[#F8EBDD] transition-all flex items-center space-x-2"
            >
              <Calendar className="w-4 h-4" />
              <span>Book Appointment</span>
            </button>

            <button
              onClick={onOpenVoice}
              className="relative group px-5 py-2.5 rounded-full bg-gradient-to-r from-[#D98B73] to-[#BD6F57] text-white text-sm font-semibold shadow-md hover:shadow-lg hover:from-[#BD6F57] hover:to-[#D98B73] transition-all flex items-center space-x-2 animate-none"
            >
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-white"></span>
              </span>
              <PhoneCall className="w-4 h-4" />
              <span>Call AI Receptionist</span>
            </button>
          </div>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden items-center space-x-2">
            <button
              onClick={onOpenVoice}
              className="p-2 rounded-full bg-[#D98B73] text-white shadow-sm"
              title="Call AI Receptionist"
            >
              <PhoneCall className="w-4 h-4" />
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-[#292D28] hover:bg-[#D98B73]/10 focus:outline-none"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#FAF5EE] border-b border-[#D98B73]/20 px-6 py-6 space-y-4">
          <a
            href="#services"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-base font-medium text-[#292D28] hover:text-[#D98B73]"
          >
            Services & Pricing
          </a>
          <a
            href="#stylists"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-base font-medium text-[#292D28] hover:text-[#D98B73]"
          >
            Our Stylists
          </a>
          <a
            href="#how-it-works"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-base font-medium text-[#292D28] hover:text-[#D98B73]"
          >
            How It Works
          </a>
          <a
            href="#faqs"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-base font-medium text-[#292D28] hover:text-[#D98B73]"
          >
            FAQs
          </a>
          <a
            href="#contact"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-base font-medium text-[#292D28] hover:text-[#D98B73]"
          >
            Location & Hours
          </a>

          <div className="pt-4 border-t border-[#D98B73]/20 space-y-3">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenVoice();
              }}
              className="w-full py-3 rounded-xl bg-[#D98B73] text-white font-semibold flex items-center justify-center space-x-2 shadow-sm"
            >
              <PhoneCall className="w-5 h-5" />
              <span>Call AI Receptionist</span>
            </button>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenBooking();
              }}
              className="w-full py-3 rounded-xl border border-[#292D28]/30 text-[#292D28] font-medium flex items-center justify-center space-x-2"
            >
              <Calendar className="w-5 h-5" />
              <span>Book Online</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
