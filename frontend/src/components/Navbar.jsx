import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Sparkles, Mic, Menu, X, Calendar, Shield } from 'lucide-react';
import { SALON_INFO } from '../data/salonData';

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Services', path: '/services' },
    { name: 'Our Team', path: '/team' },
    { name: 'Book Now', path: '/book' },
    { name: 'My Appointments', path: '/my-appointments' },
    { name: 'About', path: '/about' },
    { name: 'Contact', path: '/contact' },
  ];

  const isActive = (path) => {
    if (path === '/' && location.pathname !== '/') return false;
    return location.pathname.startsWith(path);
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-[#F8EBDD]/95 backdrop-blur-md border-b border-[#D98B73]/20 transition-all duration-300">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20 gap-4">
          
          {/* Logo & Brand */}
          <Link to="/" className="flex items-center gap-2.5 sm:gap-3 group flex-shrink-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#D98B73] flex items-center justify-center text-white shadow-md group-hover:scale-105 transition-transform flex-shrink-0">
              <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-[#292D28] leading-tight">
                {SALON_INFO.name}
              </span>
              <span className="text-[9px] sm:text-[10px] uppercase tracking-widest text-[#6F8065] font-semibold leading-tight">
                Luxury & AI Sanctuary
              </span>
            </div>
          </Link>

          {/* Desktop Navigation (XL screens 1280px+) */}
          <nav className="hidden xl:flex items-center gap-5 2xl:gap-7 flex-shrink-0">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                className={`text-xs xl:text-sm font-medium tracking-wide transition-colors relative py-1 ${
                  isActive(link.path)
                    ? 'text-[#D98B73] font-semibold'
                    : 'text-[#292D28]/80 hover:text-[#D98B73]'
                }`}
              >
                {link.name}
                {isActive(link.path) && (
                  <span className="absolute bottom-0 left-0 w-full h-0.5 bg-[#D98B73] rounded-full animate-fadeIn" />
                )}
              </Link>
            ))}

            <Link
              to="/admin"
              className={`text-xs flex items-center gap-1.5 px-2.5 py-1 rounded-md border transition-all ${
                location.pathname === '/admin'
                  ? 'bg-[#292D28] text-white border-[#292D28]'
                  : 'text-[#292D28]/60 border-[#292D28]/20 hover:text-[#292D28] hover:border-[#292D28]'
              }`}
            >
              <Shield className="w-3.5 h-3.5" />
              Admin
            </Link>
          </nav>

          {/* Right Action CTAs */}
          <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
            
            {/* Talk to Tara Voice CTA */}
            <Link
              to="/voice-receptionist"
              className="hidden md:inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-full bg-[#6F8065] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#52614B] shadow-sm hover:shadow transition-all group flex-shrink-0"
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
              </span>
              <Mic className="w-3.5 h-3.5 text-white group-hover:scale-110 transition-transform" />
              <span>Talk to Tara</span>
            </Link>

            {/* Book Appointment CTA */}
            <Link
              to="/book"
              className="hidden sm:inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-full bg-[#D98B73] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#B86851] shadow-sm hover:shadow transition-all flex-shrink-0"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">Book Appointment</span>
              <span className="lg:hidden">Book Now</span>
            </Link>

            {/* Compact Mobile Tara Mic (visible on small mobile screens) */}
            <Link
              to="/voice-receptionist"
              className="p-2 md:hidden rounded-full bg-[#6F8065] text-white text-xs hover:bg-[#52614B] flex items-center justify-center flex-shrink-0"
              aria-label="Talk to Tara AI Receptionist"
            >
              <Mic className="w-4 h-4" />
            </Link>

            {/* Mobile / Tablet Menu Button (visible below XL) */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-[#292D28] hover:bg-[#D98B73]/10 focus:outline-none xl:hidden flex-shrink-0"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile & Tablet Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="xl:hidden bg-[#FAF5EE] border-b border-[#D98B73]/20 px-4 pt-3 pb-6 space-y-2 shadow-lg animate-fadeIn w-full">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              to={link.path}
              onClick={() => setMobileMenuOpen(false)}
              className={`block px-3 py-2 rounded-lg text-base font-medium transition-colors ${
                isActive(link.path)
                  ? 'bg-[#D98B73]/15 text-[#D98B73] font-semibold'
                  : 'text-[#292D28] hover:bg-[#D98B73]/10'
              }`}
            >
              {link.name}
            </Link>
          ))}
          
          <div className="pt-3 border-t border-[#D98B73]/20 flex flex-col gap-2">
            <Link
              to="/voice-receptionist"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-[#6F8065] text-white font-medium text-sm"
            >
              <Mic className="w-4 h-4" />
              Talk to Tara (AI Voice Receptionist)
            </Link>
            <Link
              to="/book"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-[#D98B73] text-white font-medium text-sm"
            >
              <Calendar className="w-4 h-4" />
              Book Appointment
            </Link>
            <Link
              to="/admin"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-center gap-2 w-full py-2 rounded-xl border border-[#292D28]/20 text-[#292D28] font-medium text-xs mt-1"
            >
              <Shield className="w-3.5 h-3.5" />
              Staff / Admin Portal
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
