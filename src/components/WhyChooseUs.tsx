import { Award, Sparkles, BadgePercent, ShieldCheck, Check, HeartHandshake } from 'lucide-react';
import { WHY_CHOOSE_US, BUSINESS_DATA } from '../data/salonData';

export function WhyChooseUs() {
  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'Award':
        return <Award className="w-7 h-7 text-[#D4AF37]" />;
      case 'Sparkles':
        return <Sparkles className="w-7 h-7 text-[#D4AF37]" />;
      case 'BadgePercent':
        return <BadgePercent className="w-7 h-7 text-[#D4AF37]" />;
      case 'ShieldCheck':
        return <ShieldCheck className="w-7 h-7 text-[#D4AF37]" />;
      default:
        return <Award className="w-7 h-7 text-[#D4AF37]" />;
    }
  };

  return (
    <section id="why-us" className="py-20 bg-[#F7F4EE] text-[#1A1A1E] relative border-y border-stone-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D4AF37]/20 text-[#8C6D1F] border border-[#D4AF37]/30 text-xs font-bold uppercase tracking-wider mb-3">
            <HeartHandshake className="w-3.5 h-3.5" />
            <span>The Make Over Difference</span>
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-[#121214] tracking-tight">
            Why Choose Make Over Family Salon
          </h2>

          <p className="mt-4 text-base text-zinc-600 font-light max-w-2xl mx-auto">
            Combining neighborhood warmth with refined grooming standards in Tilak Nagar, Chembur.
          </p>
        </div>

        {/* 4 Cards Grid */}
        <div className="mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {WHY_CHOOSE_US.map((item, index) => (
            <div
              key={item.id}
              id={`why-card-${item.id}`}
              className="group relative rounded-2xl bg-white p-7 border border-stone-200/80 shadow-sm hover:shadow-xl hover:border-[#D4AF37]/60 transition-all duration-300 flex flex-col justify-between hover:-translate-y-1.5"
            >
              <div>
                {/* Icon Container */}
                <div className="w-14 h-14 rounded-2xl bg-stone-100 flex items-center justify-center border border-stone-200 group-hover:bg-[#121214] group-hover:border-[#D4AF37]/50 transition-colors duration-300 shadow-sm mb-6">
                  {getIcon(item.icon)}
                </div>

                {/* Card Title */}
                <h3 className="text-lg sm:text-xl font-serif font-bold text-[#121214] group-hover:text-[#8C6D1F] transition-colors">
                  {item.title}
                </h3>

                {/* Description */}
                <p className="mt-3 text-sm text-zinc-600 leading-relaxed">
                  {item.description}
                </p>
              </div>

              {/* Sub-Feature Highlight Check */}
              <div className="mt-6 pt-4 border-t border-stone-100 flex items-center gap-2 text-xs font-semibold text-zinc-700">
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span>Verified in Customer Reviews</span>
              </div>
            </div>
          ))}
        </div>

        {/* Summary callout bar */}
        <div className="mt-12 p-5 rounded-xl bg-white border border-stone-200 flex flex-col sm:flex-row items-center justify-between gap-4 max-w-4xl mx-auto shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse shrink-0" />
            <p className="text-xs sm:text-sm text-zinc-700 font-medium">
              Open 7 Days a week until 10:00 PM • Opposite Saraswat Bank, Tilak Nagar, Chembur
            </p>
          </div>
          <a
            href={`tel:${BUSINESS_DATA.phoneRaw}`}
            className="text-xs font-bold text-[#8C6D1F] hover:underline shrink-0"
          >
            Call {BUSINESS_DATA.phone} →
          </a>
        </div>
      </div>
    </section>
  );
}
