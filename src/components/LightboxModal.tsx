import { useEffect, useState, useRef } from 'react';
import type { TouchEvent } from 'react';
import { X, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { GALLERY_ITEMS } from '../data/salonData';

export interface LightboxItem {
  id: string;
  title: string;
  imageUrl: string;
  caption?: string;
  category?: string;
  label?: string;
}

interface LightboxModalProps {
  currentIndex: number | null;
  items?: LightboxItem[];
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}

export function LightboxModal({
  currentIndex,
  items = GALLERY_ITEMS,
  onClose,
  onPrev,
  onNext
}: LightboxModalProps) {
  const touchStartXRef = useRef<number | null>(null);
  const touchEndXRef = useRef<number | null>(null);
  const [touchDelta, setTouchDelta] = useState(0);

  useEffect(() => {
    if (currentIndex === null) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') onPrev();
      if (e.key === 'ArrowRight') onNext();
    };

    window.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [currentIndex, onClose, onPrev, onNext]);

  if (currentIndex === null || !items[currentIndex]) return null;

  const currentItem = items[currentIndex];

  const handleTouchStart = (e: TouchEvent) => {
    touchStartXRef.current = e.touches[0].clientX;
    touchEndXRef.current = e.touches[0].clientX;
    setTouchDelta(0);
  };

  const handleTouchMove = (e: TouchEvent) => {
    touchEndXRef.current = e.touches[0].clientX;
    if (touchStartXRef.current !== null) {
      setTouchDelta(touchEndXRef.current - touchStartXRef.current);
    }
  };

  const handleTouchEnd = () => {
    if (touchStartXRef.current !== null && touchEndXRef.current !== null) {
      const diff = touchStartXRef.current - touchEndXRef.current;
      const minSwipeDistance = 45;

      if (diff > minSwipeDistance) {
        // Swiped Left -> Go Next
        onNext();
      } else if (diff < -minSwipeDistance) {
        // Swiped Right -> Go Prev
        onPrev();
      }
    }
    touchStartXRef.current = null;
    touchEndXRef.current = null;
    setTouchDelta(0);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-md p-3 sm:p-4 select-none animate-in fade-in duration-200"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Top action bar: count & close */}
      <div className="absolute top-4 inset-x-4 flex items-center justify-between z-50 max-w-5xl mx-auto">
        <div className="px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-md text-zinc-300 text-xs font-semibold">
          {currentIndex + 1} / {items.length}
        </div>
        <button
          onClick={onClose}
          id="lightbox-close-btn"
          className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer active:scale-95"
          aria-label="Close Lightbox"
        >
          <X className="w-6 h-6" />
        </button>
      </div>

      {/* Prev button (Desktop) */}
      <button
        onClick={onPrev}
        id="lightbox-prev-btn"
        className="absolute left-4 sm:left-6 top-1/2 -translate-y-1/2 p-3.5 rounded-full bg-white/10 hover:bg-[#D4AF37] hover:text-[#121214] text-white transition-all z-50 cursor-pointer hidden sm:flex items-center justify-center backdrop-blur-sm shadow-xl"
        aria-label="Previous Image"
      >
        <ChevronLeft className="w-6 h-6" />
      </button>

      {/* Next button (Desktop) */}
      <button
        onClick={onNext}
        id="lightbox-next-btn"
        className="absolute right-4 sm:right-6 top-1/2 -translate-y-1/2 p-3.5 rounded-full bg-white/10 hover:bg-[#D4AF37] hover:text-[#121214] text-white transition-all z-50 cursor-pointer hidden sm:flex items-center justify-center backdrop-blur-sm shadow-xl"
        aria-label="Next Image"
      >
        <ChevronRight className="w-6 h-6" />
      </button>

      {/* Main Image View */}
      <div className="max-w-4xl w-full max-h-[88vh] flex flex-col items-center justify-center px-2">
        <div className="relative max-h-[68vh] sm:max-h-[72vh] flex items-center justify-center overflow-hidden rounded-2xl border border-white/15 bg-black/40 shadow-2xl">
          <img
            src={currentItem.imageUrl}
            alt={currentItem.title}
            referrerPolicy="no-referrer"
            className="max-h-[68vh] sm:max-h-[72vh] w-auto max-w-full object-contain transition-transform duration-150"
            style={{
              transform: touchDelta !== 0 ? `translateX(${touchDelta * 0.35}px)` : undefined
            }}
          />
        </div>

        {/* Caption & Label Details */}
        <div className="mt-4 text-center text-white max-w-xl px-4">
          {(currentItem.label || currentItem.category) && (
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37]/40 text-[#F3E7C4] text-xs font-bold uppercase tracking-wider mb-2">
              <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>{currentItem.label || currentItem.category}</span>
            </div>
          )}
          <h3 className="text-base sm:text-xl font-serif font-bold text-white">
            {currentItem.title}
          </h3>
          {currentItem.caption && (
            <p className="text-xs sm:text-sm text-zinc-300 mt-1 font-light leading-relaxed">
              {currentItem.caption}
            </p>
          )}
        </div>

        {/* Mobile Swipe Hint and Arrow Controls */}
        <div className="flex sm:hidden items-center justify-between w-full max-w-xs mt-3 px-4">
          <button
            onClick={onPrev}
            className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 active:scale-95 text-white text-xs font-bold flex items-center gap-1"
          >
            <ChevronLeft className="w-4 h-4" /> Prev
          </button>
          <span className="text-[11px] text-zinc-400 font-medium">Swipe to flip</span>
          <button
            onClick={onNext}
            className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 active:scale-95 text-white text-xs font-bold flex items-center gap-1"
          >
            Next <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
