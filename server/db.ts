import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import pg from 'pg';
import { Appointment, ServiceItem, SalonAvailabilitySettings, NotificationSettings } from '../src/types';

export interface AdminUserRecord {
  id: string;
  email: string;
  passwordHash: string;
  name: string;
  role: 'owner' | 'manager';
  resetToken?: string;
  resetTokenExpiry?: number;
  createdAt: string;
  updatedAt: string;
}

export interface SalonDatabase {
  users: AdminUserRecord[];
  appointments: Appointment[];
  services: ServiceItem[];
  availability: SalonAvailabilitySettings;
  notifications: NotificationSettings;
}

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'database.json');

// Default catalog of services
const DEFAULT_SERVICES: ServiceItem[] = [
  {
    id: 'haircut-men',
    name: 'Men’s Classic & Trendy Haircut',
    category: 'hair',
    description: 'Precision cut, fade, scissor work, styling consultation and warm rinse finish.',
    popular: true,
    tag: 'Popular',
    duration: '30 mins',
    durationMinutes: 30,
    price: 250,
    imageUrl: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=600&q=80',
    enabled: true,
    idealFor: 'Men & Young Adults'
  },
  {
    id: 'haircut-women',
    name: 'Women’s Haircut & Styling',
    category: 'hair',
    description: 'Layered cut, blunt cut, feathering, or bob with blow-dry and serum finish.',
    popular: true,
    tag: 'Trending',
    duration: '45 mins',
    durationMinutes: 45,
    price: 450,
    imageUrl: 'https://images.unsplash.com/photo-1562322140-8baeececf3df?auto=format&fit=crop&w=600&q=80',
    enabled: true,
    idealFor: 'Women & Teens'
  },
  {
    id: 'beard-grooming',
    name: 'Beard Trimming, Shaping & Shave',
    category: 'hair',
    description: 'Crisp beard alignment, hot towel treatment, straight razor edging, and nourishing beard oil.',
    popular: true,
    duration: '25 mins',
    durationMinutes: 25,
    price: 150,
    imageUrl: 'https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&w=600&q=80',
    enabled: true,
    idealFor: 'Men Grooming'
  },
  {
    id: 'hair-spa',
    name: 'Hair Spa & Scalp Therapy',
    category: 'hair',
    description: 'Deep conditioning scalp massage, steam treatment, anti-dandruff / moisture booster.',
    duration: '50 mins',
    durationMinutes: 50,
    price: 800,
    imageUrl: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=600&q=80',
    enabled: true,
    idealFor: 'Dry, frizzy or damaged hair'
  },
  {
    id: 'hair-coloring',
    name: 'Hair Coloring, Streaks & Highlights',
    category: 'hair',
    description: 'Root touch-ups, global coloring, ammonia-free options, and customized fashion streaks.',
    duration: '60 mins',
    durationMinutes: 60,
    price: 1200,
    imageUrl: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=600&q=80',
    enabled: true,
    idealFor: 'Grey coverage & trendy styling'
  },
  {
    id: 'hair-straightening',
    name: 'Keratin & Hair Smoothening',
    category: 'hair',
    description: 'Long-lasting frizz reduction, silky shine, and intense hair reconstruction.',
    duration: '90 mins',
    durationMinutes: 90,
    price: 2500,
    imageUrl: 'https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?auto=format&fit=crop&w=600&q=80',
    enabled: true,
    idealFor: 'Unmanageable or curly hair'
  },
  {
    id: 'facial-cleanse',
    name: 'Fruit / Gold / Diamond Facial',
    category: 'beauty',
    description: 'Exfoliation, dead skin removal, face massage, herbal pack for radiant glow.',
    popular: true,
    tag: 'Popular',
    duration: '45 mins',
    durationMinutes: 45,
    price: 750,
    imageUrl: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=600&q=80',
    enabled: true,
    idealFor: 'Glow for events and party'
  },
  {
    id: 'de-tan',
    name: 'Face De-Tan & Cleanup',
    category: 'beauty',
    description: 'Instantly removes sun tan, unclogs pores, and revitalizes tired skin.',
    duration: '30 mins',
    durationMinutes: 30,
    price: 400,
    imageUrl: 'https://images.unsplash.com/photo-1512290900672-1f486d38e217?auto=format&fit=crop&w=600&q=80',
    enabled: true,
    idealFor: 'Sun damage repair & refreshed skin'
  },
  {
    id: 'head-massage',
    name: 'Ayurvedic & Herbal Head Massage',
    category: 'beauty',
    description: 'Warm oil champi with pressure points to relieve stress and stimulate hair growth.',
    duration: '30 mins',
    durationMinutes: 30,
    price: 300,
    imageUrl: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=600&q=80',
    enabled: true,
    idealFor: 'Relaxation and stress relief'
  },
  {
    id: 'kids-haircut',
    name: 'Kids Gentle Haircut (Boys & Girls)',
    category: 'family',
    description: 'Patient, kid-friendly stylists, cartoon distractions, and gentle styling.',
    popular: true,
    tag: 'Family Special',
    duration: '25 mins',
    durationMinutes: 25,
    price: 200,
    imageUrl: 'https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?auto=format&fit=crop&w=600&q=80',
    enabled: true,
    idealFor: 'Toddlers to 14 years'
  },
  {
    id: 'family-combo',
    name: 'Family Grooming Combo (Haircut + Beard + Wash)',
    category: 'family',
    description: 'Special bundled package for family members visiting together.',
    duration: '60 mins',
    durationMinutes: 60,
    price: 650,
    imageUrl: 'https://images.unsplash.com/photo-1516975080664-ed2fc6a32937?auto=format&fit=crop&w=600&q=80',
    enabled: true,
    idealFor: 'Father & Son or Couples'
  }
];

