import { useState, useEffect, FormEvent } from 'react';
import { Clock, Calendar, ShieldCheck, Plus, Trash2, CheckCircle2, Lock, MessageSquare, AlertCircle, Save, IndianRupee } from 'lucide-react';
import { SalonAvailabilitySettings, NotificationSettings } from '../../types';
import { api } from '../../services/api';

export function AvailabilityTab() {
  const [availability, setAvailability] = useState<SalonAvailabilitySettings | null>(null);
  const [notifications, setNotifications] = useState<NotificationSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [savingAvail, setSavingAvail] = useState(false);
  const [savingNotif, setSavingNotif] = useState(false);
  const [availSuccess, setAvailSuccess] = useState('');
  const [notifSuccess, setNotifSuccess] = useState('');

  // Blocked Date input
  const [newBlockedDate, setNewBlockedDate] = useState('');

  // Blocked Time Interval input
  const [newBlockStartTime, setNewBlockStartTime] = useState('14:00');
  const [newBlockEndTime, setNewBlockEndTime] = useState('15:00');
  const [newBlockReason, setNewBlockReason] = useState('Staff Lunch / Sanitization Break');

  // Change password state
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passError, setPassError] = useState('');
  const [passSuccess, setPassSuccess] = useState('');
  const [savingPass, setSavingPass] = useState(false);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const [availData, notifData] = await Promise.all([
          api.getAvailabilitySettings(),
          api.getNotificationSettings()
        ]);
        setAvailability(availData);
        setNotifications(notifData);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const handleSaveAvailability = async (e: FormEvent) => {
    e.preventDefault();
    if (!availability) return;
    setSavingAvail(true);
    setAvailSuccess('');

    try {
      const updated = await api.updateAvailabilitySettings(availability);
      setAvailability(updated);
      setAvailSuccess('Availability and operating settings saved successfully!');
      setTimeout(() => setAvailSuccess(''), 4000);
    } catch (err: any) {
      alert(err.message || 'Failed to save availability settings');
    } finally {
      setSavingAvail(false);
    }
  };

  const handleAddBlockedDate = () => {
    if (!newBlockedDate || !availability) return;
    if (availability.blockedDates.includes(newBlockedDate)) {
      alert('This date is already in the blocked list.');
      return;
    }
    const updated = {
      ...availability,
      blockedDates: [...availability.blockedDates, newBlockedDate].sort()
    };
    setAvailability(updated);
    setNewBlockedDate('');
  };

  const handleRemoveBlockedDate = (dateToRemove: string) => {
    if (!availability) return;
    const updated = {
      ...availability,
      blockedDates: availability.blockedDates.filter(d => d !== dateToRemove)
    };
    setAvailability(updated);
  };

  const handleAddBlockedTime = () => {
    if (!availability || !newBlockStartTime || !newBlockEndTime) return;
    const newSlot = {
      startTime: newBlockStartTime,
      endTime: newBlockEndTime,
      reason: newBlockReason.trim() || 'Blocked Interval'
    };
    const updated = {
      ...availability,
      blockedTimeSlots: [...(availability.blockedTimeSlots || []), newSlot]
    };
    setAvailability(updated);
  };

  const handleRemoveBlockedTime = (index: number) => {
    if (!availability) return;
    const updated = {
      ...availability,
      blockedTimeSlots: availability.blockedTimeSlots.filter((_, i) => i !== index)
    };
    setAvailability(updated);
  };

  const handleSaveNotifications = async (e: FormEvent) => {
    e.preventDefault();
    if (!notifications) return;
    setSavingNotif(true);
    setNotifSuccess('');

    try {
      const updated = await api.updateNotificationSettings(notifications);
      setNotifications(updated);
      setNotifSuccess('WhatsApp and notification preferences saved!');
      setTimeout(() => setNotifSuccess(''), 4000);
    } catch (err: any) {
      alert(err.message || 'Failed to save notifications');
    } finally {
      setSavingNotif(false);
    }
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    setPassError('');
    setPassSuccess('');

    if (newPassword !== confirmPassword) {
      setPassError('New passwords do not match');
      return;
    }

    if (newPassword.length < 6) {
      setPassError('Password must be at least 6 characters');
      return;
    }

    setSavingPass(true);
    try {
      await api.changePassword(oldPassword, newPassword);
      setPassSuccess('Owner password updated successfully!');
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => setPassSuccess(''), 4000);
    } catch (err: any) {
      setPassError(err.message || 'Failed to update password');
    } finally {
      setSavingPass(false);
    }
  };

  if (loading || !availability || !notifications) {
    return (
      <div className="text-center py-12 text-zinc-500 text-xs">
        Loading salon settings...
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-3xl pb-10">
      {/* 1. Operating Hours & Capacity */}
      <div className="bg-[#18181C] border border-white/10 rounded-2xl p-5 sm:p-6 shadow-md">
        <div className="flex items-center gap-2.5 mb-1 text-[#D4AF37]">
          <Clock className="w-5 h-5" />
          <h3 className="font-serif text-lg sm:text-xl font-bold text-white">
            Operating Hours & Slot Rules
          </h3>
        </div>
        <p className="text-xs text-zinc-400 mb-5">
          Configure daily salon timings, slot duration, and booking capacity to avoid double booking.
        </p>

        {availSuccess && (
          <div className="mb-4 p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{availSuccess}</span>
          </div>
        )}

        <form onSubmit={handleSaveAvailability} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-zinc-300 mb-1.5 uppercase tracking-wider text-[11px]">
                Salon Opening Time
              </label>
              <input
                type="time"
                value={availability.openingTime}
                onChange={(e) => setAvailability({ ...availability, openingTime: e.target.value })}
                className="w-full bg-[#121214] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
              />
            </div>

            <div>
              <label className="block font-semibold text-zinc-300 mb-1.5 uppercase tracking-wider text-[11px]">
                Salon Closing Time
              </label>
              <input
                type="time"
                value={availability.closingTime}
                onChange={(e) => setAvailability({ ...availability, closingTime: e.target.value })}
                className="w-full bg-[#121214] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-zinc-300 mb-1.5 uppercase tracking-wider text-[11px]">
                Default Appointment Duration
              </label>
              <select
                value={availability.slotDurationMinutes}
                onChange={(e) => setAvailability({ ...availability, slotDurationMinutes: Number(e.target.value) })}
                className="w-full bg-[#121214] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
              >
                <option value={15}>15 Minutes per Slot</option>
                <option value={20}>20 Minutes per Slot</option>
                <option value={30}>30 Minutes per Slot (Standard)</option>
                <option value={45}>45 Minutes per Slot</option>
                <option value={60}>60 Minutes per Slot</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-zinc-300 mb-1.5 uppercase tracking-wider text-[11px]">
                Max Bookings Allowed per Time Slot
              </label>
              <select
                value={availability.maxBookingsPerSlot}
                onChange={(e) => setAvailability({ ...availability, maxBookingsPerSlot: Number(e.target.value) })}
                className="w-full bg-[#121214] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
              >
                <option value={1}>1 Booking (Strict single-client, no double booking)</option>
                <option value={2}>2 Bookings (2 stylists working simultaneously)</option>
                <option value={3}>3 Bookings (3 stylists working simultaneously)</option>
                <option value={4}>4 Bookings (Full family salon team)</option>
              </select>
              <p className="text-[10px] text-zinc-500 mt-1">
                Once a slot reaches this limit, it automatically becomes unavailable for customer booking.
              </p>
            </div>
          </div>

          {/* 2. Block Specific Dates */}
          <div className="pt-4 border-t border-white/10 space-y-3">
            <h4 className="font-bold text-zinc-200 uppercase tracking-wider text-xs">
              Block Specific Dates / Closed Days
            </h4>
            <div className="flex gap-2">
              <input
                type="date"
                value={newBlockedDate}
                onChange={(e) => setNewBlockedDate(e.target.value)}
                className="flex-1 bg-[#121214] border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
              />
              <button
                type="button"
                onClick={handleAddBlockedDate}
                className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Block Date
              </button>
            </div>

            {availability.blockedDates.length > 0 ? (
              <div className="flex flex-wrap gap-2 pt-1">
                {availability.blockedDates.map(date => (
                  <span
                    key={date}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/15 border border-rose-500/25 text-rose-300 text-xs font-semibold"
                  >
                    <span>{date} (Closed)</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveBlockedDate(date)}
                      className="hover:text-white"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-[11px] text-zinc-500 italic">No specific dates currently blocked.</p>
            )}
          </div>

          {/* 3. Block Specific Time Breaks */}
          <div className="pt-4 border-t border-white/10 space-y-3">
            <h4 className="font-bold text-zinc-200 uppercase tracking-wider text-xs">
              Block Daily Recurring Breaks (e.g. Lunch / Sanitization)
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                type="time"
                value={newBlockStartTime}
                onChange={(e) => setNewBlockStartTime(e.target.value)}
                className="bg-[#121214] border border-white/10 rounded-xl px-3 py-2 text-sm text-white focus:outline-none"
              />
              <input
                type="time"
                value={newBlockEndTime}
                onChange={(e) => setNewBlockEndTime(e.target.value)}
                className="bg-[#121214] border border-white/10 rounded-xl px-3 py-2 text-sm text-white focus:outline-none"
              />
              <input
                type="text"
                placeholder="Reason"
                value={newBlockReason}
                onChange={(e) => setNewBlockReason(e.target.value)}
                className="bg-[#121214] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
              />
            </div>
            <button
              type="button"
              onClick={handleAddBlockedTime}
              className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add Blocked Interval
            </button>

            {availability.blockedTimeSlots?.length > 0 && (
              <div className="space-y-1.5 pt-1">
                {availability.blockedTimeSlots.map((slot, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-white/5 border border-white/5 text-xs text-zinc-300"
                  >
                    <span>
                      <strong>{slot.startTime} - {slot.endTime}</strong>: {slot.reason}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveBlockedTime(i)}
                      className="text-rose-400 hover:text-rose-300 p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-white/10 flex justify-end">
            <button
              type="submit"
              disabled={savingAvail}
              className="py-2.5 px-5 rounded-xl bg-[#D4AF37] hover:bg-[#E5BE4A] text-[#121214] font-bold text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-md"
            >
              <Save className="w-4 h-4" />
              {savingAvail ? 'Saving...' : 'Save Availability Settings'}
            </button>
          </div>
        </form>
      </div>

      {/* 2. WhatsApp & Notification Settings */}
      <div className="bg-[#18181C] border border-white/10 rounded-2xl p-5 sm:p-6 shadow-md">
        <div className="flex items-center gap-2.5 mb-1 text-[#25D366]">
          <MessageSquare className="w-5 h-5" />
          <h3 className="font-serif text-lg sm:text-xl font-bold text-white">
            WhatsApp & Notification Alerts
          </h3>
        </div>
        <p className="text-xs text-zinc-400 mb-5">
          Configure notifications for incoming customer bookings and direct WhatsApp messaging templates.
        </p>

        {notifSuccess && (
          <div className="mb-4 p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{notifSuccess}</span>
          </div>
        )}

        <form onSubmit={handleSaveNotifications} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-zinc-300 mb-1 uppercase tracking-wider text-[11px]">
              Salon Owner WhatsApp Phone Number
            </label>
            <input
              type="text"
              value={notifications.ownerWhatsAppNumber}
              onChange={(e) => setNotifications({ ...notifications, ownerWhatsAppNumber: e.target.value })}
              placeholder="919619853494"
              className="w-full bg-[#121214] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
            />
            <span className="text-[10px] text-zinc-500 mt-1 block">
              Number where customer bookings can be routed via WhatsApp with country code (e.g. 919619853494)
            </span>
          </div>

          <div className="space-y-2.5 pt-2 border-t border-white/5">
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={notifications.enableWhatsAppAlerts}
                onChange={(e) => setNotifications({ ...notifications, enableWhatsAppAlerts: e.target.checked })}
                className="rounded text-[#D4AF37]"
              />
              <span className="text-zinc-300 font-semibold">Enable 1-tap WhatsApp button on customer booking confirmation</span>
            </label>

            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={notifications.enableBrowserNotification}
                onChange={(e) => setNotifications({ ...notifications, enableBrowserNotification: e.target.checked })}
                className="rounded text-[#D4AF37]"
              />
              <span className="text-zinc-300 font-semibold">Show live badge indicator for new pending appointments</span>
            </label>
          </div>

          <div className="pt-4 border-t border-white/10 flex justify-end">
            <button
              type="submit"
              disabled={savingNotif}
              className="py-2.5 px-5 rounded-xl bg-[#D4AF37] hover:bg-[#E5BE4A] text-[#121214] font-bold text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-md"
            >
              <Save className="w-4 h-4" />
              {savingNotif ? 'Saving...' : 'Save Notification Preferences'}
            </button>
          </div>
        </form>
      </div>

      {/* 3. Change Owner Password */}
      <div className="bg-[#18181C] border border-white/10 rounded-2xl p-5 sm:p-6 shadow-md">
        <div className="flex items-center gap-2.5 mb-1 text-[#D4AF37]">
          <Lock className="w-5 h-5" />
          <h3 className="font-serif text-lg sm:text-xl font-bold text-white">
            Change Owner Password
          </h3>
        </div>
        <p className="text-xs text-zinc-400 mb-5">
          Update your secure login password for Make Over Family Salon owner access.
        </p>

        {passError && (
          <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{passError}</span>
          </div>
        )}

        {passSuccess && (
          <div className="mb-4 p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{passSuccess}</span>
          </div>
        )}

        <form onSubmit={handleChangePassword} className="space-y-3 text-xs">
          <div>
            <label className="block font-semibold text-zinc-300 mb-1">
              Current Password
            </label>
            <input
              type="password"
              required
              value={oldPassword}
              onChange={(e) => setOldPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-[#121214] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-zinc-300 mb-1">
                New Password (Min 6 characters)
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-[#121214] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
              />
            </div>
            <div>
              <label className="block font-semibold text-zinc-300 mb-1">
                Confirm New Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-[#121214] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={savingPass}
              className="py-2.5 px-5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs uppercase tracking-wider cursor-pointer"
            >
              {savingPass ? 'Updating...' : 'Update Password'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
