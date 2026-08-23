import { useState, useId, useEffect, FormEvent } from 'react';
import { Calendar, Clock, User, Phone, MessageSquare, Send, CheckCircle2, MessageCircle, AlertCircle, Sparkles, Loader2, RefreshCw } from 'lucide-react';
import { ALL_SERVICES, BUSINESS_DATA, buildWhatsAppBookingUrl } from '../data/salonData';
import { ServiceItem } from '../types';
import { api } from '../services/api';

interface AppointmentSectionProps {
  preselectedServiceId?: string;
}

interface SlotInfo {
  time: string;
  isAvailable: boolean;
  reason?: string;
  bookedCount: number;
  maxAllowed: number;
}

export function AppointmentSection({ preselectedServiceId }: AppointmentSectionProps) {
  const nameId = useId();
  const phoneId = useId();
  const serviceIdSelect = useId();
  const dateId = useId();
  const timeId = useId();
  const messageId = useId();

  const todayStr = new Date().toISOString().split('T')[0];

  // Form State
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [serviceId, setServiceId] = useState(preselectedServiceId || ALL_SERVICES[0]?.id || '');
  const [preferredDate, setPreferredDate] = useState(todayStr);
  const [preferredTime, setPreferredTime] = useState('11:00 AM');
  const [message, setMessage] = useState('');

  // Dynamic services & slots from Backend
  const [servicesList, setServicesList] = useState<ServiceItem[]>(ALL_SERVICES);
  const [slotsList, setSlotsList] = useState<SlotInfo[]>([]);
  const [isDateBlocked, setIsDateBlocked] = useState(false);
  const [blockReason, setBlockReason] = useState('');
  const [slotsLoading, setSlotsLoading] = useState(false);

  // UI state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [bookingConfirmationMsg, setBookingConfirmationMsg] = useState('');
  const [formError, setFormError] = useState('');

  // Load active services from backend API
  useEffect(() => {
    async function fetchServices() {
      try {
        const liveServices = await api.getServices(false);
        if (liveServices && liveServices.length > 0) {
          setServicesList(liveServices);
          if (!preselectedServiceId && !liveServices.find(s => s.id === serviceId)) {
            setServiceId(liveServices[0].id);
          }
        }
      } catch (err) {
        console.warn('Using local fallback services', err);
      }
    }
    fetchServices();
  }, [preselectedServiceId]);

  // Load available time slots for selected date
  useEffect(() => {
    if (!preferredDate) return;

    let isMounted = true;
    setSlotsLoading(true);

    api.getAvailableSlots(preferredDate)
      .then(res => {
        if (!isMounted) return;
        setIsDateBlocked(res.isDateBlocked);
        setBlockReason(res.blockReason || '');
        setSlotsList(res.slots || []);

        // Pick first available slot if currently selected time is unavailable
        const currentSlot = res.slots.find(s => s.time === preferredTime);
        if (!currentSlot || !currentSlot.isAvailable) {
          const firstAvailable = res.slots.find(s => s.isAvailable);
          if (firstAvailable) {
            setPreferredTime(firstAvailable.time);
          }
        }
      })
      .catch(err => {
        console.warn('Failed to load slots from API, using fallback defaults', err);
        if (!isMounted) return;
        setIsDateBlocked(false);
      })
      .finally(() => {
        if (isMounted) setSlotsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [preferredDate]);

  // Sync if preselectedServiceId changes from prop
  useEffect(() => {
    if (preselectedServiceId) {
      setServiceId(preselectedServiceId);
    }
  }, [preselectedServiceId]);

  // Get selected service details
  const selectedService = servicesList.find((s) => s.id === serviceId) || ALL_SERVICES.find((s) => s.id === serviceId);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!fullName.trim()) {
      setFormError('Please enter your full name.');
      return;
    }
    if (!phone.trim() || phone.replace(/\D/g, '').length < 10) {
      setFormError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (!preferredDate) {
      setFormError('Please select your preferred date.');
      return;
    }
    if (isDateBlocked) {
      setFormError(blockReason || 'The salon is closed on this date. Please pick another date.');
      return;
    }
    if (!preferredTime) {
      setFormError('Please select an available time slot.');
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
      setFormError(err.message || 'Failed to submit appointment. Please try again or call us.');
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

  const resetForm = () => {
    setFullName('');
    setPhone('');
    setPreferredDate(todayStr);
    setMessage('');
    setIsSubmitted(false);
    setFormError('');
  };

  return (
    <section id="appointment" className="py-20 bg-[#121214] text-white relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Info Column */}
          <div className="lg:col-span-5 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D4AF37]/15 text-[#E6CA65] border border-[#D4AF37]/30 text-xs font-bold uppercase tracking-wider">
              <Calendar className="w-3.5 h-3.5" />
              <span>Easy Online Appointment</span>
            </div>

            <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-white tracking-tight leading-tight">
              Book Your Visit in Tilak Nagar
            </h2>

            <p className="text-base text-zinc-300 font-light leading-relaxed">
              Plan your haircut, styling, or grooming session in advance. Select your preferred service and live available time slot. Our salon owner will confirm your appointment shortly.
            </p>

            {/* Quick Process Steps */}
            <div className="space-y-4 pt-2">
              <div className="flex items-start gap-3.5 p-4 rounded-xl bg-white/5 border border-white/10">
                <div className="w-7 h-7 rounded-full bg-[#D4AF37] text-[#121214] font-bold text-xs flex items-center justify-center shrink-0">
                  1
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Select Service & Live Available Slot</h4>
                  <p className="text-xs text-zinc-400 mt-0.5">Real-time slot availability prevents double booking and ensures fast service.</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 p-4 rounded-xl bg-white/5 border border-white/10">
                <div className="w-7 h-7 rounded-full bg-[#D4AF37] text-[#121214] font-bold text-xs flex items-center justify-center shrink-0">
                  2
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Pending Request Sent to Salon</h4>
                  <p className="text-xs text-zinc-400 mt-0.5">Your booking is instantly logged in the salon owner dashboard.</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 p-4 rounded-xl bg-white/5 border border-white/10">
                <div className="w-7 h-7 rounded-full bg-[#D4AF37] text-[#121214] font-bold text-xs flex items-center justify-center shrink-0">
                  3
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Prompt Salon Confirmation</h4>
                  <p className="text-xs text-zinc-400 mt-0.5">The salon team verifies and confirms your appointment via phone/WhatsApp.</p>
                </div>
              </div>
            </div>

            {/* Direct Phone Call Alternative */}
            <div className="p-5 rounded-2xl bg-gradient-to-br from-[#1E1E24] to-[#16161A] border border-[#D4AF37]/30 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <p className="text-xs text-[#D4AF37] uppercase tracking-wider font-bold">Need Immediate Walk-In?</p>
                <p className="text-sm font-semibold text-white mt-0.5">Call our Tilak Nagar desk directly</p>
              </div>
              <a
                href={`tel:${BUSINESS_DATA.phoneRaw}`}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#D4AF37] hover:bg-[#E5BE4A] text-[#121214] font-bold text-xs uppercase tracking-wider transition-colors shadow-md shrink-0 cursor-pointer"
              >
                <Phone className="w-4 h-4" />
                {BUSINESS_DATA.phone}
              </a>
            </div>
          </div>

          {/* Right Form Card */}
          <div className="lg:col-span-7">
            <div className="bg-[#18181C] border border-[#2B2B32] rounded-3xl p-6 sm:p-8 lg:p-10 shadow-2xl relative overflow-hidden">
              {/* Subtle gold top border highlight */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent opacity-80" />

              {isSubmitted ? (
                /* Success Message State */
                <div className="py-8 text-center space-y-6 animate-in fade-in zoom-in duration-300">
                  <div className="w-16 h-16 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center mx-auto shadow-inner">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>

                  <div className="space-y-2">
                    <span className="px-3 py-1 rounded-full bg-amber-500/10 text-amber-300 text-xs font-bold uppercase tracking-wider border border-amber-500/20">
                      Request Status: Pending Confirmation
                    </span>
                    <h3 className="font-serif text-2xl sm:text-3xl font-bold text-white">
                      Appointment Request Received
                    </h3>
                    <p className="text-sm text-zinc-300 max-w-md mx-auto leading-relaxed pt-1">
                      {bookingConfirmationMsg || 'Your appointment request has been received. The salon will confirm your appointment shortly.'}
                    </p>
                  </div>

                  {/* Summary Card */}
                  <div className="bg-[#121214] border border-white/10 rounded-2xl p-5 text-left text-xs sm:text-sm space-y-2.5 max-w-md mx-auto">
                    <div className="flex justify-between border-b border-white/5 pb-2">
                      <span className="text-zinc-400">Customer:</span>
                      <span className="font-bold text-white">{fullName}</span>
                    </div>
                    <div className="flex justify-between border-b border-white/5 pb-2">
                      <span className="text-zinc-400">Service:</span>
                      <span className="font-semibold text-white text-right">{selectedService?.name}</span>
                    </div>
                    <div className="flex justify-between border-b border-white/5 pb-2">
                      <span className="text-zinc-400">Date & Time:</span>
                      <span className="font-bold text-[#D4AF37]">{preferredDate} at {preferredTime}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-400">Phone:</span>
                      <span className="font-mono text-zinc-200">{phone}</span>
                    </div>
                  </div>

                  {/* WhatsApp Follow-up & Reset */}
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                    <button
                      onClick={handleWhatsAppBookingDirect}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white font-bold text-xs uppercase tracking-wider transition-colors shadow-md cursor-pointer"
                    >
                      <MessageCircle className="w-4 h-4" />
                      Send Copy to Salon WhatsApp
                    </button>

                    <button
                      onClick={resetForm}
                      className="w-full sm:w-auto px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-zinc-200 font-semibold text-xs transition-colors cursor-pointer"
                    >
                      Book Another Appointment
                    </button>
                  </div>
                </div>
              ) : (
                /* Main Booking Form */
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="border-b border-white/10 pb-4">
                    <h3 className="font-serif text-xl sm:text-2xl font-bold text-white">
                      Request Appointment
                    </h3>
                    <p className="text-xs sm:text-sm text-zinc-400 mt-1">
                      Fill out your details below. Real-time availability is updated automatically.
                    </p>
                  </div>

                  {formError && (
                    <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{formError}</span>
                    </div>
                  )}

                  {/* 1. Service Selection */}
                  <div>
                    <label
                      htmlFor={serviceIdSelect}
                      className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5"
                    >
                      1. Select Service *
                    </label>
                    <div className="relative">
                      <select
                        id={serviceIdSelect}
                        value={serviceId}
                        onChange={(e) => setServiceId(e.target.value)}
                        className="w-full bg-[#121214] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#D4AF37] transition-colors appearance-none cursor-pointer"
                      >
                        {servicesList.map((srv) => (
                          <option key={srv.id} value={srv.id} className="bg-[#121214] text-white">
                            {srv.name} {srv.price ? `(₹${srv.price})` : ''} - {srv.duration || `${srv.durationMinutes || 30} mins`}
                          </option>
                        ))}
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-[#D4AF37]">
                        ▼
                      </div>
                    </div>
                    {selectedService && (
                      <p className="text-[11px] text-zinc-400 mt-1.5 flex items-center gap-1.5">
                        <Sparkles className="w-3 h-3 text-[#D4AF37]" />
                        <span>{selectedService.description}</span>
                      </p>
                    )}
                  </div>

                  {/* 2. Date & Time Selection */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Date */}
                    <div>
                      <label
                        htmlFor={dateId}
                        className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5"
                      >
                        2. Preferred Date *
                      </label>
                      <div className="relative">
                        <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                        <input
                          id={dateId}
                          type="date"
                          min={todayStr}
                          required
                          value={preferredDate}
                          onChange={(e) => setPreferredDate(e.target.value)}
                          className="w-full bg-[#121214] border border-white/10 rounded-xl pl-10 pr-4 py-3 text-sm text-white focus:outline-none focus:border-[#D4AF37] transition-colors"
                        />
                      </div>
                    </div>

                    {/* Time Slot Picker */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label
                          htmlFor={timeId}
                          className="block text-xs font-semibold uppercase tracking-wider text-zinc-300"
                        >
                          3. Preferred Time Slot *
                        </label>
                        {slotsLoading && (
                          <span className="text-[10px] text-[#D4AF37] flex items-center gap-1">
                            <Loader2 className="w-3 h-3 animate-spin" /> Checking slots...
                          </span>
                        )}
                      </div>

                      {isDateBlocked ? (
                        <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs rounded-xl">
                          {blockReason || 'Salon is closed on this date. Please pick another date.'}
                        </div>
                      ) : (
                        <div className="relative">
                          <select
                            id={timeId}
                            value={preferredTime}
                            onChange={(e) => setPreferredTime(e.target.value)}
                            disabled={slotsLoading || isDateBlocked}
                            className="w-full bg-[#121214] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#D4AF37] transition-colors appearance-none cursor-pointer disabled:opacity-50"
                          >
                            {slotsList.length > 0 ? (
                              slotsList.map((slot) => (
                                <option
                                  key={slot.time}
                                  value={slot.time}
                                  disabled={!slot.isAvailable}
                                  className="bg-[#121214] text-white"
                                >
                                  {slot.time} {slot.isAvailable ? '• Available' : `• (${slot.reason || 'Booked'})`}
                                </option>
                              ))
                            ) : (
                              <option value="11:00 AM" className="bg-[#121214] text-white">
                                11:00 AM (Standard)
                              </option>
                            )}
                          </select>
                          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-[#D4AF37]">
                            ▼
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* 3. Name & Phone */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor={nameId}
                        className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5"
                      >
                        4. Your Full Name *
                      </label>
                      <div className="relative">
                        <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                        <input
                          id={nameId}
                          type="text"
                          required
                          placeholder="e.g. Ramesh Sharma"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          className="w-full bg-[#121214] border border-white/10 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#D4AF37] transition-colors"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor={phoneId}
                        className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5"
                      >
                        5. Phone Number *
                      </label>
                      <div className="relative">
                        <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                        <input
                          id={phoneId}
                          type="tel"
                          required
                          placeholder="10-digit mobile number"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          className="w-full bg-[#121214] border border-white/10 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#D4AF37] transition-colors"
                        />
                      </div>
                    </div>
                  </div>

                  {/* 4. Special Requests / Notes */}
                  <div>
                    <label
                      htmlFor={messageId}
                      className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5"
                    >
                      Special Requests / Notes (Optional)
                    </label>
                    <div className="relative">
                      <MessageSquare className="absolute left-3.5 top-3 w-4 h-4 text-zinc-400" />
                      <textarea
                        id={messageId}
                        rows={2}
                        placeholder="Any hair type preferences, styling requests, or questions..."
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        className="w-full bg-[#121214] border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#D4AF37] transition-colors resize-none"
                      />
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="pt-2 space-y-3">
                    <button
                      type="submit"
                      disabled={isSubmitting || isDateBlocked}
                      id="submit-appointment-btn"
                      className="w-full py-4 px-6 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B38F24] hover:from-[#E5BE4A] hover:to-[#C29D2E] text-[#121214] font-bold text-sm uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-[#D4AF37]/20 transition-all cursor-pointer disabled:opacity-50"
                    >
                      {isSubmitting ? (
                        <div className="w-5 h-5 border-2 border-[#121214] border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <>
                          <Send className="w-4 h-4" />
                          <span>Submit Appointment Request</span>
                        </>
                      )}
                    </button>

                    <div className="flex items-center justify-between gap-4 pt-1">
                      <span className="text-[11px] text-zinc-400">Prefer direct chat?</span>
                      <button
                        type="button"
                        onClick={handleWhatsAppBookingDirect}
                        className="text-xs text-[#25D366] hover:underline font-semibold flex items-center gap-1 cursor-pointer"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        Book via WhatsApp Directly
                      </button>
                    </div>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
