import { Star, MessageSquare, Scissors, MapPin, CheckCircle2, HeartHandshake, Sparkles, Phone } from 'lucide-react';
import { BUSINESS_DATA } from '../data/salonData';

interface AboutSectionProps {
  onOpenBookingModal: () => void;
}

export function AboutSection({ onOpenBookingModal }: AboutSectionProps) {
  return (
    <section id="about" className="py-20 bg-[#FDFBF7] text-[#1A1A1E] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Visual Column with Image & Card highlights */}
          <div className="lg:col-span-5 relative">
            <div className="relative rounded-2xl overflow-hidden shadow-2xl border-4 border-white">
              <img
                src="https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=800&q=80"
                alt="Make Over Family Salon professional tools and clean salon environment"
                className="w-full h-[380px] sm:h-[440px] object-cover"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 text-white p-4 rounded-xl bg-black/40 backdrop-blur-md border border-white/10">
                <p className="text-xs text-[#D4AF37] font-semibold tracking-wider uppercase">
                  Welcome to Make Over
                </p>
                <p className="text-sm font-semibold text-zinc-100 mt-0.5">
                  Make Over Family Salon • Tilak Nagar, Chembur
                </p>
                <p className="text-xs text-zinc-300 mt-1">
                  Serving individuals and families with care, hygiene, and courteous service.
                </p>
              </div>
            </div>

            {/* Floating Trust Badge */}
            <div className="absolute -top-4 -right-4 bg-[#121214] text-white p-4 rounded-xl shadow-xl border border-[#D4AF37]/30 hidden sm:flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#D4AF37]/20 flex items-center justify-center text-[#D4AF37]">
                <Star className="w-5 h-5 fill-[#D4AF37]" />
              </div>
              <div>
                <div className="flex items-center gap-1">
                  <span className="font-bold text-lg text-white">3.9</span>
                  <span className="text-xs text-zinc-400">/ 5.0</span>
                </div>
                <p className="text-[11px] text-zinc-300">Google Rating (37 Reviews)</p>
              </div>
            </div>
          </div>

          {/* Right Content Column */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            {/* Section Tag */}
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D4AF37]/15 text-[#8C6D1F] border border-[#D4AF37]/30 text-xs font-bold uppercase tracking-wider w-fit mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              <span>About Our Salon</span>
            </div>

            <h2 className="text-2xl sm:text-4xl lg:text-4xl font-serif font-bold text-[#121214] tracking-tight leading-tight">
              Your Local Family Salon in Chembur
            </h2>

            <p className="mt-4 text-base sm:text-lg text-zinc-700 leading-relaxed">
              Make Over Family Salon offers professional hair and beauty services in Tilak Nagar, Chembur.
              With experienced staff, quality products, and affordable pricing, we aim to give every
              customer a comfortable and satisfying salon experience.
            </p>

            {/* Core Values Bullet Points */}
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="flex items-start gap-2.5 p-3 rounded-xl bg-stone-100/80 border border-stone-200/60">
                <CheckCircle2 className="w-4 h-4 text-[#8C6D1F] shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-bold text-zinc-900">Family-Friendly Atmosphere</h4>
                  <p className="text-xs text-zinc-600 mt-0.5">Welcoming environment for men, women, and children alike.</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5 p-3 rounded-xl bg-stone-100/80 border border-stone-200/60">
                <CheckCircle2 className="w-4 h-4 text-[#8C6D1F] shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-bold text-zinc-900">Hygiene First Approach</h4>
                  <p className="text-xs text-zinc-600 mt-0.5">Sanitized styling tools, fresh capes, and clean chairs.</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5 p-3 rounded-xl bg-stone-100/80 border border-stone-200/60">
                <CheckCircle2 className="w-4 h-4 text-[#8C6D1F] shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-bold text-zinc-900">Polite & Attentive Staff</h4>
                  <p className="text-xs text-zinc-600 mt-0.5">Courteous hairdressers who listen to your haircut style preferences.</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5 p-3 rounded-xl bg-stone-100/80 border border-stone-200/60">
                <CheckCircle2 className="w-4 h-4 text-[#8C6D1F] shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-bold text-zinc-900">Accessible & Affordable</h4>
                  <p className="text-xs text-zinc-600 mt-0.5">High quality grooming services without exorbitant pricing.</p>
                </div>
              </div>
            </div>

            {/* Statistics / Cards Grid */}
            <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-3">
              {/* Card 1: 3.9 Google Rating */}
              <div className="p-3.5 rounded-xl bg-white border border-stone-200 shadow-sm text-center">
                <div className="flex items-center justify-center gap-1 text-[#B8860B] mb-1">
                  <Star className="w-4 h-4 fill-[#D4AF37] text-[#D4AF37]" />
                  <span className="text-xl font-bold text-zinc-900">3.9</span>
                </div>
                <p className="text-xs font-semibold text-zinc-800">Google Rating</p>
                <p className="text-[10px] text-zinc-500">Real Reviews</p>
              </div>

              {/* Card 2: 37 Reviews */}
              <div className="p-3.5 rounded-xl bg-white border border-stone-200 shadow-sm text-center">
                <div className="flex items-center justify-center gap-1 text-zinc-700 mb-1">
                  <MessageSquare className="w-4 h-4 text-[#8C6D1F]" />
                  <span className="text-xl font-bold text-zinc-900">37</span>
                </div>
                <p className="text-xs font-semibold text-zinc-800">Google Reviews</p>
                <p className="text-[10px] text-zinc-500">Verified Feedback</p>
              </div>

              {/* Card 3: Professional Staff */}
              <div className="p-3.5 rounded-xl bg-white border border-stone-200 shadow-sm text-center">
                <div className="flex items-center justify-center gap-1 text-zinc-700 mb-1">
                  <Scissors className="w-4 h-4 text-[#8C6D1F]" />
                  <span className="text-sm font-bold text-zinc-900">Skilled</span>
                </div>
                <p className="text-xs font-semibold text-zinc-800">Experienced Staff</p>
                <p className="text-[10px] text-zinc-500">Hair & Beauty Care</p>
              </div>

              {/* Card 4: Tilak Nagar, Chembur */}
              <div className="p-3.5 rounded-xl bg-white border border-stone-200 shadow-sm text-center">
                <div className="flex items-center justify-center gap-1 text-zinc-700 mb-1">
                  <MapPin className="w-4 h-4 text-[#8C6D1F]" />
                  <span className="text-sm font-bold text-zinc-900">Chembur</span>
                </div>
                <p className="text-xs font-semibold text-zinc-800">Tilak Nagar</p>
                <p className="text-[10px] text-zinc-500">Opp. Saraswat Bank</p>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                onClick={onOpenBookingModal}
                className="px-6 py-3 rounded-xl bg-[#121214] text-white font-bold text-xs uppercase tracking-wider hover:bg-zinc-800 active:scale-95 transition-all shadow-md cursor-pointer"
              >
                Book Your Visit
              </button>
              <a
                href={`tel:${BUSINESS_DATA.phoneRaw}`}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-stone-300 text-zinc-800 font-semibold text-xs hover:border-zinc-900 transition-colors"
              >
                <Phone className="w-3.5 h-3.5 text-[#8C6D1F]" />
                <span>Call {BUSINESS_DATA.phone}</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
