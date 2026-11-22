import React from 'react';
import { Mic, Sparkles, CheckCircle2, ShieldCheck, Zap } from 'lucide-react';

export default function HowItWorks({ onOpenVoice }) {
  const steps = [
    {
      num: "01",
      title: "Tap 'Call AI Receptionist'",
      desc: "One click opens a high-fidelity voice channel in your browser. Allow microphone access to start talking directly.",
      icon: Mic,
      color: "bg-[#D98B73]"
    },
    {
      num: "02",
      title: "Speak Naturally",
      desc: "Ask anything: 'Do you have an opening for a haircut with Anita this Friday afternoon?' No dial keys or menus required.",
      icon: Sparkles,
      color: "bg-[#6F8065]"
    },
    {
      num: "03",
      title: "Real-Time Slot Verification",
      desc: "The AI queries our live database, checks Anita, Rahul or Kavya's roster, and verifies open 30-minute slots without double-booking.",
      icon: Zap,
      color: "bg-[#292D28]"
    },
    {
      num: "04",
      title: "Instant Confirmation",
      desc: "Confirm your phone and name. The AI locks your booking in Asia/Kolkata time and sends you an immediate confirmation.",
      icon: CheckCircle2,
      color: "bg-[#D98B73]"
    }
  ];

  return (
    <section id="how-it-works" className="py-20 bg-[#FAF5EE] border-t border-[#D98B73]/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-xs uppercase tracking-widest text-[#D98B73] font-bold">
            Frictionless Voice Booking
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#292D28] mt-2 mb-4">
            How The AI Voice Receptionist Works
          </h2>
          <p className="text-sm sm:text-base text-[#292D28]/75 font-light">
            Powered by open-source voice intelligence. Designed to feel just like calling a warm, knowledgeable front-desk manager.
          </p>
        </div>

        {/* Steps Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.num}
                className="relative bg-white rounded-2xl p-6 shadow-sm border border-[#D98B73]/15 flex flex-col justify-between hover:shadow-md transition-shadow"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="font-serif text-3xl font-bold text-[#D98B73]/30">
                      {step.num}
                    </span>
                    <div className={`w-10 h-10 rounded-xl ${step.color} text-white flex items-center justify-center shadow-sm`}>
                      <Icon className="w-5 h-5" />
                    </div>
                  </div>

                  <h3 className="font-serif text-lg font-bold text-[#292D28] mb-2">
                    {step.title}
                  </h3>

                  <p className="text-xs text-[#292D28]/70 leading-relaxed font-light">
                    {step.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Smart Voice Features Banner */}
        <div className="mt-12 bg-white rounded-3xl p-8 border border-[#D98B73]/20 shadow-md">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 divide-y md:divide-y-0 md:divide-x divide-[#D98B73]/20">
            
            <div className="flex items-start space-x-3.5 pr-4 pt-4 md:pt-0">
              <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center flex-shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-[#292D28]">Interrupt Anytime</h4>
                <p className="text-xs text-[#292D28]/70 mt-1">
                  If the AI is speaking, simply start talking. The receptionist instantly pauses and listens to you.
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3.5 px-0 md:px-6 pt-4 md:pt-0">
              <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center flex-shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-[#292D28]">Strict Truth Guardrails</h4>
                <p className="text-xs text-[#292D28]/70 mt-1">
                  The AI never makes up slots or fake discounts. It answers only verified salon facts.
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3.5 pl-0 md:pl-6 pt-4 md:pt-0">
              <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center flex-shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-[#292D28]">Reschedule & Cancel</h4>
                <p className="text-xs text-[#292D28]/70 mt-1">
                  Need to change or cancel? Speak your phone number, and cancel freely up to 2 hours prior.
                </p>
              </div>
            </div>

          </div>
        </div>

      </div>
    </section>
  );
}
