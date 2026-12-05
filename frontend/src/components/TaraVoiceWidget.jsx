import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Mic, Sparkles, X, ChevronRight } from 'lucide-react';
import { SALON_INFO } from '../data/salonData';

export default function TaraVoiceWidget() {
  const [dismissed, setDismissed] = useState(false);
  const location = useLocation();

  // Don't show floating widget on the actual Voice Receptionist page
  if (location.pathname === '/voice-receptionist' || dismissed) {
    return null;
  }

  return (
    <div className="fixed bottom-6 right-6 z-40 animate-bounce-gentle">
      <div className="relative group">
        
        {/* Tooltip banner */}
        <div className="absolute bottom-full right-0 mb-3 hidden sm:flex items-center gap-2 px-3.5 py-2 bg-[#292D28] text-white text-xs rounded-xl shadow-xl border border-[#D98B73]/30 whitespace-nowrap">
          <Sparkles className="w-3.5 h-3.5 text-[#D98B73] animate-pulse" />
          <span>Need help booking? <strong>Talk to Tara</strong></span>
          <button
            onClick={(e) => {
              e.preventDefault();
              setDismissed(true);
            }}
            className="text-white/60 hover:text-white ml-1"
            title="Dismiss"
          >
            <X className="w-3 h-3" />
          </button>
        </div>

        {/* Main Floating Trigger Button */}
        <Link
          to="/voice-receptionist"
          className="flex items-center gap-3 px-4 py-3 rounded-full bg-gradient-to-r from-[#D98B73] to-[#B86851] text-white shadow-xl hover:shadow-2xl hover:scale-105 active:scale-95 transition-all duration-300 border border-white/20"
        >
          <div className="relative flex items-center justify-center w-8 h-8 rounded-full bg-white/20">
            <Mic className="w-4 h-4 text-white" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-[#6F8065] ring-2 ring-white"></span>
          </div>
          <div className="text-left pr-1">
            <p className="text-[10px] uppercase tracking-wider text-white/80 font-bold leading-none">AI Receptionist</p>
            <p className="text-sm font-semibold leading-tight font-serif">Ask Tara</p>
          </div>
          <ChevronRight className="w-4 h-4 opacity-70 group-hover:translate-x-0.5 transition-transform" />
        </Link>

      </div>
    </div>
  );
}
