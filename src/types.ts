export type AppointmentStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

export interface ServiceItem {
  id: string;
  name: string;
  category: 'hair' | 'beauty' | 'family';
  description: string;
  popular?: boolean;
  tag?: string;
  duration?: string; // e.g. "30 mins" or duration in minutes
  durationMinutes?: number;
  price?: number; // Optional price in INR
  imageUrl?: string;
  enabled?: boolean;
  idealFor?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ServiceCategory {
  id: 'hair' | 'beauty' | 'family';
  title: string;
  description: string;
  iconName: string;
  services: ServiceItem[];
}

export interface GalleryItem {
  id: string;
  title: string;
  category: 'interior' | 'hairstyles' | 'haircuts' | 'styling' | 'experience' | 'results';
  imageUrl: string;
  caption?: string;
  label?: string;
}

export interface ResultGalleryItem {
  id: string;
  title: string;
  label: string;
  imageUrl: string;
  caption: string;
}

export interface ReviewItem {
  id: string;
  quote: string;
  highlight: string;
  reviewerType: string;
  rating: number;
  source: 'Google Reviews';
  timeContext?: string;
}

export interface Appointment {
  id: string;
  customerName: string;
  phone: string;
  serviceId: string;
  serviceName: string;
  date: string; // YYYY-MM-DD
  time: string; // e.g. "10:00 AM"
  status: AppointmentStatus;
  message?: string;
  price?: number;
  stylist?: string;
  createdAt: string;
  updatedAt: string;
  confirmedAt?: string;
  cancelledAt?: string;
  completedAt?: string;
  adminNotes?: string;
}

export interface AppointmentBookingPayload {
  fullName: string;
  phone: string;
  serviceId: string;
  preferredDate: string;
  preferredTime: string;
  message?: string;
}

export interface SalonAvailabilitySettings {
  openingTime: string; // "09:00"
  closingTime: string; // "22:00"
  slotDurationMinutes: number; // 30
  maxBookingsPerSlot: number; // 1 or 2
  blockedDates: string[]; // ["2026-11-12", "2026-12-25"]
  blockedTimeSlots: {
    date?: string; // specific date or all days if undefined
    startTime: string;
    endTime: string;
    reason: string;
  }[];
  holidays: {
    date: string;
    name: string;
  }[];
  allowSameDayBooking: boolean;
  minAdvanceHours: number;
  updatedAt?: string;
}

export interface NotificationSettings {
  enableBrowserNotification: boolean;
  enableWhatsAppAlerts: boolean;
  ownerWhatsAppNumber: string;
  sendCustomerConfirmationWhatsApp: boolean;
  sendReminderWhatsApp: boolean;
  customConfirmationTemplate?: string;
}

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: 'owner' | 'manager';
  createdAt: string;
}

export interface AdminStats {
  todayBookings: number;
  pendingCount: number;
  confirmedCount: number;
  cancelledCount: number;
  completedCount: number;
  totalBookings: number;
  upcomingCount: number;
}

export interface BusinessDetails {
  name: string;
  category: string;
  buildingAddress: string;
  area: string;
  landmark: string;
  city: string;
  pinCode: string;
  fullAddress: string;
  phone: string;
  phoneRaw: string;
  whatsappNumber: string;
  rating: number;
  totalReviews: number;
  plusCode: string;
  openingHours: string;
  mapsEmbedUrl: string;
  googleReviewsUrl: string;
  googleDirectionsUrl: string;
}
