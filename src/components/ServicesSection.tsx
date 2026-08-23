import { useState } from 'react';
import { Scissors, Sparkles, Users, Search, Clock, ArrowRight, MessageCircle, Info, Check } from 'lucide-react';
import { SERVICE_CATEGORIES, buildWhatsAppBookingUrl } from '../data/salonData';
import { ServiceItem } from '../types';

interface ServicesSectionProps {
  onSelectServiceForBooking: (serviceId: string) => void;
}

export function ServicesSection({ onSelectServiceForBooking }: ServicesSectionProps) {
  const [activeTab, setActiveTab] = useState<'all' | 'hair' | 'beauty' | 'family'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Filter services
  const filteredCategories = SERVICE_CATEGORIES.map((cat) => {
    let services = cat.services;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      services = services.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.description.toLowerCase().includes(q) ||
          (s.idealFor && s.idealFor.toLowerCase().includes(q))
      );
    }
    return { ...cat, services };
  }).filter((cat) => (activeTab === 'all' ? true : cat.id === activeTab));

  const totalVisibleServices = filteredCategories.reduce((acc, cat) => acc + cat.services.length, 0);

  const getCategoryIcon = (id: string) => {
    switch (id) {
      case 'hair':
        return <Scissors className="w-5 h-5" />;
      case 'beauty':
        return <Sparkles className="w-5 h-5" />;
      case 'family':
        return <Users className="w-5 h-5" />;
      default:
        return <Scissors className="w-5 h-5" />;
    }
  };

  return (
    <section id="services" className="py-20 bg-[#16161B] text-white relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D4AF37]/15 text-[#E6CA65] border border-[#D4AF37]/30 text-xs font-bold uppercase tracking-wider mb-3">
            <Scissors className="w-3.5 h-3.5" />
            <span>Salon Menu & Treatments</span>
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-white tracking-tight">
            Our Hair & Beauty Services
          </h2>

          <p className="mt-4 text-base text-zinc-400 font-light max-w-2xl mx-auto">
            From precision haircuts and tailored beard styling to rejuvenating hair spa and skincare — crafted for men, women, and kids.
          </p>

          {/* Pricing Notice Callout */}
          <div className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-xs sm:text-sm text-zinc-300">
            <Info className="w-4 h-4 text-[#D4AF37] shrink-0" />
            <span>
              <strong>Note:</strong> Contact us for service availability and custom pricing packages.
            </span>
          </div>
        </div>

        {/* Filter Controls & Search Bar */}
        <div className="mt-10 flex flex-col md:flex-row items-center justify-between gap-4 max-w-4xl mx-auto">
          {/* Category Tabs */}
          <div className="flex flex-wrap justify-center gap-2 p-1.5 rounded-xl bg-[#121214] border border-white/10 w-full sm:w-auto">
            <button
              id="services-tab-all"
              onClick={() => setActiveTab('all')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'all'
                  ? 'bg-gradient-to-r from-[#D4AF37] to-[#B8860B] text-[#121214] shadow-md'
                  : 'text-zinc-400 hover:text-white hover:bg-white/5'
              }`}
            >
              All Services
            </button>
            <button
              id="services-tab-hair"
              onClick={() => setActiveTab('hair')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'hair'
                  ? 'bg-gradient-to-r from-[#D4AF37] to-[#B8860B] text-[#121214] shadow-md'
                  : 'text-zinc-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Scissors className="w-3.5 h-3.5" />
              Hair Services
            </button>
            <button
              id="services-tab-beauty"
              onClick={() => setActiveTab('beauty')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'beauty'
                  ? 'bg-gradient-to-r from-[#D4AF37] to-[#B8860B] text-[#121214] shadow-md'
                  : 'text-zinc-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              Beauty & Grooming
            </button>
            <button
              id="services-tab-family"
              onClick={() => setActiveTab('family')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'family'
                  ? 'bg-gradient-to-r from-[#D4AF37] to-[#B8860B] text-[#121214] shadow-md'
                  : 'text-zinc-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              Family & Kids
            </button>
          </div>

          {/* Search Input */}
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="services-search-input"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search haircut, spa, facial..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#121214] border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#D4AF37] transition-colors"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-zinc-500 hover:text-zinc-300"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Services Grouping */}
        <div className="mt-12 space-y-12">
          {totalVisibleServices === 0 ? (
            <div className="text-center py-16 bg-[#1A1A20] rounded-2xl border border-white/5 p-8">
              <p className="text-zinc-400 text-sm">No services found matching "{searchQuery}".</p>
              <button
                onClick={() => {
                  setSearchQuery('');
                  setActiveTab('all');
                }}
                className="mt-3 px-4 py-2 rounded-lg bg-[#D4AF37] text-[#121214] text-xs font-bold cursor-pointer"
              >
                Reset Filter
              </button>
            </div>
          ) : (
            filteredCategories.map((category) => {
              if (category.services.length === 0) return null;

              return (
                <div key={category.id} className="space-y-6">
                  {/* Category Banner Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-white/10">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#D4AF37]/20 text-[#D4AF37] flex items-center justify-center border border-[#D4AF37]/30">
                        {getCategoryIcon(category.id)}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-xl sm:text-2xl font-serif font-bold text-white">
                            {category.title}
                          </h3>
                        </div>
                        <p className="text-xs text-zinc-400 mt-0.5">{category.description}</p>
                      </div>
                    </div>

                    {/* Category Fast Book Button */}
                    <button
                      id={`category-book-btn-${category.id}`}
                      onClick={() => onSelectServiceForBooking(category.services[0]?.id || '')}
                      className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold text-zinc-200 border border-white/10 hover:border-[#D4AF37] transition-colors cursor-pointer"
                    >
                      <span>Book in {category.title}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#D4AF37]" />
                    </button>
                  </div>

                  {/* Services Grid for this Category */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {category.services.map((service: ServiceItem) => {
                      const whatsappInquiryUrl = buildWhatsAppBookingUrl({
                        serviceName: service.name,
                      });

                      return (
                        <div
                          key={service.id}
                          id={`service-card-${service.id}`}
                          className="group relative rounded-2xl bg-[#1D1D24] p-5 sm:p-6 border border-white/5 hover:border-[#D4AF37]/50 transition-all duration-300 flex flex-col justify-between hover:shadow-xl hover:shadow-black/40 hover:-translate-y-1"
                        >
                          {/* Card Content */}
                          <div>
                            {/* Top Badges */}
                            <div className="flex items-center justify-between gap-2 mb-3">
                              {service.popular ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#D4AF37]/20 text-[#F3E7C4] text-[10px] font-bold uppercase tracking-wider border border-[#D4AF37]/40">
                                  <Sparkles className="w-2.5 h-2.5" />
                                  {service.tag || 'Popular'}
                                </span>
                              ) : (
                                <span className="text-[10px] font-medium text-zinc-500 uppercase tracking-wider">
                                  {category.title}
                                </span>
                              )}

                              {service.duration && (
                                <span className="flex items-center gap-1 text-[11px] text-zinc-400">
                                  <Clock className="w-3 h-3 text-[#D4AF37]" />
                                  {service.duration}
                                </span>
                              )}
                            </div>

                            {/* Service Title */}
                            <h4 className="text-base sm:text-lg font-bold text-white group-hover:text-[#F3E7C4] transition-colors leading-snug">
                              {service.name}
                            </h4>

                            {/* Service Description */}
                            <p className="mt-2.5 text-xs sm:text-sm text-zinc-300 leading-relaxed">
                              {service.description}
                            </p>

                            {/* Ideal For Pill */}
                            {service.idealFor && (
                              <div className="mt-3 flex items-center gap-1.5 text-[11px] text-zinc-400">
                                <span className="text-zinc-500">Best for:</span>
                                <span className="text-zinc-300 font-medium">{service.idealFor}</span>
                              </div>
                            )}
                          </div>

                          {/* Action Footer */}
                          <div className="mt-6 pt-4 border-t border-white/5 flex items-center justify-between gap-2">
                            <button
                              id={`book-service-${service.id}`}
                              onClick={() => onSelectServiceForBooking(service.id)}
                              className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-[#D4AF37] hover:bg-[#E5BE4A] text-[#121214] text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer active:scale-95 shadow-md shadow-[#D4AF37]/10"
                            >
                              <span>Book Now</span>
                            </button>

                            <a
                              href={whatsappInquiryUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              id={`whatsapp-inquire-${service.id}`}
                              className="p-2.5 rounded-xl bg-white/5 hover:bg-[#25D366]/20 border border-white/10 hover:border-[#25D366]/50 text-zinc-300 hover:text-[#25D366] transition-all"
                              title="Inquire on WhatsApp"
                              aria-label={`Inquire about ${service.name} on WhatsApp`}
                            >
                              <MessageCircle className="w-4 h-4" />
                            </a>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Bottom banner for personalized consultation */}
        <div className="mt-16 rounded-2xl bg-gradient-to-r from-[#202028] via-[#2A2A35] to-[#202028] p-6 sm:p-8 border border-white/10 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xl">
          <div className="space-y-1 text-center sm:text-left">
            <h4 className="text-lg sm:text-xl font-bold text-white">
              Looking for a custom haircut style or bridal/groom package?
            </h4>
            <p className="text-xs sm:text-sm text-zinc-300">
              Walk in or contact our team in Chembur for personalized styling recommendations and group bookings.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => onSelectServiceForBooking('custom')}
              className="px-5 py-3 rounded-xl bg-white text-[#121214] hover:bg-[#D4AF37] text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
            >
              Consult Stylist
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
