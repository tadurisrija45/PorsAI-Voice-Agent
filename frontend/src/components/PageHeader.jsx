import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export default function PageHeader({ title, subtitle, breadcrumb = 'Page', badge = null }) {
  return (
    <div className="relative w-full overflow-hidden bg-gradient-to-b from-[#F8EBDD] to-[#FAF5EE] border-b border-[#D98B73]/20 pt-8 sm:pt-12 pb-10 sm:pb-14">
      {/* Subtle background decoration (constrained within boundary) */}
      <div className="absolute top-0 right-0 w-64 h-64 rounded-full bg-[#D98B73]/10 blur-3xl pointer-events-none translate-x-1/4 -translate-y-1/4"></div>
      <div className="absolute bottom-0 left-0 w-64 h-64 rounded-full bg-[#6F8065]/10 blur-3xl pointer-events-none -translate-x-1/4 translate-y-1/4"></div>

      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-[#292D28]/60 mb-3 sm:mb-4 flex-wrap">
          <Link to="/" className="hover:text-[#D98B73] transition-colors">Home</Link>
          <ChevronRight className="w-3.5 h-3.5 text-[#D98B73] flex-shrink-0" />
          <span className="text-[#292D28] font-medium">{breadcrumb}</span>
        </div>

        {/* Badge */}
        {badge && (
          <span className="inline-block px-3 py-1 rounded-full bg-[#D98B73]/15 text-[#D98B73] text-[11px] sm:text-xs font-semibold uppercase tracking-widest mb-3">
            {badge}
          </span>
        )}

        {/* Heading & Subtitle */}
        <h1 className="font-serif text-2xl sm:text-4xl lg:text-5xl font-bold text-[#292D28] tracking-tight break-words leading-tight">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-2.5 sm:mt-3 text-xs sm:text-base lg:text-lg text-[#292D28]/75 max-w-2xl font-normal leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
}