const DEFAULT_AVAILABILITY: SalonAvailabilitySettings = {
  openingTime: '09:00',
  closingTime: '22:00',
  slotDurationMinutes: 30,
  maxBookingsPerSlot: 1,
  blockedDates: [],
  blockedTimeSlots: [],
  holidays: [
    { date: '2026-10-31', name: 'Diwali Festive Schedule' },
    { date: '2026-12-25', name: 'Christmas Holiday' }
  ],
  allowSameDayBooking: true,
  minAdvanceHours: 1
};

const DEFAULT_NOTIFICATIONS: NotificationSettings = {
  enableBrowserNotification: true,
  enableWhatsAppAlerts: true,
  ownerWhatsAppNumber: '919619853494',
  sendCustomerConfirmationWhatsApp: true,
  sendReminderWhatsApp: true,
  customConfirmationTemplate: 'Hello {name}, your appointment for {service} on {date} at {time} at Make Over Family Salon has been confirmed! See you in Tilak Nagar.'
};

function getTodayString(): string {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getInitialAppointments(): Appointment[] {
  const today = getTodayString();
  const now = new Date().toISOString();

  return [
    {
      id: 'apt-101',
      customerName: 'Rahul Sharma',
      phone: '9820194821',
      serviceId: 'haircut-men',
      serviceName: 'Men’s Classic & Trendy Haircut',
      date: today,
      time: '11:00 AM',
      status: 'confirmed',
      message: 'Need clean low fade and light scissor trim on top',
      price: 250,
      createdAt: now,
      updatedAt: now,
      confirmedAt: now
    },
    {
      id: 'apt-102',
      customerName: 'Pooja Verma',
      phone: '9833412093',
      serviceId: 'facial-cleanse',
      serviceName: 'Fruit / Gold / Diamond Facial',
      date: today,
      time: '02:30 PM',
      status: 'pending',
      message: 'Attending a family wedding tomorrow evening, need gold facial',
      price: 750,
      createdAt: now,
      updatedAt: now
    },
    {
      id: 'apt-103',
      customerName: 'Amit Patel',
      phone: '9167234891',
      serviceId: 'beard-grooming',
      serviceName: 'Beard Trimming, Shaping & Shave',
      date: today,
      time: '05:00 PM',
      status: 'confirmed',
      message: 'Sharp beard line and hot towel',
      price: 150,
      createdAt: now,
      updatedAt: now,
      confirmedAt: now
    },
    {
      id: 'apt-104',
      customerName: 'Sunita Kulkarni',
      phone: '9821389472',
      serviceId: 'haircut-women',
      serviceName: 'Women’s Haircut & Styling',
      date: today,
      time: '07:30 PM',
      status: 'pending',
      message: 'Looking for a short layered shoulder-length cut',
      price: 450,
      createdAt: now,
      updatedAt: now
    }
  ];
}

// ============================================================================
// POSTGRESQL DATABASE IMPLEMENTATION (WHEN DATABASE_URL IS CONFIGURED)
// ============================================================================
class PostgresDatabase {
  private pool: pg.Pool;
  private initPromise: Promise<void> | null = null;

  constructor(connectionString: string) {
    const isLocalhost = connectionString.includes('localhost') || connectionString.includes('127.0.0.1');
    this.pool = new pg.Pool({
      connectionString,
      ssl: isLocalhost ? false : { rejectUnauthorized: false },
      max: 10,
      idleTimeoutMillis: 30000
    });
  }

  private async ensureInitialized(): Promise<void> {
    if (!this.initPromise) {
      this.initPromise = this.initSchema();
    }
    await this.initPromise;
  }

  private async initSchema(): Promise<void> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');

      // 1. Users table
      await client.query(`
        CREATE TABLE IF NOT EXISTS admin_users (
          id VARCHAR(100) PRIMARY KEY,
          email VARCHAR(255) UNIQUE NOT NULL,
          password_hash VARCHAR(255) NOT NULL,
          name VARCHAR(255) NOT NULL,
          role VARCHAR(50) NOT NULL DEFAULT 'owner',
          reset_token VARCHAR(255),
          reset_token_expiry BIGINT,
          created_at TIMESTAMPTZ DEFAULT NOW(),
          updated_at TIMESTAMPTZ DEFAULT NOW()
        );
      `);

      // 2. Services table
      await client.query(`
        CREATE TABLE IF NOT EXISTS services (
          id VARCHAR(100) PRIMARY KEY,
          name VARCHAR(255) NOT NULL,
          category VARCHAR(100) NOT NULL,
          description TEXT NOT NULL,
          price NUMERIC,
          duration VARCHAR(100),
          duration_minutes INT DEFAULT 30,
          image_url TEXT,
          popular BOOLEAN DEFAULT FALSE,
          tag VARCHAR(100),
          enabled BOOLEAN DEFAULT TRUE,
          ideal_for VARCHAR(255),
          created_at TIMESTAMPTZ DEFAULT NOW(),
          updated_at TIMESTAMPTZ DEFAULT NOW()
        );
      `);

      // 3. Appointments table
      await client.query(`
        CREATE TABLE IF NOT EXISTS appointments (
          id VARCHAR(100) PRIMARY KEY,
          customer_name VARCHAR(255) NOT NULL,
          phone VARCHAR(50) NOT NULL,
          service_id VARCHAR(100) NOT NULL,
          service_name VARCHAR(255) NOT NULL,
          date VARCHAR(50) NOT NULL,
          time VARCHAR(50) NOT NULL,
          message TEXT,
          price NUMERIC,
          status VARCHAR(50) DEFAULT 'pending',
          admin_notes TEXT,
          created_at TIMESTAMPTZ DEFAULT NOW(),
          updated_at TIMESTAMPTZ DEFAULT NOW(),
          confirmed_at TIMESTAMPTZ,
          cancelled_at TIMESTAMPTZ,
          completed_at TIMESTAMPTZ
        );
      `);

      // 4. Availability settings table
      await client.query(`
        CREATE TABLE IF NOT EXISTS availability_settings (
          id VARCHAR(50) PRIMARY KEY DEFAULT 'default',
          opening_time VARCHAR(20) DEFAULT '09:00',
          closing_time VARCHAR(20) DEFAULT '22:00',
          slot_duration_minutes INT DEFAULT 30,
          max_bookings_per_slot INT DEFAULT 1,
          blocked_dates JSONB DEFAULT '[]',
          blocked_time_slots JSONB DEFAULT '[]',
          holidays JSONB DEFAULT '[]',
          allow_same_day_booking BOOLEAN DEFAULT TRUE,
          min_advance_hours INT DEFAULT 1,
          updated_at TIMESTAMPTZ DEFAULT NOW()
        );
      `);

      // 5. Notification settings table
      await client.query(`
        CREATE TABLE IF NOT EXISTS notification_settings (
          id VARCHAR(50) PRIMARY KEY DEFAULT 'default',
          enable_browser_notification BOOLEAN DEFAULT TRUE,
          enable_whatsapp_alerts BOOLEAN DEFAULT TRUE,
          owner_whatsapp_number VARCHAR(50) DEFAULT '919619853494',
          send_customer_confirmation_whatsapp BOOLEAN DEFAULT TRUE,
          send_reminder_whatsapp BOOLEAN DEFAULT TRUE,
          custom_confirmation_template TEXT,
          updated_at TIMESTAMPTZ DEFAULT NOW()
        );
      `);

      // Seed admin if not present
      const adminEmail = (process.env.ADMIN_EMAIL || 'admin').trim().toLowerCase();
      const adminPass = process.env.ADMIN_PASSWORD || 'admin123';
      const userRes = await client.query('SELECT * FROM admin_users LIMIT 1');
      if (userRes.rows.length === 0) {
        const salt = bcrypt.genSaltSync(10);
        const hash = bcrypt.hashSync(adminPass, salt);
        await client.query(
          `INSERT INTO admin_users (id, email, password_hash, name, role) VALUES ($1, $2, $3, $4, $5)`,
          ['admin-owner-1', adminEmail, hash, 'Salon Owner', 'owner']
        );
      }

      // Seed services if not present
      const srvRes = await client.query('SELECT COUNT(*) as count FROM services');
      if (parseInt(srvRes.rows[0].count, 10) === 0) {
        for (const s of DEFAULT_SERVICES) {
          await client.query(
            `INSERT INTO services (id, name, category, description, price, duration, duration_minutes, image_url, popular, tag, enabled, ideal_for)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
            [
              s.id,
              s.name,
              s.category,
              s.description,
              s.price ?? null,
              s.duration ?? '30 mins',
              s.durationMinutes ?? 30,
              s.imageUrl ?? null,
              s.popular ?? false,
              s.tag ?? null,
              s.enabled ?? true,
              s.idealFor ?? null
            ]
          );
        }
      }

      // Seed availability if not present
      const availRes = await client.query('SELECT * FROM availability_settings WHERE id = $1', ['default']);
      if (availRes.rows.length === 0) {
        await client.query(
          `INSERT INTO availability_settings (id, opening_time, closing_time, slot_duration_minutes, max_bookings_per_slot, blocked_dates, blocked_time_slots, holidays, allow_same_day_booking, min_advance_hours)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
          [
            'default',
            DEFAULT_AVAILABILITY.openingTime,
            DEFAULT_AVAILABILITY.closingTime,
            DEFAULT_AVAILABILITY.slotDurationMinutes,
            DEFAULT_AVAILABILITY.maxBookingsPerSlot,
            JSON.stringify(DEFAULT_AVAILABILITY.blockedDates),
            JSON.stringify(DEFAULT_AVAILABILITY.blockedTimeSlots),
            JSON.stringify(DEFAULT_AVAILABILITY.holidays),
            DEFAULT_AVAILABILITY.allowSameDayBooking,
            DEFAULT_AVAILABILITY.minAdvanceHours
          ]
        );
      }

      // Seed notifications if not present
      const notifRes = await client.query('SELECT * FROM notification_settings WHERE id = $1', ['default']);
      if (notifRes.rows.length === 0) {
        await client.query(
          `INSERT INTO notification_settings (id, enable_browser_notification, enable_whatsapp_alerts, owner_whatsapp_number, send_customer_confirmation_whatsapp, send_reminder_whatsapp, custom_confirmation_template)
           VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          [
            'default',
            DEFAULT_NOTIFICATIONS.enableBrowserNotification,
            DEFAULT_NOTIFICATIONS.enableWhatsAppAlerts,
            DEFAULT_NOTIFICATIONS.ownerWhatsAppNumber,
            DEFAULT_NOTIFICATIONS.sendCustomerConfirmationWhatsApp,
            DEFAULT_NOTIFICATIONS.sendReminderWhatsApp,
            DEFAULT_NOTIFICATIONS.customConfirmationTemplate
          ]
        );
      }

      // Seed initial sample appointments if table is empty
      const aptCountRes = await client.query('SELECT COUNT(*) as count FROM appointments');
      if (parseInt(aptCountRes.rows[0].count, 10) === 0) {
        for (const apt of getInitialAppointments()) {
          await client.query(
            `INSERT INTO appointments (id, customer_name, phone, service_id, service_name, date, time, message, price, status, confirmed_at)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
            [
              apt.id,
              apt.customerName,
              apt.phone,
              apt.serviceId,
              apt.serviceName,
              apt.date,
              apt.time,
              apt.message || null,
              apt.price || null,
              apt.status,
              apt.confirmedAt || null
            ]
          );
        }
      }

      await client.query('COMMIT');
    } catch (e) {
      await client.query('ROLLBACK');
      console.error('Failed to initialize Postgres schema:', e);
      throw e;
    } finally {
      client.release();
    }
  }

  // Users
  async getUserByEmail(identifier: string): Promise<AdminUserRecord | undefined> {
    await this.ensureInitialized();
    const clean = identifier.toLowerCase().trim();
    const res = await this.pool.query(
      `SELECT * FROM admin_users WHERE LOWER(email) = $1 OR ($2 = 'admin' AND (LOWER(email) = 'admin' OR role = 'owner')) LIMIT 1`,
      [clean, clean]
    );
    if (res.rows.length === 0) return undefined;
    const row = res.rows[0];
    return {
      id: row.id,
      email: row.email,
      passwordHash: row.password_hash,
      name: row.name,
      role: row.role,
      resetToken: row.reset_token,
      resetTokenExpiry: row.reset_token_expiry ? Number(row.reset_token_expiry) : undefined,
      createdAt: row.created_at?.toISOString() || new Date().toISOString(),
      updatedAt: row.updated_at?.toISOString() || new Date().toISOString()
    };
  }

  async getUserById(id: string): Promise<AdminUserRecord | undefined> {
    await this.ensureInitialized();
    const res = await this.pool.query('SELECT * FROM admin_users WHERE id = $1', [id]);
    if (res.rows.length === 0) return undefined;
    const row = res.rows[0];
    return {
      id: row.id,
      email: row.email,
      passwordHash: row.password_hash,
      name: row.name,
      role: row.role,
      resetToken: row.reset_token,
      resetTokenExpiry: row.reset_token_expiry ? Number(row.reset_token_expiry) : undefined,
      createdAt: row.created_at?.toISOString() || new Date().toISOString(),
      updatedAt: row.updated_at?.toISOString() || new Date().toISOString()
    };
  }

  async updateUserPassword(id: string, newPasswordHash: string): Promise<boolean> {
    await this.ensureInitialized();
    const res = await this.pool.query(
      'UPDATE admin_users SET password_hash = $1, reset_token = NULL, reset_token_expiry = NULL, updated_at = NOW() WHERE id = $2',
      [newPasswordHash, id]
    );
    return (res.rowCount ?? 0) > 0;
  }

  async setUserResetToken(email: string, token: string, expiryMs: number): Promise<boolean> {
    await this.ensureInitialized();
    const expiry = Date.now() + expiryMs;
    const res = await this.pool.query(
      'UPDATE admin_users SET reset_token = $1, reset_token_expiry = $2, updated_at = NOW() WHERE LOWER(email) = LOWER($3)',
      [token, expiry, email.trim()]
    );
    return (res.rowCount ?? 0) > 0;
  }

  async verifyAndConsumeResetToken(token: string, newPasswordHash: string): Promise<boolean> {
    await this.ensureInitialized();
    const now = Date.now();
    const res = await this.pool.query(
      'UPDATE admin_users SET password_hash = $1, reset_token = NULL, reset_token_expiry = NULL, updated_at = NOW() WHERE reset_token = $2 AND reset_token_expiry > $3',
      [newPasswordHash, token, now]
    );
    return (res.rowCount ?? 0) > 0;
  }

  // Appointments
  async getAllAppointments(): Promise<Appointment[]> {
    await this.ensureInitialized();
    const res = await this.pool.query('SELECT * FROM appointments ORDER BY date DESC, created_at DESC');
    return res.rows.map(row => ({
      id: row.id,
      customerName: row.customer_name,
      phone: row.phone,
      serviceId: row.service_id,
      serviceName: row.service_name,
      date: row.date,
      time: row.time,
      status: row.status,
      message: row.message || undefined,
      price: row.price ? Number(row.price) : undefined,
      adminNotes: row.admin_notes || undefined,
      createdAt: row.created_at?.toISOString() || new Date().toISOString(),
      updatedAt: row.updated_at?.toISOString() || new Date().toISOString(),
      confirmedAt: row.confirmed_at?.toISOString() || undefined,
      cancelledAt: row.cancelled_at?.toISOString() || undefined,
      completedAt: row.completed_at?.toISOString() || undefined
    }));
  }

  async getAppointmentById(id: string): Promise<Appointment | undefined> {
    await this.ensureInitialized();
    const res = await this.pool.query('SELECT * FROM appointments WHERE id = $1', [id]);
    if (res.rows.length === 0) return undefined;
    const row = res.rows[0];
    return {
      id: row.id,
      customerName: row.customer_name,
      phone: row.phone,
      serviceId: row.service_id,
      serviceName: row.service_name,
      date: row.date,
      time: row.time,
      status: row.status,
      message: row.message || undefined,
      price: row.price ? Number(row.price) : undefined,
      adminNotes: row.admin_notes || undefined,
      createdAt: row.created_at?.toISOString() || new Date().toISOString(),
      updatedAt: row.updated_at?.toISOString() || new Date().toISOString(),
      confirmedAt: row.confirmed_at?.toISOString() || undefined,
      cancelledAt: row.cancelled_at?.toISOString() || undefined,
      completedAt: row.completed_at?.toISOString() || undefined
    };
  }

  async getAppointmentsByDate(date: string): Promise<Appointment[]> {
    await this.ensureInitialized();
    const res = await this.pool.query('SELECT * FROM appointments WHERE date = $1', [date]);
    return res.rows.map(row => ({
      id: row.id,
      customerName: row.customer_name,
      phone: row.phone,
      serviceId: row.service_id,
      serviceName: row.service_name,
      date: row.date,
      time: row.time,
      status: row.status,
      message: row.message || undefined,
      price: row.price ? Number(row.price) : undefined,
      adminNotes: row.admin_notes || undefined,
      createdAt: row.created_at?.toISOString() || new Date().toISOString(),
      updatedAt: row.updated_at?.toISOString() || new Date().toISOString(),
      confirmedAt: row.confirmed_at?.toISOString() || undefined,
      cancelledAt: row.cancelled_at?.toISOString() || undefined,
      completedAt: row.completed_at?.toISOString() || undefined
    }));
  }

  async createAppointment(payload: {
    customerName: string;
    phone: string;
    serviceId: string;
    date: string;
    time: string;
    message?: string;
  }): Promise<Appointment> {
    await this.ensureInitialized();
    const srv = await this.getServiceById(payload.serviceId);
    const serviceName = srv ? srv.name : 'Salon Service';
    const price = srv?.price;

    const id = `apt-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 6)}`;
    const now = new Date().toISOString();

    await this.pool.query(
      `INSERT INTO appointments (id, customer_name, phone, service_id, service_name, date, time, message, price, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
      [
        id,
        payload.customerName.trim(),
        payload.phone.trim(),
        payload.serviceId,
        serviceName,
        payload.date,
        payload.time,
        payload.message?.trim() || null,
        price ?? null,
        'pending'
      ]
    );

    return {
      id,
      customerName: payload.customerName.trim(),
      phone: payload.phone.trim(),
      serviceId: payload.serviceId,
      serviceName,
      date: payload.date,
      time: payload.time,
      status: 'pending',
      message: payload.message?.trim(),
      price,
      createdAt: now,
      updatedAt: now
    };
  }

  async updateAppointmentStatus(id: string, status: Appointment['status'], adminNotes?: string): Promise<Appointment | null> {
    await this.ensureInitialized();
    const now = new Date().toISOString();
    let confirmedAt: string | null = null;
    let cancelledAt: string | null = null;
    let completedAt: string | null = null;

    if (status === 'confirmed') confirmedAt = now;
    if (status === 'cancelled') cancelledAt = now;
    if (status === 'completed') completedAt = now;

    const res = await this.pool.query(
      `UPDATE appointments
       SET status = $1,
           admin_notes = COALESCE($2, admin_notes),
           updated_at = NOW(),
           confirmed_at = COALESCE($3, confirmed_at),
           cancelled_at = COALESCE($4, cancelled_at),
           completed_at = COALESCE($5, completed_at)
       WHERE id = $6
       RETURNING *`,
      [status, adminNotes ?? null, confirmedAt, cancelledAt, completedAt, id]
    );

    if (res.rows.length === 0) return null;
    const row = res.rows[0];
    return {
      id: row.id,
      customerName: row.customer_name,
      phone: row.phone,
      serviceId: row.service_id,
      serviceName: row.service_name,
      date: row.date,
      time: row.time,
      status: row.status,
      message: row.message || undefined,
      price: row.price ? Number(row.price) : undefined,
      adminNotes: row.admin_notes || undefined,
      createdAt: row.created_at?.toISOString() || now,
      updatedAt: row.updated_at?.toISOString() || now,
      confirmedAt: row.confirmed_at?.toISOString() || undefined,
      cancelledAt: row.cancelled_at?.toISOString() || undefined,
      completedAt: row.completed_at?.toISOString() || undefined
    };
  }

  async deleteAppointment(id: string): Promise<boolean> {
    await this.ensureInitialized();
    const res = await this.pool.query('DELETE FROM appointments WHERE id = $1', [id]);
    return (res.rowCount ?? 0) > 0;
  }

  // Services
  async getAllServices(includeDisabled: boolean = false): Promise<ServiceItem[]> {
    await this.ensureInitialized();
    const query = includeDisabled ? 'SELECT * FROM services ORDER BY name ASC' : 'SELECT * FROM services WHERE enabled = TRUE ORDER BY name ASC';
    const res = await this.pool.query(query);
    return res.rows.map(row => ({
      id: row.id,
      name: row.name,
      category: row.category,
      description: row.description,
      price: row.price ? Number(row.price) : undefined,
      duration: row.duration || undefined,
      durationMinutes: row.duration_minutes ? Number(row.duration_minutes) : undefined,
      imageUrl: row.image_url || undefined,
      popular: Boolean(row.popular),
      tag: row.tag || undefined,
      enabled: Boolean(row.enabled),
      idealFor: row.ideal_for || undefined,
      createdAt: row.created_at?.toISOString() || undefined,
      updatedAt: row.updated_at?.toISOString() || undefined
    }));
  }

  async getServiceById(id: string): Promise<ServiceItem | undefined> {
    await this.ensureInitialized();
    const res = await this.pool.query('SELECT * FROM services WHERE id = $1', [id]);
    if (res.rows.length === 0) return undefined;
    const row = res.rows[0];
    return {
      id: row.id,
      name: row.name,
      category: row.category,
      description: row.description,
      price: row.price ? Number(row.price) : undefined,
      duration: row.duration || undefined,
      durationMinutes: row.duration_minutes ? Number(row.duration_minutes) : undefined,
      imageUrl: row.image_url || undefined,
      popular: Boolean(row.popular),
      tag: row.tag || undefined,
      enabled: Boolean(row.enabled),
      idealFor: row.ideal_for || undefined,
      createdAt: row.created_at?.toISOString() || undefined,
      updatedAt: row.updated_at?.toISOString() || undefined
    };
  }

  async addService(service: Omit<ServiceItem, 'id'>): Promise<ServiceItem> {
    await this.ensureInitialized();
    const id = `srv-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 5)}`;
    const now = new Date().toISOString();

    await this.pool.query(
      `INSERT INTO services (id, name, category, description, price, duration, duration_minutes, image_url, popular, tag, enabled, ideal_for)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
      [
        id,
        service.name,
        service.category,
        service.description,
        service.price ?? null,
        service.duration || '30 mins',
        service.durationMinutes || 30,
        service.imageUrl || null,
        service.popular || false,
        service.tag || null,
        service.enabled ?? true,
        service.idealFor || null
      ]
    );

    return {
      ...service,
      id,
      enabled: service.enabled ?? true,
      createdAt: now,
      updatedAt: now
    };
  }

  async updateService(id: string, updates: Partial<ServiceItem>): Promise<ServiceItem | null> {
    await this.ensureInitialized();
    const existing = await this.getServiceById(id);
    if (!existing) return null;

    const merged = { ...existing, ...updates };

    await this.pool.query(
      `UPDATE services
       SET name = $1, category = $2, description = $3, price = $4, duration = $5,
           duration_minutes = $6, image_url = $7, popular = $8, tag = $9, enabled = $10,
           ideal_for = $11, updated_at = NOW()
       WHERE id = $12`,
      [
        merged.name,
        merged.category,
        merged.description,
        merged.price ?? null,
        merged.duration || null,
        merged.durationMinutes ?? null,
        merged.imageUrl || null,
        merged.popular || false,
        merged.tag || null,
        merged.enabled ?? true,
        merged.idealFor || null,
        id
      ]
    );

    return merged;
  }

  async deleteService(id: string): Promise<boolean> {
    await this.ensureInitialized();
    const res = await this.pool.query('DELETE FROM services WHERE id = $1', [id]);
    return (res.rowCount ?? 0) > 0;
  }

  // Availability
  async getAvailability(): Promise<SalonAvailabilitySettings> {
    await this.ensureInitialized();
    const res = await this.pool.query('SELECT * FROM availability_settings WHERE id = $1', ['default']);
    if (res.rows.length === 0) return DEFAULT_AVAILABILITY;
    const row = res.rows[0];
    return {
      openingTime: row.opening_time || '09:00',
      closingTime: row.closing_time || '22:00',
      slotDurationMinutes: row.slot_duration_minutes || 30,
      maxBookingsPerSlot: row.max_bookings_per_slot || 1,
      blockedDates: Array.isArray(row.blocked_dates) ? row.blocked_dates : JSON.parse(row.blocked_dates || '[]'),
      blockedTimeSlots: Array.isArray(row.blocked_time_slots) ? row.blocked_time_slots : JSON.parse(row.blocked_time_slots || '[]'),
      holidays: Array.isArray(row.holidays) ? row.holidays : JSON.parse(row.holidays || '[]'),
      allowSameDayBooking: Boolean(row.allow_same_day_booking),
      minAdvanceHours: row.min_advance_hours || 1
    };
  }

  async updateAvailability(settings: Partial<SalonAvailabilitySettings>): Promise<SalonAvailabilitySettings> {
    await this.ensureInitialized();
    const current = await this.getAvailability();
    const merged = { ...current, ...settings };

    await this.pool.query(
      `UPDATE availability_settings
       SET opening_time = $1, closing_time = $2, slot_duration_minutes = $3,
           max_bookings_per_slot = $4, blocked_dates = $5, blocked_time_slots = $6,
           holidays = $7, allow_same_day_booking = $8, min_advance_hours = $9, updated_at = NOW()
       WHERE id = 'default'`,
      [
        merged.openingTime,
        merged.closingTime,
        merged.slotDurationMinutes,
        merged.maxBookingsPerSlot,
        JSON.stringify(merged.blockedDates),
        JSON.stringify(merged.blockedTimeSlots),
        JSON.stringify(merged.holidays),
        merged.allowSameDayBooking,
        merged.minAdvanceHours
      ]
    );

    return merged;
  }

  // Notifications
  async getNotifications(): Promise<NotificationSettings> {
    await this.ensureInitialized();
    const res = await this.pool.query('SELECT * FROM notification_settings WHERE id = $1', ['default']);
    if (res.rows.length === 0) return DEFAULT_NOTIFICATIONS;
    const row = res.rows[0];
    return {
      enableBrowserNotification: Boolean(row.enable_browser_notification),
      enableWhatsAppAlerts: Boolean(row.enable_whatsapp_alerts),
      ownerWhatsAppNumber: row.owner_whatsapp_number || '919619853494',
      sendCustomerConfirmationWhatsApp: Boolean(row.send_customer_confirmation_whatsapp),
      sendReminderWhatsApp: Boolean(row.send_reminder_whatsapp),
      customConfirmationTemplate: row.custom_confirmation_template || DEFAULT_NOTIFICATIONS.customConfirmationTemplate
    };
  }

  async updateNotifications(settings: Partial<NotificationSettings>): Promise<NotificationSettings> {
    await this.ensureInitialized();
    const current = await this.getNotifications();
    const merged = { ...current, ...settings };

    await this.pool.query(
      `UPDATE notification_settings
       SET enable_browser_notification = $1, enable_whatsapp_alerts = $2,
           owner_whatsapp_number = $3, send_customer_confirmation_whatsapp = $4,
           send_reminder_whatsapp = $5, custom_confirmation_template = $6, updated_at = NOW()
       WHERE id = 'default'`,
      [
        merged.enableBrowserNotification,
        merged.enableWhatsAppAlerts,
        merged.ownerWhatsAppNumber,
        merged.sendCustomerConfirmationWhatsApp,
        merged.sendReminderWhatsApp,
        merged.customConfirmationTemplate
      ]
    );

    return merged;
  }
}

