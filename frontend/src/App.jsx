import React, { useState } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Services from './components/Services';
import Stylists from './components/Stylists';
import HowItWorks from './components/HowItWorks';
import FAQ from './components/FAQ';
import Footer from './components/Footer';
import VoiceModal from './components/VoiceModal';
import BookingModal from './components/BookingModal';
import { PhoneCall, Sparkles } from 'lucide-react';

export default function App() {
  const [isVoiceOpen, setIsVoiceOpen] = useState(false);
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [preselectedService, setPreselectedService] = useState(null);
  const [preselectedStylist, setPreselectedStylist] = useState(null);

  const handleSelectService = (service) => {
    setPreselectedService(service);
    setIsBookingOpen(true);
  };

  const handleBookStylist = (stylist) => {
    setPreselectedStylist(stylist);
    setIsBookingOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#F8EBDD] text-[#292D28] relative">
      
      {/* Top Navigation */}
      <Navbar
        onOpenVoice={() => setIsVoiceOpen(true)}
        onOpenBooking={() => {
          setPreselectedService(null);
          setPreselectedStylist(null);
          setIsBookingOpen(true);
        }}
      />

      {/* Main Page Content */}
      <main>
        <Hero
          onOpenVoice={() => setIsVoiceOpen(true)}
          onOpenBooking={() => {
            setPreselectedService(null);
            setPreselectedStylist(null);
            setIsBookingOpen(true);
          }}
        />

        <Services onSelectService={handleSelectService} />

        <Stylists onBookStylist={handleBookStylist} />

        <HowItWorks onOpenVoice={() => setIsVoiceOpen(true)} />

        <FAQ />
      </main>

      {/* Footer */}
      <Footer onOpenVoice={() => setIsVoiceOpen(true)} />

      {/* Sticky Floating Voice Call Button (Always accessible) */}
      <div className="fixed bottom-6 right-6 z-30">
        <button
          onClick={() => setIsVoiceOpen(true)}
          className="group relative flex items-center space-x-3 px-5 py-3.5 rounded-full bg-gradient-to-r from-[#D98B73] via-[#BD6F57] to-[#D98B73] text-white font-bold text-sm shadow-2xl hover:scale-105 active:scale-95 transition-all"
        >
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-white"></span>
          </span>
          <PhoneCall className="w-5 h-5" />
          <span className="hidden sm:inline">Call AI Receptionist</span>
        </button>
      </div>

      {/* Modals */}
      <VoiceModal
        isOpen={isVoiceOpen}
        onClose={() => setIsVoiceOpen(false)}
      />

      <BookingModal
        isOpen={isBookingOpen}
        onClose={() => setIsBookingOpen(false)}
        preselectedService={preselectedService}
        preselectedStylist={preselectedStylist}
      />

    </div>
  );
}
