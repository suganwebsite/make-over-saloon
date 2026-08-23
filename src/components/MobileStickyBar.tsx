import { Phone, MessageCircle, Calendar } from 'lucide-react';
import { BUSINESS_DATA, buildWhatsAppDirectUrl } from '../data/salonData';

interface MobileStickyBarProps {
  onOpenBookingModal: () => void;
}

export function MobileStickyBar({ onOpenBookingModal }: MobileStickyBarProps) {
  return (
    <div
      id="mobile-sticky-action-bar"
      className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-[#121214]/95 backdrop-blur-lg border-t border-[#2D2D35] px-3 py-2.5 shadow-[0_-8px_20px_rgba(0,0,0,0.5)]"
      style={{ paddingBottom: 'calc(0.65rem + env(safe-area-inset-bottom, 0px))' }}
    >
      <div className="max-w-md mx-auto grid grid-cols-3 gap-2">
        {/* 1. Call Button */}
        <a
          href={`tel:${BUSINESS_DATA.phoneRaw}`}
          id="mobile-sticky-call-btn"
          className="flex flex-col items-center justify-center py-2 px-1 rounded-xl bg-zinc-800/90 text-white font-semibold text-xs border border-zinc-700/60 active:scale-95 active:bg-zinc-700 transition-all text-center"
        >
          <Phone className="w-4 h-4 text-[#D4AF37] mb-0.5" />
          <span className="text-[11px] font-bold">Call</span>
        </a>

        {/* 2. WhatsApp Button */}
        <a
          href={buildWhatsAppDirectUrl('Hello Make Over Family Salon, I would like to inquire/book a salon appointment.')}
          target="_blank"
          rel="noopener noreferrer"
          id="mobile-sticky-whatsapp-btn"
          className="flex flex-col items-center justify-center py-2 px-1 rounded-xl bg-[#25D366] text-[#121214] font-bold text-xs active:scale-95 transition-all text-center shadow-sm"
        >
          <MessageCircle className="w-4 h-4 mb-0.5" />
          <span className="text-[11px] font-bold">WhatsApp</span>
        </a>

        {/* 3. Book Appointment Button */}
        <button
          onClick={onOpenBookingModal}
          id="mobile-sticky-book-btn"
          className="flex flex-col items-center justify-center py-2 px-1 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B8860B] text-[#121214] font-bold text-xs active:scale-95 transition-all text-center shadow-md shadow-[#D4AF37]/20 cursor-pointer"
        >
          <Calendar className="w-4 h-4 mb-0.5" />
          <span className="text-[11px] font-bold">Book</span>
        </button>
      </div>
    </div>
  );
}
