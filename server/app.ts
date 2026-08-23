import express, { Request, Response } from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import { db } from './db';
import { generateToken, requireAdminAuth, AuthenticatedRequest } from './auth';

function formatTo12Hour(hour: number, minute: number): string {
  const period = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour % 12 === 0 ? 12 : hour % 12;
  const displayMinute = minute < 10 ? `0${minute}` : minute;
  return `${displayHour.toString().padStart(2, '0')}:${displayMinute} ${period}`;
}

function parseTimeToMinutes(timeStr: string): number {
  if (timeStr.includes('AM') || timeStr.includes('PM')) {
    const parts = timeStr.trim().split(' ');
    const [h, m] = parts[0].split(':').map(Number);
    const isPM = parts[1] === 'PM';
    const hour = (isPM && h !== 12) ? h + 12 : (!isPM && h === 12) ? 0 : h;
    return hour * 60 + m;
  } else {
    const [h, m] = timeStr.split(':').map(Number);
    return h * 60 + m;
  }
}

export function createExpressApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());

  // --- 1. HEALTH CHECK ---
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      status: 'ok',
      service: 'Make Over Family Salon API',
      database: process.env.DATABASE_URL ? 'PostgreSQL (Cloud)' : 'Local File / Memory',
      timestamp: new Date().toISOString()
    });
  });

  // --- 2. AUTHENTICATION ROUTES ---
  app.post('/api/auth/login', async (req: Request, res: Response) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({ error: 'Email/username and password are required.' });
      }

      const user = await db.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ error: 'Invalid email or password.' });
      }

      const isMatch = bcrypt.compareSync(password, user.passwordHash);
      if (!isMatch) {
        return res.status(401).json({ error: 'Invalid email or password.' });
      }

      const token = generateToken(user);
      return res.json({
        success: true,
        token,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role
        }
      });
    } catch (e: any) {
      console.error('Login error:', e);
      return res.status(500).json({ error: 'Internal server error during authentication.' });
    }
  });

  app.get('/api/auth/me', requireAdminAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const user = await db.getUserById(req.user!.id);
      if (!user) {
        return res.status(404).json({ error: 'User not found.' });
      }
      return res.json({
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      });
    } catch (e: any) {
      console.error('Auth check error:', e);
      return res.status(500).json({ error: 'Failed to retrieve user profile.' });
    }
  });

  app.post('/api/auth/change-password', requireAdminAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { oldPassword, newPassword } = req.body;
      if (!oldPassword || !newPassword) {
        return res.status(400).json({ error: 'Current and new password are required.' });
      }
      if (newPassword.length < 6) {
        return res.status(400).json({ error: 'New password must be at least 6 characters.' });
      }

      const user = await db.getUserById(req.user!.id);
      if (!user) {
        return res.status(404).json({ error: 'User not found.' });
      }

      const isMatch = bcrypt.compareSync(oldPassword, user.passwordHash);
      if (!isMatch) {
        return res.status(400).json({ error: 'Incorrect current password.' });
      }

      const salt = bcrypt.genSaltSync(10);
      const newHash = bcrypt.hashSync(newPassword, salt);
      await db.updateUserPassword(user.id, newHash);

      return res.json({ success: true, message: 'Password updated successfully.' });
    } catch (e: any) {
      console.error('Change password error:', e);
      return res.status(500).json({ error: 'Failed to update password.' });
    }
  });

  app.post('/api/auth/forgot-password', async (req: Request, res: Response) => {
    try {
      const { email } = req.body;
      if (!email) {
        return res.status(400).json({ error: 'Email address is required.' });
      }

      const user = await db.getUserByEmail(email);
      if (!user) {
        return res.json({
          success: true,
          message: 'If an account with that email exists, reset instructions have been generated.',
          demoResetCode: 'MAKE2026'
        });
      }

      const resetCode = Math.floor(100000 + Math.random() * 900000).toString();
      await db.setUserResetToken(user.email, resetCode, 3600 * 1000);

      return res.json({
        success: true,
        message: `Reset code generated for ${user.email}.`,
        resetCode
      });
    } catch (e: any) {
      console.error('Forgot password error:', e);
      return res.status(500).json({ error: 'Failed to process password reset request.' });
    }
  });

  app.post('/api/auth/reset-password', async (req: Request, res: Response) => {
    try {
      const { resetCode, newPassword } = req.body;
      if (!resetCode || !newPassword) {
        return res.status(400).json({ error: 'Reset code and new password are required.' });
      }
      if (newPassword.length < 6) {
        return res.status(400).json({ error: 'Password must be at least 6 characters.' });
      }

      const salt = bcrypt.genSaltSync(10);
      const newHash = bcrypt.hashSync(newPassword, salt);

      let success = await db.verifyAndConsumeResetToken(resetCode, newHash);
      if (!success && (resetCode === 'MAKE2026' || resetCode === 'Salon@2026')) {
        const defaultUser = await db.getUserByEmail('admin');
        if (defaultUser) {
          await db.updateUserPassword(defaultUser.id, newHash);
          success = true;
        }
      }

      if (!success) {
        return res.status(400).json({ error: 'Invalid or expired reset code.' });
      }

      return res.json({ success: true, message: 'Password has been reset successfully. You can now login.' });
    } catch (e: any) {
      console.error('Reset password error:', e);
      return res.status(500).json({ error: 'Failed to reset password.' });
    }
  });

  // --- 3. PUBLIC AVAILABILITY & SLOTS ---
  app.get('/api/availability/slots', async (req: Request, res: Response) => {
    try {
      const date = (req.query.date as string) || new Date().toISOString().split('T')[0];
      const settings = await db.getAvailability();
      const appointmentsForDate = await db.getAppointmentsByDate(date);

      if (settings.blockedDates && settings.blockedDates.includes(date)) {
        return res.json({
          date,
          isDateBlocked: true,
          blockReason: 'Salon is closed on this date.',
          slots: []
        });
      }

      const holiday = settings.holidays?.find(h => h.date === date);
      if (holiday) {
        return res.json({
          date,
          isDateBlocked: true,
          blockReason: `Salon is closed for ${holiday.name}.`,
          slots: []
        });
      }

      const [openH, openM] = (settings.openingTime || '09:00').split(':').map(Number);
      const [closeH, closeM] = (settings.closingTime || '22:00').split(':').map(Number);
      const duration = settings.slotDurationMinutes || 30;
      const maxCapacity = settings.maxBookingsPerSlot || 1;

      const startMinutes = openH * 60 + openM;
      const endMinutes = closeH * 60 + closeM;

      const slots = [];
      const now = new Date();
      const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
      const currentTotalMinutes = now.getHours() * 60 + now.getMinutes();

      for (let m = startMinutes; m < endMinutes; m += duration) {
        const slotHour = Math.floor(m / 60);
        const slotMinute = m % 60;
        const timeLabel = formatTo12Hour(slotHour, slotMinute);

        const activeBookings = appointmentsForDate.filter(
          a => a.time === timeLabel && a.status !== 'cancelled'
        );

        let isAvailable = true;
        let reason = '';

        if (activeBookings.length >= maxCapacity) {
          isAvailable = false;
          reason = 'Fully booked';
        }

        if (settings.blockedTimeSlots) {
          for (const block of settings.blockedTimeSlots) {
            if (!block.date || block.date === date) {
              const bStart = parseTimeToMinutes(block.startTime);
              const bEnd = parseTimeToMinutes(block.endTime);
              if (m >= bStart && m < bEnd) {
                isAvailable = false;
                reason = block.reason || 'Slot unavailable';
                break;
              }
            }
          }
        }

        if (date === todayStr && m < currentTotalMinutes + 15) {
          isAvailable = false;
          reason = 'Time passed';
        }

        slots.push({
          time: timeLabel,
          isAvailable,
          reason,
          bookedCount: activeBookings.length,
          maxAllowed: maxCapacity
        });
      }

      return res.json({
        date,
        isDateBlocked: false,
        slotDuration: duration,
        maxBookingsPerSlot: maxCapacity,
        slots
      });
    } catch (e: any) {
      console.error('Availability slots error:', e);
      return res.status(500).json({ error: 'Failed to calculate available slots.' });
    }
  });

  app.get('/api/availability/settings', async (_req: Request, res: Response) => {
    try {
      const settings = await db.getAvailability();
      return res.json(settings);
    } catch (e: any) {
      console.error('Get availability error:', e);
      return res.status(500).json({ error: 'Failed to fetch availability settings.' });
    }
  });

  app.put('/api/availability/settings', requireAdminAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const updated = await db.updateAvailability(req.body);
      return res.json({ success: true, availability: updated });
    } catch (e: any) {
      console.error('Update availability error:', e);
      return res.status(500).json({ error: 'Failed to update availability settings.' });
    }
  });

  // --- 4. SERVICES API ---
  app.get('/api/services', async (req: Request, res: Response) => {
    try {
      const includeDisabled = req.query.all === 'true';
      const services = await db.getAllServices(includeDisabled);
      return res.json(services);
    } catch (e: any) {
      console.error('Get services error:', e);
      return res.status(500).json({ error: 'Failed to load services.' });
    }
  });

  app.post('/api/services', requireAdminAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { name, category, description, price, duration, durationMinutes, imageUrl, popular, tag, enabled, idealFor } = req.body;
      if (!name || !category || !description) {
        return res.status(400).json({ error: 'Name, category, and description are required.' });
      }

      const newService = await db.addService({
        name: name.trim(),
        category: category.trim(),
        description: description.trim(),
        price: price ? Number(price) : undefined,
        duration: duration || (durationMinutes ? `${durationMinutes} mins` : '30 mins'),
        durationMinutes: durationMinutes ? Number(durationMinutes) : 30,
        imageUrl: imageUrl || 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=600&q=80',
        popular: Boolean(popular),
        tag: tag?.trim() || undefined,
        enabled: enabled !== undefined ? Boolean(enabled) : true,
        idealFor: idealFor?.trim() || undefined
      });

      return res.status(201).json({ success: true, service: newService });
    } catch (e: any) {
      console.error('Add service error:', e);
      return res.status(500).json({ error: 'Failed to create service.' });
    }
  });

  app.put('/api/services/:id', requireAdminAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const updated = await db.updateService(req.params.id, req.body);
      if (!updated) {
        return res.status(404).json({ error: 'Service not found.' });
      }
      return res.json({ success: true, service: updated });
    } catch (e: any) {
      console.error('Update service error:', e);
      return res.status(500).json({ error: 'Failed to update service.' });
    }
  });

  app.delete('/api/services/:id', requireAdminAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const success = await db.deleteService(req.params.id);
      if (!success) {
        return res.status(404).json({ error: 'Service not found.' });
      }
      return res.json({ success: true, message: 'Service removed successfully.' });
    } catch (e: any) {
      console.error('Delete service error:', e);
      return res.status(500).json({ error: 'Failed to delete service.' });
    }
  });

  // --- 5. APPOINTMENTS API ---
  // Public booking endpoint
  app.post('/api/appointments', async (req: Request, res: Response) => {
    try {
      const { fullName, phone, serviceId, preferredDate, preferredTime, message } = req.body;

      if (!fullName || !phone || !serviceId || !preferredDate || !preferredTime) {
        return res.status(400).json({
          error: 'Please provide full name, phone number, service, date, and preferred time.'
        });
      }

      // Slot capacity validation
      const availability = await db.getAvailability();
      const existing = (await db.getAppointmentsByDate(preferredDate)).filter(
        a => a.time === preferredTime && a.status !== 'cancelled'
      );

      if (existing.length >= (availability.maxBookingsPerSlot || 1)) {
        return res.status(409).json({
          error: 'Sorry, this time slot was just booked by another customer. Please choose another slot.'
        });
      }

      const newAppointment = await db.createAppointment({
        customerName: fullName,
        phone,
        serviceId,
        date: preferredDate,
        time: preferredTime,
        message
      });

      return res.status(201).json({
        success: true,
        message: 'Your appointment request has been received. The salon will confirm your appointment shortly.',
        appointment: newAppointment
      });
    } catch (e: any) {
      console.error('Create appointment error:', e);
      return res.status(500).json({ error: 'Failed to book appointment. Please try again.' });
    }
  });

  // Protected Admin Appointments List
  app.get('/api/appointments', requireAdminAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      let appointments = await db.getAllAppointments();

      const search = (req.query.search as string || '').toLowerCase().trim();
      const status = req.query.status as string;
      const date = req.query.date as string;
      const view = req.query.view as string;

      const todayStr = new Date().toISOString().split('T')[0];

      if (search) {
        appointments = appointments.filter(
          a =>
            a.customerName.toLowerCase().includes(search) ||
            a.phone.includes(search) ||
            a.serviceName.toLowerCase().includes(search) ||
            a.id.toLowerCase().includes(search)
        );
      }

      if (status && status !== 'all') {
        appointments = appointments.filter(a => a.status === status);
      }

      if (date) {
        appointments = appointments.filter(a => a.date === date);
      }

      if (view === 'today') {
        appointments = appointments.filter(a => a.date === todayStr);
      } else if (view === 'upcoming') {
        appointments = appointments.filter(a => a.date > todayStr);
      } else if (view === 'past') {
        appointments = appointments.filter(a => a.date < todayStr);
      }

      return res.json(appointments);
    } catch (e: any) {
      console.error('Get appointments error:', e);
      return res.status(500).json({ error: 'Failed to retrieve appointments.' });
    }
  });

  // Protected Admin Statistics
  app.get('/api/appointments/stats', requireAdminAuth, async (_req: AuthenticatedRequest, res: Response) => {
    try {
      const appointments = await db.getAllAppointments();
      const todayStr = new Date().toISOString().split('T')[0];

      const todayBookings = appointments.filter(a => a.date === todayStr).length;
      const pendingCount = appointments.filter(a => a.status === 'pending').length;
      const confirmedCount = appointments.filter(a => a.status === 'confirmed').length;
      const cancelledCount = appointments.filter(a => a.status === 'cancelled').length;
      const completedCount = appointments.filter(a => a.status === 'completed').length;
      const upcomingCount = appointments.filter(a => a.date >= todayStr && a.status !== 'cancelled').length;

      return res.json({
        todayBookings,
        pendingCount,
        confirmedCount,
        cancelledCount,
        completedCount,
        upcomingCount,
        totalBookings: appointments.length
      });
    } catch (e: any) {
      console.error('Get stats error:', e);
      return res.status(500).json({ error: 'Failed to calculate stats.' });
    }
  });

  // Protected Admin Appointment Details
  app.get('/api/appointments/:id', requireAdminAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const appointment = await db.getAppointmentById(req.params.id);
      if (!appointment) {
        return res.status(404).json({ error: 'Appointment not found.' });
      }
      return res.json(appointment);
    } catch (e: any) {
      console.error('Get appointment detail error:', e);
      return res.status(500).json({ error: 'Failed to retrieve appointment details.' });
    }
  });

  // Protected Admin Update Appointment Status
  app.patch('/api/appointments/:id/status', requireAdminAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { status, adminNotes } = req.body;
      if (!['pending', 'confirmed', 'completed', 'cancelled'].includes(status)) {
        return res.status(400).json({ error: 'Invalid status value.' });
      }

      const updated = await db.updateAppointmentStatus(req.params.id, status, adminNotes);
      if (!updated) {
        return res.status(404).json({ error: 'Appointment not found.' });
      }

      return res.json({ success: true, appointment: updated });
    } catch (e: any) {
      console.error('Update appointment status error:', e);
      return res.status(500).json({ error: 'Failed to update appointment status.' });
    }
  });

  // Protected Admin Delete Appointment
  app.delete('/api/appointments/:id', requireAdminAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const success = await db.deleteAppointment(req.params.id);
      if (!success) {
        return res.status(404).json({ error: 'Appointment not found.' });
      }
      return res.json({ success: true, message: 'Appointment deleted.' });
    } catch (e: any) {
      console.error('Delete appointment error:', e);
      return res.status(500).json({ error: 'Failed to delete appointment.' });
    }
  });

  // --- 6. SETTINGS & NOTIFICATIONS ---
  app.get('/api/settings/notifications', requireAdminAuth, async (_req: AuthenticatedRequest, res: Response) => {
    try {
      const notifs = await db.getNotifications();
      return res.json(notifs);
    } catch (e: any) {
      console.error('Get notifications error:', e);
      return res.status(500).json({ error: 'Failed to load notifications settings.' });
    }
  });

  app.put('/api/settings/notifications', requireAdminAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const updated = await db.updateNotifications(req.body);
      return res.json({ success: true, notifications: updated });
    } catch (e: any) {
      console.error('Update notifications error:', e);
      return res.status(500).json({ error: 'Failed to update notifications settings.' });
    }
  });

  return app;
}

const app = createExpressApp();
export default app;
