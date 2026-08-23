import { useState, useEffect, FormEvent } from 'react';
import { X, Calendar, Clock, User, Phone, MessageSquare, Send, CheckCircle2, MessageCircle, AlertCircle, Sparkles, Loader2 } from 'lucide-react';
import { ALL_SERVICES, BUSINESS_DATA, buildWhatsAppBookingUrl } from '../data/salonData';
import { ServiceItem } from '../types';
import { api } from '../services/api';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialServiceId?: string;
}

interface SlotInfo {
  time: string;
  isAvailable: boolean;
  reason?: string;
  bookedCount: number;
  maxAllowed: number;
}

export function BookingModal({ isOpen, onClose, initialServiceId }: BookingModalProps) {
  const todayStr = new Date().toISOString().split('T')[0];

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [serviceId, setServiceId] = useState(initialServiceId || ALL_SERVICES[0]?.id || '');
  const [preferredDate, setPreferredDate] = useState(todayStr);
  const [preferredTime, setPreferredTime] = useState('11:00 AM');
  const [message, setMessage] = useState('');

  const [servicesList, setServicesList] = useState<ServiceItem[]>(ALL_SERVICES);
  const [slotsList, setSlotsList] = useState<SlotInfo[]>([]);
  const [isDateBlocked, setIsDateBlocked] = useState(false);
  const [blockReason, setBlockReason] = useState('');
  const [slotsLoading, setSlotsLoading] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [bookingConfirmationMsg, setBookingConfirmationMsg] = useState('');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (initialServiceId) {
      setServiceId(initialServiceId);
    }
  }, [initialServiceId]);

  useEffect(() => {
    if (isOpen) {
      api.getServices(false).then(srvs => {
        if (srvs && srvs.length > 0) setServicesList(srvs);
      }).catch(() => {});
    }
  }, [isOpen]);

  useEffect(() => {
    if (!preferredDate || !isOpen) return;

    let isMounted = true;
    setSlotsLoading(true);

    api.getAvailableSlots(preferredDate)
      .then(res => {
        if (!isMounted) return;
        setIsDateBlocked(res.isDateBlocked);
        setBlockReason(res.blockReason || '');
        setSlotsList(res.slots || []);

        const currentSlot = res.slots.find(s => s.time === preferredTime);
        if (!currentSlot || !currentSlot.isAvailable) {
          const firstAvailable = res.slots.find(s => s.isAvailable);
          if (firstAvailable) {
            setPreferredTime(firstAvailable.time);
          }
        }
      })
      .catch(() => {})
      .finally(() => {
        if (isMounted) setSlotsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [preferredDate, isOpen]);

  // Lock body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const selectedService = servicesList.find((s) => s.id === serviceId) || ALL_SERVICES.find((s) => s.id === serviceId);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!fullName.trim()) {
      setFormError('Please enter your name.');
      return;
    }
    if (!phone.trim() || phone.replace(/\D/g, '').length < 10) {
      setFormError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (!preferredDate) {
      setFormError('Please choose a date.');
      return;
    }
    if (isDateBlocked) {
      setFormError(blockReason || 'Salon is closed on this date.');
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await api.bookAppointment({
        fullName: fullName.trim(),
        phone: phone.trim(),
        serviceId,
        preferredDate,
        preferredTime,
        message: message.trim()
      });

      setBookingConfirmationMsg(
        response.message || 'Your appointment request has been received. The salon will confirm your appointment shortly.'
      );
      setIsSubmitted(true);
    } catch (err: any) {
      setFormError(err.message || 'Failed to submit booking. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleWhatsAppBookingDirect = () => {
    const url = buildWhatsAppBookingUrl({
      fullName: fullName || undefined,
      phone: phone || undefined,
      serviceName: selectedService?.name || 'General Salon Service',
      preferredDate: preferredDate || undefined,
      preferredTime: preferredTime || undefined,
      message: message || undefined
    });
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleClose = () => {
    setIsSubmitted(false);
    setFormError('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-[#18181C] border border-[#2F2F36] text-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden relative max-h-[92vh] flex flex-col">
        {/* Top Header */}
        <div className="p-5 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#D4AF37] flex items-center justify-center text-[#121214] font-bold text-xs">
              MO
            </div>
            <div>
              <h3 className="font-serif text-lg sm:text-xl font-bold text-white">
                Book Salon Appointment
              </h3>
              <p className="text-[11px] text-[#D4AF37]">Make Over Family Salon • Tilak Nagar</p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <div className="p-5 sm:p-6 overflow-y-auto flex-1">
          {isSubmitted ? (
            <div className="py-6 text-center space-y-4">
              <div className="w-14 h-14 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-7 h-7" />
              </div>

              <span className="px-3 py-0.5 rounded-full bg-amber-500/10 text-amber-300 text-[11px] font-bold uppercase tracking-wider border border-amber-500/20 inline-block">
                Status: Pending Confirmation
              </span>

              <h4 className="font-serif text-xl sm:text-2xl font-bold text-white">
                Request Received!
              </h4>

              <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed max-w-sm mx-auto">
                {bookingConfirmationMsg || 'Your appointment request has been received. The salon will confirm your appointment shortly.'}
              </p>

              <div className="bg-[#121214] p-4 rounded-xl text-left text-xs space-y-2 max-w-sm mx-auto border border-white/5">
                <div className="flex justify-between">
                  <span className="text-zinc-400">Customer:</span>
                  <span className="font-semibold text-white">{fullName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-400">Service:</span>
                  <span className="font-semibold text-white">{selectedService?.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-400">Date & Time:</span>
                  <span className="font-bold text-[#D4AF37]">{preferredDate} at {preferredTime}</span>
                </div>
              </div>

              <div className="pt-2 space-y-2">
                <button
                  onClick={handleWhatsAppBookingDirect}
                  className="w-full py-3 px-4 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer shadow-md"
                >
                  <MessageCircle className="w-4 h-4" />
                  Send to Salon WhatsApp
                </button>

                <button
                  onClick={handleClose}
                  className="w-full py-2.5 px-4 rounded-xl bg-white/10 text-zinc-300 text-xs font-semibold hover:bg-white/20 cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {formError && (
                <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Service */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1">
                  1. Select Treatment / Service *
                </label>
                <select
                  value={serviceId}
                  onChange={(e) => setServiceId(e.target.value)}
                  className="w-full bg-[#121214] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:border-[#D4AF37]"
                >
                  {servicesList.map((srv) => (
                    <option key={srv.id} value={srv.id}>
                      {srv.name} {srv.price ? `(₹${srv.price})` : ''} - {srv.duration || '30 mins'}
                    </option>
                  ))}
                </select>
              </div>

              {/* Date & Time */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1">
                    2. Date *
                  </label>
                  <input
                    type="date"
                    min={todayStr}
                    required
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    className="w-full bg-[#121214] border border-white/10 rounded-xl px-3 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300">
                      3. Time Slot *
                    </label>
                    {slotsLoading && (
                      <span className="text-[10px] text-[#D4AF37] flex items-center gap-1">
                        <Loader2 className="w-3 h-3 animate-spin" /> Checking...
                      </span>
                    )}
                  </div>
                  {isDateBlocked ? (
                    <div className="p-2 bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs rounded-xl">
                      {blockReason || 'Closed on this date.'}
                    </div>
                  ) : (
                    <select
                      value={preferredTime}
                      onChange={(e) => setPreferredTime(e.target.value)}
                      disabled={slotsLoading || isDateBlocked}
                      className="w-full bg-[#121214] border border-white/10 rounded-xl px-3 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:border-[#D4AF37]"
                    >
                      {slotsList.length > 0 ? (
                        slotsList.map((slot) => (
                          <option key={slot.time} value={slot.time} disabled={!slot.isAvailable}>
                            {slot.time} {slot.isAvailable ? '• Available' : `• (${slot.reason || 'Booked'})`}
                          </option>
                        ))
                      ) : (
                        <option value="11:00 AM">11:00 AM</option>
                      )}
                    </select>
                  )}
                </div>
              </div>

              {/* Name & Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1">
                    4. Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Your Name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full bg-[#121214] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1">
                    5. Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="10-digit mobile"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-[#121214] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
              </div>

              {/* Message */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1">
                  Special Notes (Optional)
                </label>
                <textarea
                  rows={2}
                  placeholder="Styling requests, notes..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full bg-[#121214] border border-white/10 rounded-xl px-3.5 py-2 text-xs sm:text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#D4AF37] resize-none"
                />
              </div>

              {/* Submit */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting || isDateBlocked}
                  className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B38F24] hover:from-[#E5BE4A] hover:to-[#C29D2E] text-[#121214] font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-[#D4AF37]/20 transition-all cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <div className="w-5 h-5 border-2 border-[#121214] border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Request Appointment</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
