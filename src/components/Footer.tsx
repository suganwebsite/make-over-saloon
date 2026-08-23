import { Phone, MapPin, Clock, Star, MessageCircle, Heart, Scissors, ShieldCheck } from 'lucide-react';
import { BUSINESS_DATA, buildWhatsAppDirectUrl } from '../data/salonData';

interface FooterProps {
  onOpenBookingModal: () => void;
  onOpenAdmin?: () => void;
}

export function Footer({ onOpenBookingModal, onOpenAdmin }: FooterProps) {
  const scrollToSection = (href: string) => {
    const element = document.querySelector(href);
    if (element) {
      const offset = 80;
      const bodyRect = document.body.getBoundingClientRect().top;
      const elementRect = element.getBoundingClientRect().top;
      const elementPosition = elementRect - bodyRect;
      const offsetPosition = elementPosition - offset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
  };

  return (
    <footer className="bg-[#0C0C0E] text-white border-t border-[#222228] pt-16 pb-28 md:pb-16 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 pb-12 border-b border-white/10">
          {/* Col 1: Brand & Details */}
          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#D4AF37] to-[#8C6D1F] flex items-center justify-center text-[#121214] font-bold text-lg shadow-md">
                <span className="font-serif">MO</span>
              </div>
              <div>
                <h3 className="font-serif text-xl sm:text-2xl font-bold tracking-wide text-white">
                  {BUSINESS_DATA.name}
                </h3>
                <p className="text-xs text-[#D4AF37] font-medium tracking-wide">
                  Tilak Nagar, Chembur, Mumbai
                </p>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-zinc-400 max-w-sm leading-relaxed">
              Professional and affordable hair styling, grooming, and beauty care for the whole family. Located in Tilak Nagar, Chembur, Mumbai.
            </p>

            <div className="flex items-center gap-2 text-xs text-[#D4AF37]">
              <Star className="w-4 h-4 fill-[#D4AF37]" />
              <span className="font-bold text-white">3.9 Google Rating</span>
              <span className="text-zinc-500">({BUSINESS_DATA.totalReviews} customer reviews)</span>
            </div>
          </div>

          {/* Col 2: Quick Links */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-xs font-bold text-[#D4AF37] uppercase tracking-wider">
              Quick Links
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm text-zinc-300">
              <li>
                <button
                  onClick={() => scrollToSection('#home')}
                  className="hover:text-[#D4AF37] transition-colors cursor-pointer"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  onClick={() => scrollToSection('#services')}
                  className="hover:text-[#D4AF37] transition-colors cursor-pointer"
                >
                  Services
                </button>
              </li>
              <li>
                <button
                  onClick={() => scrollToSection('#our-work')}
                  className="hover:text-[#D4AF37] transition-colors cursor-pointer"
                >
                  See Our Work
                </button>
              </li>
              <li>
                <button
                  onClick={() => scrollToSection('#about')}
                  className="hover:text-[#D4AF37] transition-colors cursor-pointer"
                >
                  About Us
                </button>
              </li>
              <li>
                <button
                  onClick={() => scrollToSection('#reviews')}
                  className="hover:text-[#D4AF37] transition-colors cursor-pointer"
                >
                  Customer Reviews
                </button>
              </li>
              <li>
                <button
                  onClick={() => scrollToSection('#contact')}
                  className="hover:text-[#D4AF37] transition-colors cursor-pointer"
                >
                  Contact & Location
                </button>
              </li>
              {onOpenAdmin && (
                <li>
                  <button
                    onClick={onOpenAdmin}
                    className="text-[#D4AF37] hover:underline transition-colors cursor-pointer flex items-center gap-1 font-semibold"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Salon Owner Dashboard (/admin)
                  </button>
                </li>
              )}
            </ul>
          </div>

          {/* Col 3: Contact & Timings */}
          <div className="lg:col-span-4 space-y-4">
            <h4 className="text-xs font-bold text-[#D4AF37] uppercase tracking-wider">
              Contact Information
            </h4>

            <div className="space-y-2.5 text-xs sm:text-sm text-zinc-300">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
                <p>
                  Building No. 55, Shop No. 3, Tilak Nagar, Opposite Saraswat Bank, Chembur, Mumbai, Maharashtra 400089
                </p>
              </div>

              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#D4AF37] shrink-0" />
                <a
                  href={`tel:${BUSINESS_DATA.phoneRaw}`}
                  className="hover:text-[#D4AF37] font-semibold transition-colors"
                >
                  {BUSINESS_DATA.phone}
                </a>
              </div>

              <div className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-[#D4AF37] shrink-0" />
                <span>Open Daily until 10:00 PM</span>
              </div>
            </div>

            <div className="pt-2 flex items-center gap-3">
              <button
                onClick={onOpenBookingModal}
                className="px-4 py-2 rounded-lg bg-[#D4AF37] hover:bg-[#E5BE4A] text-[#121214] font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer shadow-sm"
              >
                Book Appointment
              </button>

              <a
                href={buildWhatsAppDirectUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-lg bg-white/10 hover:bg-[#25D366]/20 text-zinc-300 hover:text-[#25D366] transition-colors"
                title="WhatsApp Us"
              >
                <MessageCircle className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>

        {/* Copyright & Admin Link */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <p>© 2026 Make Over Family Salon. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <p className="flex items-center gap-1 text-zinc-400">
              Tilak Nagar, Chembur, Mumbai
            </p>
            {onOpenAdmin && (
              <button
                onClick={onOpenAdmin}
                className="text-zinc-500 hover:text-zinc-300 transition-colors cursor-pointer"
              >
                Owner Access
              </button>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