// ============================================================================
// FILE/MEMORY FALLBACK IMPLEMENTATION (WHEN DATABASE_URL IS NOT CONFIGURED)
// ============================================================================
class LocalFileDatabase {
  private data: SalonDatabase;

  constructor() {
    this.data = this.loadDatabase();
    this.ensureAdminUser();
  }

  private loadDatabase(): SalonDatabase {
    try {
      if (fs.existsSync(DB_FILE)) {
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        const parsed = JSON.parse(raw);
        if (parsed.users && parsed.appointments && parsed.services) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn('Initializing database store from template', e);
    }

    const adminEmail = (process.env.ADMIN_EMAIL || 'admin').trim();
    const adminPass = process.env.ADMIN_PASSWORD || 'admin123';
    const salt = bcrypt.genSaltSync(10);
    const passwordHash = bcrypt.hashSync(adminPass, salt);

    const initialDb: SalonDatabase = {
      users: [
        {
          id: 'admin-owner-1',
          email: adminEmail,
          passwordHash: passwordHash,
          name: 'Salon Owner',
          role: 'owner',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      ],
      appointments: getInitialAppointments(),
      services: DEFAULT_SERVICES,
      availability: DEFAULT_AVAILABILITY,
      notifications: DEFAULT_NOTIFICATIONS
    };

    this.saveDirect(initialDb);
    return initialDb;
  }

  private ensureAdminUser() {
    const adminEmail = (process.env.ADMIN_EMAIL || 'admin').trim().toLowerCase();
    const adminPass = process.env.ADMIN_PASSWORD || 'admin123';

    let admin = this.data.users.find(u => u.email.toLowerCase() === adminEmail || u.role === 'owner');
    if (!admin) {
      const salt = bcrypt.genSaltSync(10);
      const passwordHash = bcrypt.hashSync(adminPass, salt);
      admin = {
        id: 'admin-owner-1',
        email: adminEmail,
        passwordHash,
        name: 'Salon Owner',
        role: 'owner',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      this.data.users.push(admin);
      this.save();
    } else {
      if (admin.email.toLowerCase() !== adminEmail) {
        admin.email = adminEmail;
        admin.updatedAt = new Date().toISOString();
      }
      const isMatch = bcrypt.compareSync(adminPass, admin.passwordHash);
      if (!isMatch && (admin.email.toLowerCase() === 'admin' || admin.email.toLowerCase() === adminEmail)) {
        const salt = bcrypt.genSaltSync(10);
        admin.passwordHash = bcrypt.hashSync(adminPass, salt);
        admin.updatedAt = new Date().toISOString();
      }
      this.save();
    }
  }

  private saveDirect(dbData: SalonDatabase) {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      const tempPath = `${DB_FILE}.tmp`;
      fs.writeFileSync(tempPath, JSON.stringify(dbData, null, 2), 'utf-8');
      fs.renameSync(tempPath, DB_FILE);
    } catch {
      // Ephemeral environments like Vercel read-only runtime
    }
  }

  private save() {
    this.saveDirect(this.data);
  }

  // Users
  async getUserByEmail(identifier: string): Promise<AdminUserRecord | undefined> {
    const clean = identifier.toLowerCase().trim();
    return this.data.users.find(u => {
      const uEmail = u.email.toLowerCase();
      return (
        uEmail === clean ||
        (clean === 'admin' && (uEmail === 'admin' || u.role === 'owner')) ||
        (uEmail === 'admin' && (clean === 'admin@makeoverfamily.com' || clean === 'owner@makeoverfamily.com'))
      );
    });
  }

  async getUserById(id: string): Promise<AdminUserRecord | undefined> {
    return this.data.users.find(u => u.id === id);
  }

  async updateUserPassword(id: string, newPasswordHash: string): Promise<boolean> {
    const user = this.data.users.find(u => u.id === id);
    if (!user) return false;
    user.passwordHash = newPasswordHash;
    user.updatedAt = new Date().toISOString();
    user.resetToken = undefined;
    user.resetTokenExpiry = undefined;
    this.save();
    return true;
  }

  async setUserResetToken(email: string, token: string, expiryMs: number): Promise<boolean> {
    const user = await this.getUserByEmail(email);
    if (!user) return false;
    user.resetToken = token;
    user.resetTokenExpiry = Date.now() + expiryMs;
    this.save();
    return true;
  }

  async verifyAndConsumeResetToken(token: string, newPasswordHash: string): Promise<boolean> {
    const user = this.data.users.find(u => u.resetToken === token && (u.resetTokenExpiry || 0) > Date.now());
    if (!user) return false;
    user.passwordHash = newPasswordHash;
    user.resetToken = undefined;
    user.resetTokenExpiry = undefined;
    user.updatedAt = new Date().toISOString();
    this.save();
    return true;
  }

  // Appointments
  async getAllAppointments(): Promise<Appointment[]> {
    return [...this.data.appointments].sort((a, b) => {
      const dateDiff = b.date.localeCompare(a.date);
      if (dateDiff !== 0) return dateDiff;
      return (b.createdAt || '').localeCompare(a.createdAt || '');
    });
  }

  async getAppointmentById(id: string): Promise<Appointment | undefined> {
    return this.data.appointments.find(a => a.id === id);
  }

  async getAppointmentsByDate(date: string): Promise<Appointment[]> {
    return this.data.appointments.filter(a => a.date === date);
  }

  async createAppointment(payload: {
    customerName: string;
    phone: string;
    serviceId: string;
    date: string;
    time: string;
    message?: string;
  }): Promise<Appointment> {
    const service = this.data.services.find(s => s.id === payload.serviceId);
    const serviceName = service ? service.name : 'Salon Service';
    const price = service?.price;

    const id = `apt-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 6)}`;
    const now = new Date().toISOString();

    const newApt: Appointment = {
      id,
      customerName: payload.customerName.trim(),
      phone: payload.phone.trim(),
      serviceId: payload.serviceId,
      serviceName,
      date: payload.date,
      time: payload.time,
      status: 'pending',
      message: payload.message?.trim(),
      price,
      createdAt: now,
      updatedAt: now
    };

    this.data.appointments.unshift(newApt);
    this.save();
    return newApt;
  }

  async updateAppointmentStatus(id: string, status: Appointment['status'], adminNotes?: string): Promise<Appointment | null> {
    const apt = this.data.appointments.find(a => a.id === id);
    if (!apt) return null;

    apt.status = status;
    apt.updatedAt = new Date().toISOString();
    if (adminNotes !== undefined) {
      apt.adminNotes = adminNotes;
    }

    if (status === 'confirmed') apt.confirmedAt = new Date().toISOString();
    if (status === 'cancelled') apt.cancelledAt = new Date().toISOString();
    if (status === 'completed') apt.completedAt = new Date().toISOString();

    this.save();
    return apt;
  }

  async deleteAppointment(id: string): Promise<boolean> {
    const initialLen = this.data.appointments.length;
    this.data.appointments = this.data.appointments.filter(a => a.id !== id);
    if (this.data.appointments.length !== initialLen) {
      this.save();
      return true;
    }
    return false;
  }

  // Services
  async getAllServices(includeDisabled: boolean = false): Promise<ServiceItem[]> {
    if (includeDisabled) {
      return [...this.data.services];
    }
    return this.data.services.filter(s => s.enabled !== false);
  }

  async getServiceById(id: string): Promise<ServiceItem | undefined> {
    return this.data.services.find(s => s.id === id);
  }

  async addService(service: Omit<ServiceItem, 'id'>): Promise<ServiceItem> {
    const id = `srv-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 5)}`;
    const now = new Date().toISOString();
    const newService: ServiceItem = {
      ...service,
      id,
      enabled: service.enabled ?? true,
      createdAt: now,
      updatedAt: now
    };
    this.data.services.push(newService);
    this.save();
    return newService;
  }

  async updateService(id: string, updates: Partial<ServiceItem>): Promise<ServiceItem | null> {
    const srv = this.data.services.find(s => s.id === id);
    if (!srv) return null;
    Object.assign(srv, updates, { updatedAt: new Date().toISOString() });
    this.save();
    return srv;
  }

  async deleteService(id: string): Promise<boolean> {
    const initialLen = this.data.services.length;
    this.data.services = this.data.services.filter(s => s.id !== id);
    if (this.data.services.length !== initialLen) {
      this.save();
      return true;
    }
    return false;
  }

  // Availability
  async getAvailability(): Promise<SalonAvailabilitySettings> {
    return { ...this.data.availability };
  }

  async updateAvailability(settings: Partial<SalonAvailabilitySettings>): Promise<SalonAvailabilitySettings> {
    this.data.availability = {
      ...this.data.availability,
      ...settings,
      updatedAt: new Date().toISOString()
    };
    this.save();
    return this.data.availability;
  }

  // Notifications
  async getNotifications(): Promise<NotificationSettings> {
    return { ...this.data.notifications };
  }

  async updateNotifications(settings: Partial<NotificationSettings>): Promise<NotificationSettings> {
    this.data.notifications = {
      ...this.data.notifications,
      ...settings
    };
    this.save();
    return this.data.notifications;
  }
}

// Instantiate database: PostgreSQL if DATABASE_URL is set, otherwise LocalFileDatabase
export const db = process.env.DATABASE_URL
  ? new PostgresDatabase(process.env.DATABASE_URL)
  : new LocalFileDatabase();
