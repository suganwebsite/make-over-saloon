import { Appointment, ServiceItem, SalonAvailabilitySettings, NotificationSettings, AdminStats } from '../types';

const TOKEN_KEY = 'makeover_salon_admin_token';
const USER_KEY = 'makeover_salon_admin_user';

export interface AdminUserSession {
  id: string;
  email: string;
  name: string;
  role: string;
}

export const authStorage = {
  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  },
  setSession(token: string, user: AdminUserSession) {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  },
  getUser(): AdminUserSession | null {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  },
  clearSession() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }
};

function getAuthHeaders(): HeadersInit {
  const token = authStorage.getToken();
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };
}

export const api = {
  // Public & Admin Services
  async getServices(all: boolean = false): Promise<ServiceItem[]> {
    try {
      const res = await fetch(`/api/services${all ? '?all=true' : ''}`, {
        headers: getAuthHeaders()
      });
      if (!res.ok) throw new Error('Failed to fetch services');
      return await res.json();
    } catch (e) {
      console.warn('API fetch services failed, using local fallback', e);
      return [];
    }
  },

  async addService(service: Partial<ServiceItem>): Promise<ServiceItem> {
    const res = await fetch('/api/services', {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(service)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to create service');
    return data.service;
  },

  async updateService(id: string, updates: Partial<ServiceItem>): Promise<ServiceItem> {
    const res = await fetch(`/api/services/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(updates)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to update service');
    return data.service;
  },

  async deleteService(id: string): Promise<boolean> {
    const res = await fetch(`/api/services/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    if (!res.ok) throw new Error('Failed to delete service');
    return true;
  },

  // Availability & Slots
  async getAvailableSlots(date: string): Promise<{
    date: string;
    isDateBlocked: boolean;
    blockReason?: string;
    slots: {
      time: string;
      isAvailable: boolean;
      reason?: string;
      bookedCount: number;
      maxAllowed: number;
    }[];
  }> {
    const res = await fetch(`/api/availability/slots?date=${date}`);
    if (!res.ok) throw new Error('Failed to load available slots');
    return await res.json();
  },

  async getAvailabilitySettings(): Promise<SalonAvailabilitySettings> {
    const res = await fetch('/api/availability/settings', {
      headers: getAuthHeaders()
    });
    if (!res.ok) throw new Error('Failed to fetch availability');
    return await res.json();
  },

  async updateAvailabilitySettings(settings: Partial<SalonAvailabilitySettings>): Promise<SalonAvailabilitySettings> {
    const res = await fetch('/api/availability/settings', {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(settings)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to update availability settings');
    return data.availability;
  },

  // Public Booking
  async bookAppointment(payload: {
    fullName: string;
    phone: string;
    serviceId: string;
    preferredDate: string;
    preferredTime: string;
    message?: string;
  }): Promise<{ message: string; appointment: Appointment }> {
    const res = await fetch('/api/appointments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to submit appointment request');
    return data;
  },

  // Admin Appointments
  async getAppointments(params?: {
    search?: string;
    status?: string;
    date?: string;
    view?: 'today' | 'upcoming' | 'past' | 'all';
  }): Promise<Appointment[]> {
    const query = new URLSearchParams();
    if (params?.search) query.append('search', params.search);
    if (params?.status) query.append('status', params.status);
    if (params?.date) query.append('date', params.date);
    if (params?.view) query.append('view', params.view);

    const res = await fetch(`/api/appointments?${query.toString()}`, {
      headers: getAuthHeaders()
    });
    if (!res.ok) {
      if (res.status === 401) {
        authStorage.clearSession();
        window.location.hash = '#/admin';
      }
      throw new Error('Failed to fetch appointments');
    }
    return await res.json();
  },

  async getAdminStats(): Promise<AdminStats> {
    const res = await fetch('/api/appointments/stats', {
      headers: getAuthHeaders()
    });
    if (!res.ok) throw new Error('Failed to fetch dashboard statistics');
    return await res.json();
  },

  async updateAppointmentStatus(
    id: string,
    status: Appointment['status'],
    adminNotes?: string
  ): Promise<Appointment> {
    const res = await fetch(`/api/appointments/${id}/status`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify({ status, adminNotes })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to update appointment status');
    return data.appointment;
  },

  async deleteAppointment(id: string): Promise<boolean> {
    const res = await fetch(`/api/appointments/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    if (!res.ok) throw new Error('Failed to delete appointment');
    return true;
  },

  // Settings & Notifications
  async getNotificationSettings(): Promise<NotificationSettings> {
    const res = await fetch('/api/settings/notifications', {
      headers: getAuthHeaders()
    });
    if (!res.ok) throw new Error('Failed to fetch notifications settings');
    return await res.json();
  },

  async updateNotificationSettings(settings: Partial<NotificationSettings>): Promise<NotificationSettings> {
    const res = await fetch('/api/settings/notifications', {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(settings)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to update notification settings');
    return data.notifications;
  },

  // Auth
  async login(email: string, password: string): Promise<{ token: string; user: AdminUserSession }> {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Invalid login credentials');
    authStorage.setSession(data.token, data.user);
    return data;
  },

  async getCurrentUser(): Promise<AdminUserSession> {
    const res = await fetch('/api/auth/me', {
      headers: getAuthHeaders()
    });
    if (!res.ok) throw new Error('Not authenticated');
    return await res.json();
  },

  async changePassword(oldPassword: string, newPassword: string): Promise<boolean> {
    const res = await fetch('/api/auth/change-password', {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ oldPassword, newPassword })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to change password');
    return true;
  },

  async forgotPassword(email: string): Promise<{ message: string; resetCode?: string }> {
    const res = await fetch('/api/auth/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to request reset');
    return data;
  },

  async resetPassword(resetCode: string, newPassword: string): Promise<boolean> {
    const res = await fetch('/api/auth/reset-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ resetCode, newPassword })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to reset password');
    return true;
  }
};
