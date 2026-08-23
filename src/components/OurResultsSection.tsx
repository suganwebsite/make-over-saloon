import { useState } from 'react';
import { Sparkles, Calendar, Phone, Eye, Maximize2, CheckCircle2, Scissors } from 'lucide-react';
import { REAL_RESULTS_ITEMS, BUSINESS_DATA } from '../data/salonData';

interface OurResultsSectionProps {
  onOpenBookingModal: () => void;
  onOpenLightbox: (index: number) => void;
}

export function OurResultsSection({ onOpenBookingModal, onOpenLightbox }: OurResultsSectionProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  return (
    <section id="our-work" className="py-20 sm:py-24 bg-[#121214] text-white relative overflow-hidden">
      {/* Decorative Gold Ambient Glows */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-[#D4AF37]/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-[#D4AF37]/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#D4AF37]/15 text-[#E6CA65] border border-[#D4AF37]/30 text-xs font-bold uppercase tracking-wider mb-4 shadow-sm">
            <Scissors className="w-3.5 h-3.5 text-[#D4AF37]" />
            <span>Our Real Portfolio</span>
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-white tracking-tight">
            See Our Work
          </h2>

          <p className="mt-4 text-base sm:text-lg text-zinc-300 font-light max-w-2xl mx-auto leading-relaxed">
            Real transformations and results from Make Over Family Salon.
          </p>

          <div className="mt-3 flex items-center justify-center gap-2 text-xs text-[#D4AF37]">
            <CheckCircle2 className="w-4 h-4 text-[#D4AF37]" />
            <span className="font-medium text-zinc-300">Authentic Client Hair Styling & Haircuts at Chembur</span>
          </div>
        </div>

        {/* Gallery Grid: 2-column on mobile, 4-column on desktop */}
        <div className="mt-12 sm:mt-16 grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-6">
          {REAL_RESULTS_ITEMS.map((item, index) => (
            <div
              key={item.id}
              id={`result-card-${item.id}`}
              onClick={() => onOpenLightbox(index)}
              onMouseEnter={() => setHoveredIndex(index)}
              onMouseLeave={() => setHoveredIndex(null)}
              className="group relative rounded-2xl overflow-hidden bg-[#1A1A22] border border-white/10 aspect-[3/4] cursor-pointer shadow-lg hover:shadow-2xl hover:border-[#D4AF37]/70 transition-all duration-300 flex flex-col justify-end"
            >
              {/* Actual Client Result Image */}
              <img
                src={item.imageUrl}
                alt={item.title}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-out"
              />

              {/* Top Floating Badge with Elegant Label */}
              <div className="absolute top-3 left-3 z-10">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-black/60 backdrop-blur-md border border-[#D4AF37]/40 text-[#F3E7C4] text-[11px] sm:text-xs font-semibold shadow-md">
                  <Sparkles className="w-3 h-3 text-[#D4AF37]" />
                  {item.label}
                </span>
              </div>

              {/* Mobile quick view indicator */}
              <div className="absolute top-3 right-3 p-1.5 rounded-full bg-black/50 backdrop-blur-sm text-white/80 sm:hidden z-10">
                <Eye className="w-3.5 h-3.5" />
              </div>

              {/* Bottom Gradient & Text Overlay */}
              <div className="relative z-10 p-3 sm:p-4 bg-gradient-to-t from-black/90 via-black/50 to-transparent pt-10">
                <h3 className="text-xs sm:text-sm font-bold text-white leading-snug line-clamp-1 group-hover:text-[#F3E7C4] transition-colors">
                  {item.title}
                </h3>
                <p className="text-[11px] text-zinc-300 mt-0.5 line-clamp-1 font-light hidden sm:block">
                  {item.caption}
                </p>

                <div className="mt-2 flex items-center gap-1 text-[11px] text-[#D4AF37] font-medium opacity-90 group-hover:opacity-100 transition-opacity">
                  <Maximize2 className="w-3 h-3" />
                  <span>Tap to view full photo</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Call To Action Box */}
        <div className="mt-14 sm:mt-18 max-w-3xl mx-auto rounded-2xl bg-gradient-to-b from-[#1E1E28] to-[#16161E] border border-[#D4AF37]/30 p-6 sm:p-10 text-center shadow-xl relative overflow-hidden">
          {/* Subtle Ambient Background Accent */}
          <div className="absolute -top-12 -right-12 w-48 h-48 bg-[#D4AF37]/10 rounded-full blur-2xl pointer-events-none" />

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D4AF37]/15 text-[#D4AF37] text-xs font-bold uppercase tracking-wider mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Transform Your Style</span>
          </div>

          <h3 className="text-2xl sm:text-3xl font-serif font-bold text-white tracking-tight">
            Love What You See?
          </h3>

          <p className="mt-2 text-sm sm:text-base text-zinc-300 max-w-xl mx-auto font-light leading-relaxed">
            Book your appointment and let us help you find your next look.
          </p>

          <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
            <button
              id="our-work-book-btn"
              onClick={onOpenBookingModal}
              className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#E6CA65] to-[#AA7C11] hover:from-[#E6CA65] hover:to-[#D4AF37] text-[#121214] font-bold text-sm shadow-lg shadow-[#D4AF37]/20 hover:shadow-xl hover:shadow-[#D4AF37]/30 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
            >
              <Calendar className="w-4 h-4" />
              <span>Book Your Appointment</span>
            </button>

            <a
              id="our-work-call-btn"
              href="tel:09619853494"
              className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-[#2A2A36] hover:bg-[#333342] border border-white/15 text-white hover:text-[#F3E7C4] font-bold text-sm transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
            >
              <Phone className="w-4 h-4 text-[#D4AF37]" />
              <span>Call Now</span>
            </a>
          </div>

          <p className="mt-4 text-xs text-zinc-400">
            Direct Helpline: <span className="text-[#D4AF37] font-semibold">096198 53494</span> • Open Daily until 10:00 PM
          </p>
        </div>
      </div>
    </section>
  );
}
