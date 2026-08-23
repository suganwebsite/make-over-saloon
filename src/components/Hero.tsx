import { Phone, Calendar, ArrowRight, Star, Sparkles, Scissors, Clock, ShieldCheck } from 'lucide-react';
import { BUSINESS_DATA } from '../data/salonData';

interface HeroProps {
  onOpenBookingModal: () => void;
  onExploreServices: () => void;
}

export function Hero({ onOpenBookingModal, onExploreServices }: HeroProps) {
  return (
    <section id="home" className="relative min-h-[90vh] lg:min-h-screen flex items-center justify-center bg-[#121214] text-white overflow-hidden pt-12 pb-20">
      {/* Background Image with optimized dark gradient overlay */}
      <div className="absolute inset-0 z-0">
        <img
          src="https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=1920&q=80"
          alt="Make Over Family Salon Interior and Styling Stations in Tilak Nagar Chembur"
          className="w-full h-full object-cover object-center scale-105 filter brightness-[0.38] contrast-105 transform transition-transform duration-1000 ease-out"
          loading="eager"
        />
        {/* Dark gradient vignettes */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#121214] via-[#121214]/60 to-[#121214]/80" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-transparent via-[#121214]/50 to-[#121214]" />
      </div>

      {/* Hero Content Container */}
      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center flex flex-col items-center">
        {/* Location & Tagline Badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-[#D4AF37]/30 mb-6 shadow-lg shadow-black/40">
          <span className="w-2 h-2 rounded-full bg-[#D4AF37] animate-pulse" />
          <span className="text-xs font-semibold text-[#F3E7C4] tracking-wide">
            Make Over Family Salon • Tilak Nagar, Chembur
          </span>
        </div>

        {/* Main Headline */}
        <h1 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-serif font-bold text-white tracking-tight leading-[1.15] max-w-4xl">
          Your Look. <span className="text-gold-gradient italic font-normal">Your Style.</span> <br />
          Your Make Over.
        </h1>

        {/* Subheadline */}
        <p className="mt-5 text-base sm:text-lg md:text-xl text-zinc-300 max-w-2xl font-light leading-relaxed">
          Professional hair and beauty services for the whole family in{' '}
          <span className="text-white font-medium">Tilak Nagar, Chembur</span>.
        </p>

        {/* CTA Buttons */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5 w-full max-w-md mx-auto">
          <button
            id="hero-book-appointment-btn"
            onClick={onOpenBookingModal}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#DFBE58] to-[#B8860B] text-[#121214] font-bold text-sm uppercase tracking-wider shadow-lg shadow-[#D4AF37]/20 hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer"
          >
            <Calendar className="w-4 h-4 text-[#121214]" />
            <span>Book an Appointment</span>
          </button>

          <a
            href={`tel:${BUSINESS_DATA.phoneRaw}`}
            id="hero-call-now-btn"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-xl bg-white/10 hover:bg-white/15 backdrop-blur-md text-white font-semibold text-sm border border-white/20 hover:border-[#D4AF37]/60 active:scale-[0.98] transition-all"
          >
            <Phone className="w-4 h-4 text-[#D4AF37]" />
            <span>Call: {BUSINESS_DATA.phone}</span>
          </a>
        </div>

        {/* Trust Badges Section */}
        <div className="mt-12 pt-8 border-t border-white/10 w-full max-w-3xl">
          <div className="grid grid-cols-3 gap-2 sm:gap-6 text-center">
            <div className="flex flex-col sm:flex-row items-center justify-center gap-1.5 sm:gap-2 p-2 rounded-lg bg-white/5 backdrop-blur-sm border border-white/5">
              <span className="text-lg sm:text-xl">⭐</span>
              <div className="text-left text-center sm:text-left">
                <p className="text-xs sm:text-sm font-semibold text-white">Professional Staff</p>
                <p className="text-[10px] sm:text-xs text-zinc-400 hidden xs:block">Experienced Hairdressers</p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-1.5 sm:gap-2 p-2 rounded-lg bg-white/5 backdrop-blur-sm border border-white/5">
              <span className="text-lg sm:text-xl">✨</span>
              <div className="text-left text-center sm:text-left">
                <p className="text-xs sm:text-sm font-semibold text-white">Quality Service</p>
                <p className="text-[10px] sm:text-xs text-zinc-400 hidden xs:block">Attention to Detail</p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-1.5 sm:gap-2 p-2 rounded-lg bg-white/5 backdrop-blur-sm border border-white/5">
              <span className="text-lg sm:text-xl">💇</span>
              <div className="text-left text-center sm:text-left">
                <p className="text-xs sm:text-sm font-semibold text-white">Affordable Prices</p>
                <p className="text-[10px] sm:text-xs text-zinc-400 hidden xs:block">Honest Local Rates</p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Location & Hours pill */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-xs text-zinc-400">
          <span className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-[#D4AF37]" /> Open Daily until 10:00 PM
          </span>
          <span className="text-zinc-600 hidden sm:inline">•</span>
          <span className="flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> Hygienic & Sanitized
          </span>
          <span className="text-zinc-600 hidden sm:inline">•</span>
          <button
            onClick={onExploreServices}
            className="text-[#D4AF37] hover:underline flex items-center gap-1 font-medium cursor-pointer"
          >
            Explore Services <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      </div>
    </section>
  );
}
