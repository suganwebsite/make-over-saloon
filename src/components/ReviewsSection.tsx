import { useState } from 'react';
import { Star, MessageSquare, ExternalLink, ChevronLeft, ChevronRight, Quote, CheckCircle2 } from 'lucide-react';
import { REVIEWS_DATA, BUSINESS_DATA } from '../data/salonData';

export function ReviewsSection() {
  const [activeSlide, setActiveSlide] = useState(0);

  const nextSlide = () => {
    setActiveSlide((prev) => (prev + 1) % REVIEWS_DATA.length);
  };

  const prevSlide = () => {
    setActiveSlide((prev) => (prev - 1 + REVIEWS_DATA.length) % REVIEWS_DATA.length);
  };

  return (
    <section id="reviews" className="py-20 bg-[#FDFBF7] text-[#1A1A1E] relative border-b border-stone-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D4AF37]/20 text-[#8C6D1F] border border-[#D4AF37]/30 text-xs font-bold uppercase tracking-wider mb-3">
            <Star className="w-3.5 h-3.5 fill-[#D4AF37] text-[#D4AF37]" />
            <span>Google Verified Reviews</span>
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-[#121214] tracking-tight">
            What Our Customers Say
          </h2>

          <p className="mt-4 text-base text-zinc-600 font-light max-w-2xl mx-auto">
            Real feedback from local Tilak Nagar and Chembur residents who visit Make Over Family Salon.
          </p>

          {/* Rating Summary Banner */}
          <div className="mt-6 inline-flex flex-wrap items-center justify-center gap-4 p-3 px-6 rounded-2xl bg-white border border-stone-200 shadow-sm">
            <div className="flex items-center gap-1.5">
              <div className="flex text-[#D4AF37]">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-[#D4AF37]" />
                ))}
              </div>
              <span className="font-bold text-lg text-zinc-900 ml-1">{BUSINESS_DATA.rating}</span>
              <span className="text-xs text-zinc-500">/ 5.0</span>
            </div>
            <span className="text-stone-300 hidden sm:inline">•</span>
            <div className="flex items-center gap-1 text-xs text-zinc-600 font-medium">
              <MessageSquare className="w-3.5 h-3.5 text-[#8C6D1F]" />
              <span>Based on {BUSINESS_DATA.totalReviews} Google Reviews</span>
            </div>
          </div>
        </div>

        {/* Carousel for mobile / Featured Highlight + Responsive Cards Grid */}
        <div className="mt-14 max-w-5xl mx-auto">
          {/* Main Interactive Carousel Card */}
          <div className="relative rounded-3xl bg-white p-6 sm:p-10 border border-stone-200 shadow-xl overflow-hidden">
            {/* Top accent line */}
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#D4AF37] via-[#DFBE58] to-[#8C6D1F]" />

            <div className="flex flex-col sm:flex-row items-start justify-between gap-6">
              <div className="flex-1">
                <Quote className="w-10 h-10 text-[#D4AF37]/30 mb-4" />

                <div className="flex items-center gap-1 text-[#D4AF37] mb-3">
                  {[...Array(REVIEWS_DATA[activeSlide].rating)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-[#D4AF37]" />
                  ))}
                </div>

                <blockquote className="text-xl sm:text-2xl md:text-3xl font-serif text-[#121214] font-medium leading-snug">
                  "{REVIEWS_DATA[activeSlide].quote}"
                </blockquote>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-stone-100 border border-stone-200 text-xs font-semibold text-zinc-800">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{REVIEWS_DATA[activeSlide].reviewerType}</span>
                  </div>

                  {REVIEWS_DATA[activeSlide].timeContext && (
                    <span className="text-xs text-zinc-500">
                      • {REVIEWS_DATA[activeSlide].timeContext}
                    </span>
                  )}

                  <span className="text-xs text-[#8C6D1F] font-medium">
                    via {REVIEWS_DATA[activeSlide].source}
                  </span>
                </div>
              </div>

              {/* Navigation Arrows */}
              <div className="flex sm:flex-col items-center gap-2 self-end sm:self-center">
                <button
                  id="reviews-prev-btn"
                  onClick={prevSlide}
                  className="p-3 rounded-full bg-stone-100 hover:bg-stone-200 text-zinc-800 transition-colors cursor-pointer active:scale-95"
                  aria-label="Previous Review"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  id="reviews-next-btn"
                  onClick={nextSlide}
                  className="p-3 rounded-full bg-[#121214] text-white hover:bg-zinc-800 transition-colors cursor-pointer active:scale-95 shadow-md"
                  aria-label="Next Review"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Slide Indicator Dots */}
            <div className="mt-8 pt-6 border-t border-stone-100 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                {REVIEWS_DATA.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveSlide(idx)}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      activeSlide === idx ? 'w-8 bg-[#8C6D1F]' : 'w-2 bg-stone-300'
                    }`}
                    aria-label={`Go to slide ${idx + 1}`}
                  />
                ))}
              </div>
              <span className="text-xs text-zinc-400 font-medium">
                {activeSlide + 1} of {REVIEWS_DATA.length} Highlights
              </span>
            </div>
          </div>

          {/* Grid summary of the 4 real themes */}
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {REVIEWS_DATA.map((rev, i) => (
              <div
                key={rev.id}
                onClick={() => setActiveSlide(i)}
                className={`p-4 rounded-xl border transition-all cursor-pointer ${
                  activeSlide === i
                    ? 'bg-[#121214] text-white border-[#D4AF37]'
                    : 'bg-white text-zinc-800 border-stone-200 hover:border-stone-300'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex text-[#D4AF37]">
                    {[...Array(5)].map((_, idx) => (
                      <Star key={idx} className="w-3 h-3 fill-[#D4AF37]" />
                    ))}
                  </div>
                  <span className={`text-[10px] uppercase tracking-wider font-semibold ${
                    activeSlide === i ? 'text-[#D4AF37]' : 'text-zinc-400'
                  }`}>
                    Google Review
                  </span>
                </div>
                <p className="text-xs font-medium line-clamp-2">"{rev.quote}"</p>
                <p className={`text-[11px] mt-2 ${
                  activeSlide === i ? 'text-zinc-400' : 'text-zinc-500'
                }`}>
                  {rev.reviewerType}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* View Reviews on Google Button */}
        <div className="mt-12 text-center">
          <a
            href={BUSINESS_DATA.googleReviewsUrl}
            target="_blank"
            rel="noopener noreferrer"
            id="view-reviews-google-btn"
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#121214] hover:bg-zinc-800 text-white font-bold text-xs uppercase tracking-wider shadow-md hover:shadow-lg transition-all active:scale-95"
          >
            <span>View Reviews on Google</span>
            <ExternalLink className="w-4 h-4 text-[#D4AF37]" />
          </a>
          <p className="text-xs text-zinc-500 mt-2">
            Opens Google Maps & Search reviews for Make Over Family Salon Chembur
          </p>
        </div>
      </div>
    </section>
  );
}
