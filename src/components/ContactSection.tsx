import { useState } from 'react';
import { MapPin, Phone, MessageCircle, Navigation, Copy, Check, Clock, Sparkles, Building, Landmark } from 'lucide-react';
import { BUSINESS_DATA, buildWhatsAppDirectUrl } from '../data/salonData';

export function ContactSection() {
  const [copiedPlusCode, setCopiedPlusCode] = useState(false);
  const [copiedAddress, setCopiedAddress] = useState(false);

  const handleCopyPlusCode = () => {
    navigator.clipboard.writeText(BUSINESS_DATA.plusCode);
    setCopiedPlusCode(true);
    setTimeout(() => setCopiedPlusCode(false), 2000);
  };

  const handleCopyAddress = () => {
    navigator.clipboard.writeText(BUSINESS_DATA.fullAddress);
    setCopiedAddress(true);
    setTimeout(() => setCopiedAddress(false), 2000);
  };

  return (
    <section id="contact" className="py-20 bg-[#FDFBF7] text-[#1A1A1E] relative border-t border-stone-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D4AF37]/20 text-[#8C6D1F] border border-[#D4AF37]/30 text-xs font-bold uppercase tracking-wider mb-3">
            <MapPin className="w-3.5 h-3.5" />
            <span>Salon Location & Contact</span>
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-[#121214] tracking-tight">
            Visit Make Over Family Salon
          </h2>

          <p className="mt-4 text-base text-zinc-600 font-light max-w-2xl mx-auto">
            Conveniently located in Tilak Nagar, Chembur, opposite Saraswat Bank. Walk-ins and appointments welcome daily.
          </p>
        </div>

        {/* Contact Information & Interactive Map Grid */}
        <div className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left Column: Contact Cards & Details */}
          <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
            {/* Primary Address Card */}
            <div className="p-6 sm:p-8 rounded-3xl bg-white border border-stone-200 shadow-lg space-y-5">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-[#121214] text-[#D4AF37] flex items-center justify-center shrink-0 shadow-md">
                  <MapPin className="w-6 h-6" />
                </div>
                <div className="flex-1">
                  <span className="text-[11px] font-bold text-[#8C6D1F] uppercase tracking-wider">
                    Location & Landmark
                  </span>
                  <h3 className="text-base sm:text-lg font-bold text-zinc-900 mt-0.5">
                    Make Over Family Salon
                  </h3>

                  <div className="mt-3 text-xs sm:text-sm text-zinc-700 space-y-1 leading-relaxed">
                    <p className="font-semibold text-zinc-900">{BUSINESS_DATA.buildingAddress}</p>
                    <p className="text-zinc-600 flex items-center gap-1.5">
                      <Landmark className="w-3.5 h-3.5 text-[#8C6D1F]" />
                      {BUSINESS_DATA.landmark}
                    </p>
                    <p>{BUSINESS_DATA.area},</p>
                    <p>{BUSINESS_DATA.city} – {BUSINESS_DATA.pinCode}</p>
                  </div>

                  <button
                    onClick={handleCopyAddress}
                    className="mt-3 inline-flex items-center gap-1.5 text-xs text-[#8C6D1F] hover:text-zinc-900 font-semibold cursor-pointer transition-colors"
                  >
                    {copiedAddress ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span className="text-emerald-600">Address Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Address</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Plus Code Badge */}
              <div className="p-3.5 rounded-xl bg-stone-100 border border-stone-200 flex items-center justify-between gap-2">
                <div>
                  <p className="text-[10px] uppercase tracking-wider font-bold text-zinc-500">
                    Google Plus Code
                  </p>
                  <p className="text-xs font-mono font-bold text-zinc-800">
                    {BUSINESS_DATA.plusCode}
                  </p>
                </div>
                <button
                  onClick={handleCopyPlusCode}
                  id="copy-plus-code-btn"
                  className="px-2.5 py-1.5 rounded-lg bg-white border border-stone-300 text-zinc-700 text-xs font-semibold hover:bg-stone-50 active:scale-95 transition-all flex items-center gap-1 shadow-xs cursor-pointer"
                  title="Copy Plus Code for Google Maps"
                >
                  {copiedPlusCode ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedPlusCode ? 'Copied' : 'Copy'}</span>
                </button>
              </div>

              {/* Phone & Timings */}
              <div className="space-y-3 pt-2 border-t border-stone-100">
                <div className="flex items-center justify-between text-xs sm:text-sm">
                  <span className="text-zinc-500 flex items-center gap-1.5">
                    <Phone className="w-4 h-4 text-[#8C6D1F]" />
                    Direct Phone:
                  </span>
                  <a
                    href={`tel:${BUSINESS_DATA.phoneRaw}`}
                    className="font-bold text-zinc-900 hover:text-[#8C6D1F] transition-colors"
                  >
                    {BUSINESS_DATA.phone}
                  </a>
                </div>

                <div className="flex items-center justify-between text-xs sm:text-sm">
                  <span className="text-zinc-500 flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-[#8C6D1F]" />
                    Hours:
                  </span>
                  <span className="font-semibold text-emerald-700">
                    {BUSINESS_DATA.openingHours}
                  </span>
                </div>
              </div>
            </div>

            {/* Action Buttons: Call Now, WhatsApp Us, Get Directions */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* 1. Call Now */}
              <a
                href={`tel:${BUSINESS_DATA.phoneRaw}`}
                id="contact-call-btn"
                className="flex items-center justify-center gap-2 p-3.5 rounded-xl bg-[#121214] text-white font-bold text-xs uppercase tracking-wider hover:bg-zinc-800 shadow-md active:scale-95 transition-all"
              >
                <Phone className="w-4 h-4 text-[#D4AF37]" />
                <span>Call Now</span>
              </a>

              {/* 2. WhatsApp Us */}
              <a
                href={buildWhatsAppDirectUrl()}
                target="_blank"
                rel="noopener noreferrer"
                id="contact-whatsapp-btn"
                className="flex items-center justify-center gap-2 p-3.5 rounded-xl bg-[#25D366] hover:bg-[#20ba5a] text-[#121214] font-bold text-xs uppercase tracking-wider shadow-md active:scale-95 transition-all"
              >
                <MessageCircle className="w-4 h-4 text-[#121214]" />
                <span>WhatsApp</span>
              </a>

              {/* 3. Get Directions */}
              <a
                href={BUSINESS_DATA.googleDirectionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                id="contact-directions-btn"
                className="flex items-center justify-center gap-2 p-3.5 rounded-xl bg-white border border-stone-300 text-zinc-900 hover:border-zinc-900 font-bold text-xs uppercase tracking-wider shadow-xs active:scale-95 transition-all"
              >
                <Navigation className="w-4 h-4 text-[#8C6D1F]" />
                <span>Directions</span>
              </a>
            </div>
          </div>

          {/* Right Column: Google Maps Embed with Overlay Controls */}
          <div className="lg:col-span-7 flex flex-col">
            <div className="relative rounded-3xl overflow-hidden bg-stone-200 border-2 border-stone-300 shadow-xl flex-1 min-h-[380px] sm:min-h-[460px]">
              <iframe
                title="Make Over Family Salon Location in Tilak Nagar Chembur"
                src="https://maps.google.com/maps?q=Building%20No.%2055,%20Shop%20No.%203,%20Tilak%20Nagar,%20Opposite%20Saraswat%20Bank,%20Chembur,%20Mumbai,%20Maharashtra%20400089&t=&z=16&ie=UTF8&iwloc=&output=embed"
                className="w-full h-full min-h-[380px] sm:min-h-[460px] border-0"
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />

              {/* Floating Map Details pill */}
              <div className="absolute top-4 left-4 right-4 sm:right-auto sm:max-w-xs bg-[#121214]/90 backdrop-blur-md text-white p-3.5 rounded-2xl border border-white/10 shadow-xl pointer-events-none">
                <p className="text-xs font-bold text-[#D4AF37]">Make Over Family Salon</p>
                <p className="text-[11px] text-zinc-300 mt-0.5">
                  Tilak Nagar • Opp. Saraswat Bank, Chembur
                </p>
                <p className="text-[10px] text-emerald-400 font-medium mt-1">
                  ● Open Today until 10:00 PM
                </p>
              </div>

              {/* Bottom Quick Directions Link */}
              <div className="absolute bottom-4 right-4">
                <a
                  href={BUSINESS_DATA.googleDirectionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white text-zinc-900 font-bold text-xs shadow-lg hover:bg-stone-100 transition-colors"
                >
                  <Navigation className="w-3.5 h-3.5 text-[#8C6D1F]" />
                  <span>Open in Google Maps</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
