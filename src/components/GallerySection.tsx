import { useState } from 'react';
import { Image as ImageIcon, Sparkles, Eye, Plus, Maximize2 } from 'lucide-react';
import { GALLERY_ITEMS } from '../data/salonData';
import { GalleryItem } from '../types';

interface GallerySectionProps {
  onOpenLightbox: (index: number) => void;
}

export function GallerySection({ onOpenLightbox }: GallerySectionProps) {
  const [activeFilter, setActiveFilter] = useState<string>('all');
  const [showAll, setShowAll] = useState(false);

  const filterTabs = [
    { id: 'all', label: 'All Photos' },
    { id: 'interior', label: 'Salon Interior' },
    { id: 'haircuts', label: 'Haircuts' },
    { id: 'hairstyles', label: 'Hairstyles' },
    { id: 'styling', label: 'Styling & Beard' },
    { id: 'experience', label: 'Salon Experience' },
  ];

  const filteredItems = GALLERY_ITEMS.filter((item) =>
    activeFilter === 'all' ? true : item.category === activeFilter
  );

  // Initial display count vs showAll
  const displayItems = showAll ? filteredItems : filteredItems.slice(0, 6);

  return (
    <section id="gallery" className="py-20 bg-[#121214] text-white relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D4AF37]/15 text-[#E6CA65] border border-[#D4AF37]/30 text-xs font-bold uppercase tracking-wider mb-3">
            <ImageIcon className="w-3.5 h-3.5" />
            <span>Visual Showcase</span>
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-white tracking-tight">
            Salon Gallery & Craftsmanship
          </h2>

          <p className="mt-4 text-base text-zinc-400 font-light max-w-2xl mx-auto">
            Take a look at our clean salon environment, styling stations, and haircut finishes in Chembur.
          </p>
        </div>

        {/* Category Filters */}
        <div className="mt-10 flex flex-wrap justify-center gap-2 max-w-3xl mx-auto">
          {filterTabs.map((tab) => (
            <button
              key={tab.id}
              id={`gallery-filter-${tab.id}`}
              onClick={() => {
                setActiveFilter(tab.id);
                setShowAll(false);
              }}
              className={`px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeFilter === tab.id
                  ? 'bg-[#D4AF37] text-[#121214] shadow-md font-bold'
                  : 'bg-[#1D1D24] text-zinc-400 hover:text-white hover:bg-zinc-800 border border-white/5'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Responsive Grid: 2-column on mobile, 3-column on desktop */}
        <div className="mt-12 grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6">
          {displayItems.map((item: GalleryItem, index: number) => {
            const originalIndex = GALLERY_ITEMS.findIndex((g) => g.id === item.id);

            return (
              <div
                key={item.id}
                id={`gallery-item-${item.id}`}
                onClick={() => onOpenLightbox(originalIndex >= 0 ? originalIndex : 0)}
                className="group relative rounded-xl sm:rounded-2xl overflow-hidden bg-zinc-900 border border-white/10 aspect-square sm:aspect-[4/3] cursor-pointer shadow-lg hover:shadow-2xl hover:border-[#D4AF37]/60 transition-all duration-300"
              >
                {/* Image */}
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  loading="lazy"
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                />

                {/* Dark Overlay & Metadata */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent opacity-80 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-3 sm:p-5">
                  <span className="text-[10px] font-bold text-[#D4AF37] uppercase tracking-wider">
                    {item.category}
                  </span>
                  <h4 className="text-xs sm:text-base font-bold text-white leading-tight mt-0.5">
                    {item.title}
                  </h4>
                  {item.caption && (
                    <p className="text-[11px] text-zinc-300 hidden sm:block mt-1 line-clamp-1">
                      {item.caption}
                    </p>
                  )}
                  <div className="mt-2 flex items-center gap-1 text-[11px] text-[#D4AF37] font-medium">
                    <Maximize2 className="w-3 h-3" />
                    <span>Tap to expand</span>
                  </div>
                </div>

                {/* Mobile tap indicator icon */}
                <div className="absolute top-2 right-2 p-1.5 rounded-full bg-black/50 backdrop-blur-sm text-white/80 sm:hidden">
                  <Eye className="w-3 h-3" />
                </div>
              </div>
            );
          })}
        </div>

        {/* View More Photos Button */}
        {filteredItems.length > 6 && !showAll && (
          <div className="mt-12 text-center">
            <button
              id="gallery-view-more-btn"
              onClick={() => setShowAll(true)}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white font-bold text-xs uppercase tracking-wider hover:border-[#D4AF37] transition-all cursor-pointer active:scale-95"
            >
              <Plus className="w-4 h-4 text-[#D4AF37]" />
              <span>View More Photos ({filteredItems.length - 6} more)</span>
            </button>
          </div>
        )}

        {/* Information note for salon owner / visitors */}
        <div className="mt-14 p-4 rounded-xl bg-[#1A1A22] border border-white/5 text-center text-xs text-zinc-400 max-w-xl mx-auto">
          <p>
            ✨ Real salon gallery updated regularly with customer transformations & styling snapshots.
          </p>
        </div>
      </div>
    </section>
  );
}
