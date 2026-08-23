import { useState, useEffect } from 'react';
import { Phone, Calendar, Menu, X, Clock, MapPin, Sparkles, ShieldCheck } from 'lucide-react';
import { BUSINESS_DATA, buildWhatsAppDirectUrl } from '../data/salonData';

interface HeaderProps {
  onOpenBookingModal: (serviceId?: string) => void;
  onOpenAdmin?: () => void;
}

export function Header({ onOpenBookingModal, onOpenAdmin }: HeaderProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { label: 'Home', href: '#home' },
    { label: 'Services', href: '#services' },
    { label: 'Our Work', href: '#our-work' },
    { label: 'About', href: '#about' },
    { label: 'Why Us', href: '#why-us' },
    { label: 'Reviews', href: '#reviews' },
    { label: 'Contact', href: '#contact' },
  ];

  const handleNavClick = (href: string) => {
    setMobileMenuOpen(false);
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
    <>
      {/* Top micro announcement bar */}
      <div className="bg-[#121214] text-[#E0D8C3] text-xs py-2 px-4 border-b border-[#2A2A30] hidden md:block">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center space-x-6">
            <span className="flex items-center gap-1.5 text-zinc-300">
              <MapPin className="w-3.5 h-3.5 text-[#D4AF37]" />
              Tilak Nagar, Chembur, Mumbai 400089
            </span>
            <span className="flex items-center gap-1.5 text-zinc-300">
              <Clock className="w-3.5 h-3.5 text-[#D4AF37]" />
              Open Daily Until 10:00 PM
            </span>
          </div>
          <div className="flex items-center space-x-4">
            <span className="text-[#D4AF37] font-medium flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> 3.9★ Google Rated Salon
            </span>
            <a
              href={`tel:${BUSINESS_DATA.phoneRaw}`}
              id="header-top-phone"
              className="hover:text-white font-medium transition-colors flex items-center gap-1"
            >
              <Phone className="w-3 h-3 text-[#D4AF37]" />
              {BUSINESS_DATA.phone}
            </a>
            {onOpenAdmin && (
              <button
                onClick={onOpenAdmin}
                className="text-[11px] text-zinc-400 hover:text-[#D4AF37] transition-colors flex items-center gap-1 cursor-pointer"
                title="Owner Login / Dashboard"
              >
                <ShieldCheck className="w-3 h-3 text-[#D4AF37]" />
                Owner Portal
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Sticky Navbar */}
      <header
        id="main-navigation"
        className={`sticky top-0 z-40 transition-all duration-300 ${
          isScrolled
            ? 'bg-[#121214]/95 backdrop-blur-md shadow-lg shadow-black/20 border-b border-[#282830] py-3'
            : 'bg-[#121214] border-b border-white/5 py-4'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          {/* Logo & Branding */}
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('#home');
            }}
            id="brand-logo-link"
            className="flex items-center gap-3 group"
          >
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#D4AF37] to-[#8C6D1F] flex items-center justify-center text-[#121214] font-bold text-lg shadow-md group-hover:scale-105 transition-transform">
              <span className="font-serif tracking-tight">MO</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-serif font-bold text-lg sm:text-xl text-white tracking-wide group-hover:text-[#D4AF37] transition-colors">
                  {BUSINESS_DATA.name}
                </span>
              </div>
              <p className="text-[11px] text-[#D4AF37] tracking-wider font-medium">
                Tilak Nagar, Chembur
              </p>
            </div>
          </a>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center space-x-7">
            {navLinks.map((link) => (
              <button
                key={link.label}
                id={`nav-link-${link.label.toLowerCase().replace(/\s+/g, '-')}`}
                onClick={() => handleNavClick(link.href)}
                className="text-sm font-medium text-zinc-300 hover:text-[#D4AF37] transition-colors cursor-pointer"
              >
                {link.label}
              </button>
            ))}
          </nav>

          {/* Desktop Actions */}
          <div className="hidden sm:flex items-center space-x-3">
            <a
              href={`tel:${BUSINESS_DATA.phoneRaw}`}
              id="header-call-btn"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#3E3E48] text-zinc-200 text-xs font-semibold hover:border-[#D4AF37] hover:text-[#D4AF37] transition-all bg-[#1A1A20]"
            >
              <Phone className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>Call Us</span>
            </a>

            <button
              id="header-book-appointment-btn"
              onClick={() => onOpenBookingModal()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-[#D4AF37] to-[#B8860B] text-[#121214] text-xs font-bold uppercase tracking-wider hover:brightness-110 active:scale-95 transition-all shadow-md shadow-[#D4AF37]/10 cursor-pointer"
            >
              <Calendar className="w-3.5 h-3.5 text-[#121214]" />
              <span>Book Appointment</span>
            </button>
          </div>

          {/* Mobile Right Controls */}
          <div className="flex items-center gap-2 lg:hidden">
            <button
              id="mobile-header-book-btn"
              onClick={() => onOpenBookingModal()}
              className="sm:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#D4AF37] text-[#121214] text-xs font-bold active:scale-95 transition-transform"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Book</span>
            </button>

            <button
              id="mobile-menu-toggle-btn"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-zinc-300 hover:text-white hover:bg-zinc-800 focus:outline-none"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-[#16161B] border-b border-[#2A2A32] px-4 pt-3 pb-6 mt-2 shadow-2xl animate-in slide-in-from-top duration-200">
            <div className="flex flex-col space-y-3">
              <div className="pb-2 border-b border-zinc-800">
                <p className="text-xs text-[#D4AF37] font-semibold">Make Over Family Salon • Tilak Nagar, Chembur</p>
                <p className="text-xs text-zinc-400 mt-0.5">Open Daily until 10:00 PM</p>
              </div>

              {navLinks.map((link) => (
                <button
                  key={link.label}
                  id={`mobile-nav-${link.label.toLowerCase()}`}
                  onClick={() => handleNavClick(link.href)}
                  className="text-left text-base font-medium text-zinc-200 hover:text-[#D4AF37] py-2 border-b border-zinc-800/40"
                >
                  {link.label}
                </button>
              ))}

              <div className="pt-3 grid grid-cols-2 gap-2">
                <a
                  href={`tel:${BUSINESS_DATA.phoneRaw}`}
                  id="mobile-drawer-call-btn"
                  className="flex items-center justify-center gap-2 py-2.5 rounded-lg bg-zinc-800 text-zinc-100 font-semibold text-sm border border-zinc-700 active:bg-zinc-700"
                >
                  <Phone className="w-4 h-4 text-[#D4AF37]" />
                  Call Now
                </a>
                <button
                  id="mobile-drawer-book-btn"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenBookingModal();
                  }}
                  className="flex items-center justify-center gap-2 py-2.5 rounded-lg bg-[#D4AF37] text-[#121214] font-bold text-sm shadow-md"
                >
                  <Calendar className="w-4 h-4" />
                  Book Online
                </button>
              </div>

              {onOpenAdmin && (
                <div className="pt-2 border-t border-zinc-800 text-center">
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenAdmin();
                    }}
                    className="text-xs text-zinc-400 hover:text-[#D4AF37] inline-flex items-center gap-1.5 py-1"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-[#D4AF37]" />
                    Salon Owner Login (/admin)
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </header>
    </>
  );
}
