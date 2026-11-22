import React, { useState } from 'react';
import { FAQS } from '../data/salonData';
import { ChevronDown, HelpCircle } from 'lucide-react';

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState(0);

  const toggle = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section id="faqs" className="py-20 bg-[#F8EBDD]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center mb-14">
          <span className="text-xs uppercase tracking-widest text-[#6F8065] font-bold">
            Everything You Need To Know
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#292D28] mt-2 mb-4">
            Frequently Asked Questions
          </h2>
          <p className="text-sm sm:text-base text-[#292D28]/75 font-light">
            Our AI receptionist is trained on these exact salon guidelines to give you instant, accurate answers 24/7.
          </p>
        </div>

        {/* Accordion */}
        <div className="space-y-3">
          {FAQS.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={idx}
                className="bg-white rounded-2xl border border-[#D98B73]/20 overflow-hidden shadow-sm transition-all"
              >
                <button
                  onClick={() => toggle(idx)}
                  className="w-full px-6 py-5 text-left flex items-center justify-between gap-4 hover:bg-[#FAF5EE]/50 transition-colors"
                >
                  <span className="font-serif text-base sm:text-lg font-bold text-[#292D28]">
                    {faq.q}
                  </span>
                  <div className={`w-8 h-8 rounded-full bg-[#FAF5EE] flex items-center justify-center text-[#D98B73] transition-transform duration-300 flex-shrink-0 ${isOpen ? 'rotate-180 bg-[#D98B73] text-white' : ''}`}>
                    <ChevronDown className="w-4 h-4" />
                  </div>
                </button>

                {isOpen && (
                  <div className="px-6 pb-5 pt-1 text-xs sm:text-sm text-[#292D28]/80 leading-relaxed font-light border-t border-[#F8EBDD]">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
