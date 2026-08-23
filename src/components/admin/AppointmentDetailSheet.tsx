import { useState } from 'react';
import { X, Phone, MessageCircle, CheckCircle, XCircle, CheckSquare, Trash2, Calendar, Clock, Sparkles, MessageSquare, AlertTriangle, ShieldAlert } from 'lucide-react';
import { Appointment, AppointmentStatus } from '../../types';

interface AppointmentDetailSheetProps {
  appointment: Appointment | null;
  onClose: () => void;
  onStatusChange: (id: string, newStatus: AppointmentStatus, notes?: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export function AppointmentDetailSheet({
  appointment,
  onClose,
  onStatusChange,
  onDelete
}: AppointmentDetailSheetProps) {
  const [adminNotes, setAdminNotes] = useState(appointment?.adminNotes || '');
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  if (!appointment) return null;

  // Clean phone number for tel: and whatsapp:
  const rawPhone = appointment.phone.replace(/\D/g, '');
  const internationalPhone = rawPhone.length === 10 ? `91${rawPhone}` : rawPhone;

  // Generate WhatsApp message based on status
  const getWhatsAppMessage = () => {
    let text = `Hello ${appointment.customerName}, regarding your appointment for *${appointment.serviceName}* at *Make Over Family Salon* on ${appointment.date} at ${appointment.time}: `;
    if (appointment.status === 'pending') {
      text += `We have received your booking request! Would you like us to confirm this slot?`;
    } else if (appointment.status === 'confirmed') {
      text += `Your appointment is confirmed! We look forward to welcoming you at our Tilak Nagar salon.`;
    } else {
      text += `Please feel free to reach out to us if you need any assistance or rescheduling.`;
    }
    return encodeURIComponent(text);
  };

  const handleUpdateStatus = async (status: AppointmentStatus) => {
    setIsUpdating(true);
    try {
      await onStatusChange(appointment.id, status, adminNotes);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await onDelete(appointment.id);
      onClose();
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-[#18181C] border border-white/10 text-white w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl shadow-2xl max-h-[92vh] flex flex-col overflow-hidden animate-in slide-in-from-bottom duration-300">
        {/* Handle bar on mobile */}
        <div className="w-12 h-1.5 bg-white/20 rounded-full mx-auto mt-3 mb-1 sm:hidden" />

        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span
              className={`w-3 h-3 rounded-full ${
                appointment.status === 'confirmed'
                  ? 'bg-emerald-400'
                  : appointment.status === 'pending'
                  ? 'bg-amber-400 animate-pulse'
                  : appointment.status === 'completed'
                  ? 'bg-sky-400'
                  : 'bg-rose-400'
              }`}
            />
            <h3 className="font-serif text-lg sm:text-xl font-bold text-white">
              Appointment Details
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5 flex-1 text-sm">
          {/* Customer & Service Info Card */}
          <div className="bg-[#121214] border border-white/5 rounded-2xl p-4 space-y-3">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">
                  Customer
                </span>
                <h4 className="text-base sm:text-lg font-bold text-white">
                  {appointment.customerName}
                </h4>
                <p className="text-xs text-zinc-400 font-mono mt-0.5">
                  +91 {rawPhone}
                </p>
              </div>

              {/* Status Badge */}
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                  appointment.status === 'confirmed'
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                    : appointment.status === 'pending'
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                    : appointment.status === 'completed'
                    ? 'bg-sky-500/20 text-sky-400 border border-sky-500/30'
                    : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                }`}
              >
                {appointment.status}
              </span>
            </div>

            {/* Service & Price */}
            <div className="pt-2 border-t border-white/5 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider block">
                  Service
                </span>
                <span className="font-semibold text-white">
                  {appointment.serviceName}
                </span>
              </div>
              {appointment.price && (
                <div className="text-right">
                  <span className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider block">
                    Price
                  </span>
                  <span className="font-bold text-[#D4AF37]">
                    ₹{appointment.price}
                  </span>
                </div>
              )}
            </div>

            {/* Date & Time */}
            <div className="pt-2 border-t border-white/5 grid grid-cols-2 gap-2 text-xs">
              <div className="flex items-center gap-2 text-zinc-300">
                <Calendar className="w-4 h-4 text-[#D4AF37] shrink-0" />
                <span>{appointment.date}</span>
              </div>
              <div className="flex items-center gap-2 text-zinc-300">
                <Clock className="w-4 h-4 text-[#D4AF37] shrink-0" />
                <span className="font-semibold">{appointment.time}</span>
              </div>
            </div>

            {/* Customer Message */}
            {appointment.message && (
              <div className="pt-2 border-t border-white/5">
                <span className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider flex items-center gap-1">
                  <MessageSquare className="w-3 h-3" />
                  Customer Note
                </span>
                <p className="text-xs text-zinc-300 mt-1 bg-white/5 p-2.5 rounded-xl italic">
                  "{appointment.message}"
                </p>
              </div>
            )}

            <div className="pt-1 text-[10px] text-zinc-500">
              Ref ID: <span className="font-mono">{appointment.id}</span> • Received: {new Date(appointment.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>
          </div>

          {/* Direct Communication Buttons */}
          <div className="grid grid-cols-2 gap-3">
            <a
              href={`tel:${appointment.phone}`}
              id="call-customer-btn"
              className="py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-500 hover:to-emerald-600 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-md cursor-pointer"
            >
              <Phone className="w-4 h-4" />
              Call Customer
            </a>

            <a
              href={`https://wa.me/${internationalPhone}?text=${getWhatsAppMessage()}`}
              target="_blank"
              rel="noopener noreferrer"
              id="whatsapp-customer-btn"
              className="py-3 px-4 rounded-xl bg-gradient-to-r from-[#25D366] to-[#128C7E] hover:from-[#2fe774] hover:to-[#17a594] text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-md cursor-pointer"
            >
              <MessageCircle className="w-4 h-4" />
              WhatsApp
            </a>
          </div>

          {/* Quick Status Action Controls */}
          <div className="space-y-2">
            <label className="block text-[11px] font-bold text-zinc-400 uppercase tracking-wider">
              Change Appointment Status (1-Tap):
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => handleUpdateStatus('confirmed')}
                disabled={isUpdating || appointment.status === 'confirmed'}
                id="btn-mark-confirmed"
                className={`py-2.5 px-3 rounded-xl text-xs font-bold flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                  appointment.status === 'confirmed'
                    ? 'bg-emerald-500 text-[#121214] ring-2 ring-emerald-400'
                    : 'bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30'
                }`}
              >
                <CheckCircle className="w-4 h-4" />
                Confirm
              </button>

              <button
                onClick={() => handleUpdateStatus('completed')}
                disabled={isUpdating || appointment.status === 'completed'}
                id="btn-mark-completed"
                className={`py-2.5 px-3 rounded-xl text-xs font-bold flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                  appointment.status === 'completed'
                    ? 'bg-sky-500 text-[#121214] ring-2 ring-sky-400'
                    : 'bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 border border-sky-500/30'
                }`}
              >
                <CheckSquare className="w-4 h-4" />
                Completed
              </button>

              <button
                onClick={() => handleUpdateStatus('cancelled')}
                disabled={isUpdating || appointment.status === 'cancelled'}
                id="btn-mark-cancelled"
                className={`py-2.5 px-3 rounded-xl text-xs font-bold flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                  appointment.status === 'cancelled'
                    ? 'bg-rose-500 text-white ring-2 ring-rose-400'
                    : 'bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30'
                }`}
              >
                <XCircle className="w-4 h-4" />
                Cancel
              </button>
            </div>
          </div>

          {/* Admin Notes Section */}
          <div className="space-y-1.5">
            <label className="block text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
              Internal Salon Notes (Optional)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                placeholder="e.g. Preferred stylist Amit, requested tea..."
                className="flex-1 bg-[#121214] border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#D4AF37]"
              />
              <button
                type="button"
                onClick={() => handleUpdateStatus(appointment.status)}
                disabled={isUpdating}
                className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-zinc-200 cursor-pointer"
              >
                Save
              </button>
            </div>
          </div>

          {/* Delete Danger Zone */}
          <div className="pt-2 border-t border-white/10">
            {!showDeleteConfirm ? (
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(true)}
                className="text-xs text-rose-400 hover:text-rose-300 flex items-center gap-1.5 py-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete this appointment record
              </button>
            ) : (
              <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl space-y-2 text-xs">
                <div className="flex items-center gap-2 text-rose-300 font-bold">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  Are you sure you want to permanently delete?
                </div>
                <div className="flex items-center gap-2 justify-end">
                  <button
                    onClick={() => setShowDeleteConfirm(false)}
                    className="px-3 py-1.5 rounded-lg bg-white/10 text-zinc-300"
                  >
                    Keep
                  </button>
                  <button
                    onClick={handleDelete}
                    disabled={isDeleting}
                    className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold"
                  >
                    {isDeleting ? 'Deleting...' : 'Yes, Delete'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-3 sm:p-4 bg-[#121214] border-t border-white/10 flex justify-end">
          <button
            onClick={onClose}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
