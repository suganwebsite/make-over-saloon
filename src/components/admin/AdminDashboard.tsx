import { useState, useEffect, FormEvent } from 'react';
import { 
  LayoutDashboard, Calendar, Scissors, Settings, LogOut, ExternalLink, 
  Search, Phone, MessageCircle, CheckCircle, Clock, XCircle, 
  Plus, AlertCircle, RefreshCw, ChevronRight, User, Sparkles, Filter, 
  CalendarDays, CheckSquare, ShieldCheck
} from 'lucide-react';
import { Appointment, AdminStats, AppointmentStatus, ServiceItem } from '../../types';
import { api, authStorage, AdminUserSession } from '../../services/api';
import { AppointmentDetailSheet } from './AppointmentDetailSheet';
import { ServicesTab } from './ServicesTab';
import { AvailabilityTab } from './AvailabilityTab';

interface AdminDashboardProps {
  currentUser: AdminUserSession;
  onLogout: () => void;
  onViewWebsite: () => void;
}

export function AdminDashboard({ currentUser, onLogout, onViewWebsite }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'appointments' | 'services' | 'settings'>('overview');
  
  // Dashboard data
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Filters for Appointments tab
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedView, setSelectedView] = useState<'today' | 'upcoming' | 'past' | 'all'>('today');
  const [customDate, setCustomDate] = useState<string>('');
  const [viewMode, setViewMode] = useState<'cards' | 'agenda'>('cards');

  // Selected appointment for detail bottom sheet
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);

  // Walk-in / quick booking modal
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [walkinName, setWalkinName] = useState('');
  const [walkinPhone, setWalkinPhone] = useState('');
  const [walkinServiceId, setWalkinServiceId] = useState('');
  const [walkinDate, setWalkinDate] = useState(new Date().toISOString().split('T')[0]);
  const [walkinTime, setWalkinTime] = useState('11:00 AM');
  const [walkinMsg, setWalkinMsg] = useState('');
  const [walkinSaving, setWalkinSaving] = useState(false);

  const loadDashboardData = async () => {
    try {
      const [statsData, aptData, srvData] = await Promise.all([
        api.getAdminStats(),
        api.getAppointments({
          search: searchTerm,
          status: selectedStatus,
          date: customDate,
          view: customDate ? undefined : selectedView
        }),
        api.getServices(true)
      ]);
      setStats(statsData);
      setAppointments(aptData);
      setServices(srvData);
      if (srvData.length > 0 && !walkinServiceId) {
        setWalkinServiceId(srvData[0].id);
      }
    } catch (err) {
      console.error('Error loading dashboard data', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, [selectedStatus, selectedView, customDate, searchTerm]);

  const handleRefresh = () => {
    setRefreshing(true);
    loadDashboardData();
  };

  const handleStatusChange = async (id: string, newStatus: AppointmentStatus, notes?: string) => {
    try {
      const updated = await api.updateAppointmentStatus(id, newStatus, notes);
      setAppointments(prev => prev.map(a => (a.id === id ? updated : a)));
      if (selectedAppointment && selectedAppointment.id === id) {
        setSelectedAppointment(updated);
      }
      // Refresh stats
      const newStats = await api.getAdminStats();
      setStats(newStats);
    } catch (err) {
      alert('Failed to update status');
    }
  };

  const handleDeleteAppointment = async (id: string) => {
    try {
      await api.deleteAppointment(id);
      setAppointments(prev => prev.filter(a => a.id !== id));
      const newStats = await api.getAdminStats();
      setStats(newStats);
    } catch (err) {
      alert('Failed to delete appointment');
    }
  };

  const handleCreateWalkin = async (e: FormEvent) => {
    e.preventDefault();
    if (!walkinName || !walkinPhone || !walkinServiceId) {
      alert('Please fill customer name, phone, and select a service.');
      return;
    }

    setWalkinSaving(true);
    try {
      const result = await api.bookAppointment({
        fullName: walkinName,
        phone: walkinPhone,
        serviceId: walkinServiceId,
        preferredDate: walkinDate,
        preferredTime: walkinTime,
        message: walkinMsg ? `[Walk-in Booking] ${walkinMsg}` : '[Walk-in / Phone Booking]'
      });

      // Automatically confirm if owner created it
      if (result.appointment) {
        await api.updateAppointmentStatus(result.appointment.id, 'confirmed');
      }

      setIsAddModalOpen(false);
      setWalkinName('');
      setWalkinPhone('');
      setWalkinMsg('');
      loadDashboardData();
      alert('New appointment added and confirmed!');
    } catch (err: any) {
      alert(err.message || 'Failed to create booking');
    } finally {
      setWalkinSaving(false);
    }
  };

  const todayStr = new Date().toISOString().split('T')[0];
  const todayAppointments = appointments.filter(a => a.date === todayStr);
  const pendingAppointments = appointments.filter(a => a.status === 'pending');

  return (
    <div className="min-h-screen bg-[#0F0F12] text-zinc-100 flex flex-col md:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 bg-[#141418] border-r border-white/10 flex-col justify-between p-4 shrink-0">
        <div className="space-y-6">
          {/* Logo & Brand */}
          <div className="flex items-center gap-3 px-2 py-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#D4AF37] to-[#8C6D1F] flex items-center justify-center text-[#121214] font-bold shadow-md">
              <Scissors className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-serif text-base font-bold text-white tracking-wide leading-tight">
                Make Over
              </h1>
              <p className="text-[10px] text-[#D4AF37] font-semibold tracking-wider uppercase">
                Owner Dashboard
              </p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1">
            <button
              onClick={() => setActiveTab('overview')}
              className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                activeTab === 'overview'
                  ? 'bg-[#D4AF37] text-[#121214] shadow-md'
                  : 'text-zinc-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Dashboard</span>
              {stats && stats.pendingCount > 0 && (
                <span className={`ml-auto px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  activeTab === 'overview' ? 'bg-[#121214] text-[#D4AF37]' : 'bg-amber-500 text-black'
                }`}>
                  {stats.pendingCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('appointments')}
              className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                activeTab === 'appointments'
                  ? 'bg-[#D4AF37] text-[#121214] shadow-md'
                  : 'text-zinc-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Calendar className="w-4 h-4" />
              <span>Appointments</span>
            </button>

            <button
              onClick={() => setActiveTab('services')}
              className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                activeTab === 'services'
                  ? 'bg-[#D4AF37] text-[#121214] shadow-md'
                  : 'text-zinc-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Scissors className="w-4 h-4" />
              <span>Services</span>
            </button>

            <button
              onClick={() => setActiveTab('settings')}
              className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                activeTab === 'settings'
                  ? 'bg-[#D4AF37] text-[#121214] shadow-md'
                  : 'text-zinc-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Settings className="w-4 h-4" />
              <span>Settings</span>
            </button>
          </nav>
        </div>

        {/* User & Logout section */}
        <div className="pt-4 border-t border-white/10 space-y-2">
          <button
            onClick={onViewWebsite}
            className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-zinc-400 hover:text-[#D4AF37] hover:bg-white/5 rounded-xl transition-colors cursor-pointer"
          >
            <ExternalLink className="w-4 h-4" />
            <span>View Public Website</span>
          </button>

          <button
            onClick={onLogout}
            id="admin-logout-desktop-btn"
            className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 rounded-xl transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 pb-20 md:pb-8">
        {/* Top Header Bar for Mobile & Desktop */}
        <header className="sticky top-0 z-30 bg-[#141418]/95 backdrop-blur-md border-b border-white/10 px-4 py-3 sm:px-6 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="md:hidden w-8 h-8 rounded-lg bg-[#D4AF37] flex items-center justify-center text-[#121214] font-bold">
              <Scissors className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-bold text-sm sm:text-base text-white leading-tight">
                Make Over Family Salon
              </h2>
              <p className="text-[11px] text-[#D4AF37] flex items-center gap-1 font-medium">
                <ShieldCheck className="w-3 h-3" />
                Logged in as Owner
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white transition-colors cursor-pointer"
              title="Refresh Data"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin text-[#D4AF37]' : ''}`} />
            </button>

            <button
              onClick={() => setIsAddModalOpen(true)}
              id="quick-add-booking-btn"
              className="py-2 px-3 sm:px-3.5 rounded-xl bg-[#D4AF37] hover:bg-[#E5BE4A] text-[#121214] font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Add Booking</span>
              <span className="sm:hidden">New</span>
            </button>

            <button
              onClick={onLogout}
              id="mobile-logout-btn"
              className="md:hidden p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 cursor-pointer"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Tab Content Container */}
        <main className="p-4 sm:p-6 max-w-6xl w-full mx-auto flex-1">
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Quick Stats Grid (Large Mobile-Friendly Cards) */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                {/* Today's Bookings */}
                <div
                  onClick={() => {
                    setSelectedView('today');
                    setActiveTab('appointments');
                  }}
                  className="bg-[#18181C] border border-white/10 rounded-2xl p-4 sm:p-5 hover:border-[#D4AF37]/50 transition-all cursor-pointer group shadow-md"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                      Today's Bookings
                    </span>
                    <span className="text-xl">📅</span>
                  </div>
                  <div className="mt-2 text-2xl sm:text-3xl font-serif font-bold text-white group-hover:text-[#D4AF37] transition-colors">
                    {stats?.todayBookings ?? 0}
                  </div>
                  <span className="text-[11px] text-[#D4AF37] font-semibold flex items-center gap-1 mt-1">
                    View schedule <ChevronRight className="w-3 h-3" />
                  </span>
                </div>

                {/* Pending Requests */}
                <div
                  onClick={() => {
                    setSelectedStatus('pending');
                    setSelectedView('all');
                    setActiveTab('appointments');
                  }}
                  className={`border rounded-2xl p-4 sm:p-5 transition-all cursor-pointer group shadow-md ${
                    (stats?.pendingCount ?? 0) > 0
                      ? 'bg-amber-500/10 border-amber-500/30 hover:border-amber-400'
                      : 'bg-[#18181C] border-white/10 hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                      Pending Approvals
                    </span>
                    <span className="text-xl">⏳</span>
                  </div>
                  <div className="mt-2 text-2xl sm:text-3xl font-serif font-bold text-amber-300">
                    {stats?.pendingCount ?? 0}
                  </div>
                  <span className="text-[11px] text-amber-400 font-semibold flex items-center gap-1 mt-1">
                    {(stats?.pendingCount ?? 0) > 0 ? 'Requires attention' : 'All clear'} <ChevronRight className="w-3 h-3" />
                  </span>
                </div>

                {/* Confirmed Appointments */}
                <div
                  onClick={() => {
                    setSelectedStatus('confirmed');
                    setActiveTab('appointments');
                  }}
                  className="bg-[#18181C] border border-white/10 rounded-2xl p-4 sm:p-5 hover:border-emerald-500/50 transition-all cursor-pointer group shadow-md"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                      Confirmed
                    </span>
                    <span className="text-xl">✅</span>
                  </div>
                  <div className="mt-2 text-2xl sm:text-3xl font-serif font-bold text-emerald-400">
                    {stats?.confirmedCount ?? 0}
                  </div>
                  <span className="text-[11px] text-zinc-400 font-semibold flex items-center gap-1 mt-1">
                    Upcoming ready <ChevronRight className="w-3 h-3" />
                  </span>
                </div>

                {/* Cancelled */}
                <div
                  onClick={() => {
                    setSelectedStatus('cancelled');
                    setActiveTab('appointments');
                  }}
                  className="bg-[#18181C] border border-white/10 rounded-2xl p-4 sm:p-5 hover:border-rose-500/50 transition-all cursor-pointer group shadow-md"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                      Cancelled
                    </span>
                    <span className="text-xl">❌</span>
                  </div>
                  <div className="mt-2 text-2xl sm:text-3xl font-serif font-bold text-rose-400">
                    {stats?.cancelledCount ?? 0}
                  </div>
                  <span className="text-[11px] text-zinc-500 font-semibold flex items-center gap-1 mt-1">
                    Total cancelled <ChevronRight className="w-3 h-3" />
                  </span>
                </div>
              </div>

              {/* Pending Bookings Urgent Alert Box */}
              {pendingAppointments.length > 0 && (
                <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 sm:p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-amber-300 font-bold text-sm">
                      <AlertCircle className="w-5 h-5 shrink-0" />
                      <span>{pendingAppointments.length} New Customer Appointment Request(s)</span>
                    </div>
                    <button
                      onClick={() => {
                        setSelectedStatus('pending');
                        setActiveTab('appointments');
                      }}
                      className="text-xs font-bold text-amber-300 hover:underline cursor-pointer"
                    >
                      View All
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {pendingAppointments.slice(0, 2).map(apt => (
                      <div
                        key={apt.id}
                        onClick={() => setSelectedAppointment(apt)}
                        className="bg-[#141418] border border-amber-500/20 rounded-xl p-3.5 flex items-center justify-between cursor-pointer hover:border-amber-400 transition-colors"
                      >
                        <div>
                          <p className="font-bold text-white text-sm">{apt.customerName}</p>
                          <p className="text-xs text-zinc-400">{apt.serviceName}</p>
                          <p className="text-[11px] text-amber-300 mt-1">
                            📅 {apt.date} at {apt.time}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleStatusChange(apt.id, 'confirmed');
                            }}
                            className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#121214] text-xs font-bold cursor-pointer"
                          >
                            Confirm
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Today's Appointments Section */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-serif text-lg sm:text-xl font-bold text-white">
                      Today's Schedule ({todayAppointments.length})
                    </h3>
                    <p className="text-xs text-zinc-400">
                      All booked client appointments for today in Tilak Nagar
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setSelectedView('today');
                      setActiveTab('appointments');
                    }}
                    className="text-xs text-[#D4AF37] font-semibold hover:underline cursor-pointer"
                  >
                    Manage Full List
                  </button>
                </div>

                {todayAppointments.length === 0 ? (
                  <div className="bg-[#18181C] border border-white/5 rounded-2xl p-8 text-center space-y-3">
                    <CalendarDays className="w-10 h-10 text-zinc-500 mx-auto" />
                    <p className="text-sm text-zinc-300 font-semibold">No appointments scheduled for today yet.</p>
                    <button
                      onClick={() => setIsAddModalOpen(true)}
                      className="px-4 py-2 rounded-xl bg-[#D4AF37] text-[#121214] text-xs font-bold cursor-pointer"
                    >
                      Book Walk-in Customer
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {todayAppointments.map(apt => (
                      <div
                        key={apt.id}
                        onClick={() => setSelectedAppointment(apt)}
                        className="bg-[#18181C] border border-white/10 hover:border-[#D4AF37]/50 rounded-2xl p-4 transition-all cursor-pointer flex flex-col justify-between space-y-3 shadow-sm"
                      >
                        <div>
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="text-xs font-bold text-[#D4AF37] flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5" />
                              {apt.time}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                apt.status === 'confirmed'
                                  ? 'bg-emerald-500/20 text-emerald-400'
                                  : apt.status === 'pending'
                                  ? 'bg-amber-500/20 text-amber-300'
                                  : apt.status === 'completed'
                                  ? 'bg-sky-500/20 text-sky-400'
                                  : 'bg-rose-500/20 text-rose-400'
                              }`}
                            >
                              {apt.status}
                            </span>
                          </div>

                          <h4 className="font-bold text-white text-base">
                            {apt.customerName}
                          </h4>
                          <p className="text-xs text-zinc-400 font-medium">
                            {apt.serviceName}
                          </p>
                          <p className="text-[11px] text-zinc-500 font-mono mt-1">
                            +91 {apt.phone}
                          </p>
                        </div>

                        {/* Fast Actions */}
                        <div className="pt-3 border-t border-white/5 flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <a
                              href={`tel:${apt.phone}`}
                              onClick={(e) => e.stopPropagation()}
                              className="p-2 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 text-xs font-bold"
                              title="Call"
                            >
                              <Phone className="w-3.5 h-3.5" />
                            </a>
                            <a
                              href={`https://wa.me/91${apt.phone.replace(/\D/g, '')}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="p-2 rounded-lg bg-[#25D366]/15 hover:bg-[#25D366]/25 text-[#25D366] text-xs font-bold"
                              title="WhatsApp"
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
                            </a>
                          </div>

                          <span className="text-[11px] font-semibold text-zinc-400 flex items-center gap-0.5">
                            Details <ChevronRight className="w-3 h-3" />
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: APPOINTMENTS & CALENDAR */}
          {activeTab === 'appointments' && (
            <div className="space-y-5">
              {/* Header */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div>
                  <h2 className="font-serif text-xl sm:text-2xl font-bold text-white">
                    Appointments Management
                  </h2>
                  <p className="text-xs text-zinc-400">
                    Search, filter, confirm, and update customer bookings
                  </p>
                </div>

                {/* View Switch (Cards vs Agenda) */}
                <div className="flex items-center bg-[#18181C] border border-white/10 rounded-xl p-1">
                  <button
                    onClick={() => setViewMode('cards')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      viewMode === 'cards' ? 'bg-[#D4AF37] text-[#121214]' : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    Cards List
                  </button>
                  <button
                    onClick={() => setViewMode('agenda')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      viewMode === 'agenda' ? 'bg-[#D4AF37] text-[#121214]' : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    Day Agenda
                  </button>
                </div>
              </div>

              {/* Search & Date Controls */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                {/* Search */}
                <div className="sm:col-span-6 relative">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search by customer name or phone..."
                    className="w-full bg-[#18181C] border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-xs sm:text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>

                {/* Date Picker Filter */}
                <div className="sm:col-span-6 flex gap-2">
                  <input
                    type="date"
                    value={customDate}
                    onChange={(e) => setCustomDate(e.target.value)}
                    className="flex-1 bg-[#18181C] border border-white/10 rounded-xl px-3 py-2 text-xs sm:text-sm text-white focus:outline-none focus:border-[#D4AF37]"
                  />
                  {customDate && (
                    <button
                      onClick={() => setCustomDate('')}
                      className="px-3 py-2 rounded-xl bg-white/10 text-xs font-semibold text-zinc-300 hover:text-white"
                    >
                      Clear Date
                    </button>
                  )}
                </div>
              </div>

              {/* Segmented Timeline Filters */}
              {!customDate && (
                <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
                  {(['today', 'upcoming', 'past', 'all'] as const).map(view => (
                    <button
                      key={view}
                      onClick={() => setSelectedView(view)}
                      className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap cursor-pointer ${
                        selectedView === view
                          ? 'bg-[#D4AF37] text-[#121214]'
                          : 'bg-[#18181C] text-zinc-400 hover:text-white border border-white/5'
                      }`}
                    >
                      {view === 'today' ? "Today's Bookings" : view === 'upcoming' ? 'Upcoming' : view === 'past' ? 'Past History' : 'All Bookings'}
                    </button>
                  ))}
                </div>
              )}

              {/* Status Filter Pills */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
                {[
                  { id: 'all', label: 'All Status' },
                  { id: 'pending', label: '🟡 Pending' },
                  { id: 'confirmed', label: '🟢 Confirmed' },
                  { id: 'completed', label: '🔵 Completed' },
                  { id: 'cancelled', label: '🔴 Cancelled' }
                ].map(s => (
                  <button
                    key={s.id}
                    onClick={() => setSelectedStatus(s.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                      selectedStatus === s.id
                        ? 'bg-white/20 text-white font-bold ring-1 ring-white/30'
                        : 'bg-[#18181C] text-zinc-400 hover:text-white border border-white/5'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>

              {/* Appointments List Output */}
              {loading ? (
                <div className="text-center py-12 text-zinc-500 text-xs">
                  Loading appointments...
                </div>
              ) : appointments.length === 0 ? (
                <div className="bg-[#18181C] rounded-2xl border border-white/5 p-8 text-center space-y-3">
                  <Calendar className="w-10 h-10 text-zinc-500 mx-auto" />
                  <p className="text-sm font-semibold text-zinc-300">No matching appointments found.</p>
                  <button
                    onClick={() => {
                      setSearchTerm('');
                      setSelectedStatus('all');
                      setCustomDate('');
                      setSelectedView('all');
                    }}
                    className="px-4 py-2 rounded-xl bg-white/10 text-xs font-bold text-white hover:bg-white/20"
                  >
                    Reset All Filters
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {appointments.map(apt => (
                    <div
                      key={apt.id}
                      onClick={() => setSelectedAppointment(apt)}
                      className="bg-[#18181C] border border-white/10 hover:border-[#D4AF37]/50 rounded-2xl p-4 sm:p-5 transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm"
                    >
                      {/* Left info */}
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-white text-base">
                            {apt.customerName}
                          </span>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                              apt.status === 'confirmed'
                                ? 'bg-emerald-500/20 text-emerald-400'
                                : apt.status === 'pending'
                                ? 'bg-amber-500/20 text-amber-300'
                                : apt.status === 'completed'
                                ? 'bg-sky-500/20 text-sky-400'
                                : 'bg-rose-500/20 text-rose-400'
                            }`}
                          >
                            {apt.status}
                          </span>
                        </div>

                        <p className="text-xs text-zinc-300 font-medium">
                          {apt.serviceName}
                        </p>

                        <div className="flex items-center gap-4 text-xs text-zinc-400 pt-1 flex-wrap">
                          <span className="flex items-center gap-1.5 text-zinc-300">
                            <Calendar className="w-3.5 h-3.5 text-[#D4AF37]" />
                            {apt.date}
                          </span>
                          <span className="flex items-center gap-1.5 text-[#D4AF37] font-semibold">
                            <Clock className="w-3.5 h-3.5" />
                            {apt.time}
                          </span>
                          <span className="text-zinc-500 font-mono">
                            +91 {apt.phone}
                          </span>
                        </div>

                        {apt.message && (
                          <p className="text-[11px] text-zinc-400 italic bg-white/5 px-2 py-1 rounded-lg mt-1 inline-block">
                            "{apt.message}"
                          </p>
                        )}
                      </div>

                      {/* Right quick buttons */}
                      <div className="flex items-center gap-2 shrink-0 border-t sm:border-t-0 pt-2 sm:pt-0 border-white/5">
                        <a
                          href={`tel:${apt.phone}`}
                          onClick={(e) => e.stopPropagation()}
                          className="p-2.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 text-xs font-bold flex items-center gap-1"
                          title="Call Customer"
                        >
                          <Phone className="w-4 h-4" />
                        </a>

                        <a
                          href={`https://wa.me/91${apt.phone.replace(/\D/g, '')}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="p-2.5 rounded-xl bg-[#25D366]/15 hover:bg-[#25D366]/25 text-[#25D366] text-xs font-bold flex items-center gap-1"
                          title="WhatsApp Customer"
                        >
                          <MessageCircle className="w-4 h-4" />
                        </a>

                        {apt.status === 'pending' && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleStatusChange(apt.id, 'confirmed');
                            }}
                            className="px-3.5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#121214] text-xs font-bold cursor-pointer"
                          >
                            Confirm
                          </button>
                        )}

                        <button
                          onClick={() => setSelectedAppointment(apt)}
                          className="px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold cursor-pointer"
                        >
                          Manage
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: SERVICES */}
          {activeTab === 'services' && <ServicesTab />}

          {/* TAB 4: SETTINGS & AVAILABILITY */}
          {activeTab === 'settings' && <AvailabilityTab />}
        </main>
      </div>

      {/* MOBILE BOTTOM NAVIGATION BAR (Thumb-friendly for smartphone operation) */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#141418]/98 backdrop-blur-lg border-t border-white/10 px-2 py-1.5 flex items-center justify-around shadow-2xl">
        <button
          onClick={() => setActiveTab('overview')}
          id="mobile-tab-dashboard"
          className={`flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-all cursor-pointer ${
            activeTab === 'overview' ? 'text-[#D4AF37]' : 'text-zinc-400'
          }`}
        >
          <div className="relative">
            <LayoutDashboard className="w-5 h-5" />
            {stats && stats.pendingCount > 0 && (
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-amber-500 rounded-full animate-pulse" />
            )}
          </div>
          <span className="text-[10px] font-bold mt-1 uppercase tracking-wider">Dashboard</span>
        </button>

        <button
          onClick={() => setActiveTab('appointments')}
          id="mobile-tab-appointments"
          className={`flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-all cursor-pointer ${
            activeTab === 'appointments' ? 'text-[#D4AF37]' : 'text-zinc-400'
          }`}
        >
          <Calendar className="w-5 h-5" />
          <span className="text-[10px] font-bold mt-1 uppercase tracking-wider">Bookings</span>
        </button>

        <button
          onClick={() => setActiveTab('services')}
          id="mobile-tab-services"
          className={`flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-all cursor-pointer ${
            activeTab === 'services' ? 'text-[#D4AF37]' : 'text-zinc-400'
          }`}
        >
          <Scissors className="w-5 h-5" />
          <span className="text-[10px] font-bold mt-1 uppercase tracking-wider">Services</span>
        </button>

        <button
          onClick={() => setActiveTab('settings')}
          id="mobile-tab-settings"
          className={`flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-all cursor-pointer ${
            activeTab === 'settings' ? 'text-[#D4AF37]' : 'text-zinc-400'
          }`}
        >
          <Settings className="w-5 h-5" />
          <span className="text-[10px] font-bold mt-1 uppercase tracking-wider">Settings</span>
        </button>
      </div>

      {/* Appointment Detail Bottom Sheet / Modal */}
      <AppointmentDetailSheet
        appointment={selectedAppointment}
        onClose={() => setSelectedAppointment(null)}
        onStatusChange={handleStatusChange}
        onDelete={handleDeleteAppointment}
      />

      {/* Quick Add Walk-in Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#18181C] border border-white/10 rounded-2xl max-w-md w-full p-5 sm:p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="font-serif text-lg font-bold text-white">
                Book Walk-in / Phone Client
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleCreateWalkin} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-zinc-300 mb-1">Customer Full Name *</label>
                <input
                  type="text"
                  required
                  value={walkinName}
                  onChange={(e) => setWalkinName(e.target.value)}
                  placeholder="e.g. Ramesh Gupta"
                  className="w-full bg-[#121214] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
                />
              </div>

              <div>
                <label className="block font-semibold text-zinc-300 mb-1">Customer Phone Number *</label>
                <input
                  type="tel"
                  required
                  value={walkinPhone}
                  onChange={(e) => setWalkinPhone(e.target.value)}
                  placeholder="e.g. 9820123456"
                  className="w-full bg-[#121214] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
                />
              </div>

              <div>
                <label className="block font-semibold text-zinc-300 mb-1">Select Service *</label>
                <select
                  value={walkinServiceId}
                  onChange={(e) => setWalkinServiceId(e.target.value)}
                  className="w-full bg-[#121214] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
                >
                  {services.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.name} {s.price ? `(₹${s.price})` : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-zinc-300 mb-1">Date *</label>
                  <input
                    type="date"
                    required
                    value={walkinDate}
                    onChange={(e) => setWalkinDate(e.target.value)}
                    className="w-full bg-[#121214] border border-white/10 rounded-xl px-3 py-2 text-sm text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-zinc-300 mb-1">Time Slot *</label>
                  <input
                    type="text"
                    required
                    value={walkinTime}
                    onChange={(e) => setWalkinTime(e.target.value)}
                    placeholder="11:00 AM"
                    className="w-full bg-[#121214] border border-white/10 rounded-xl px-3 py-2 text-sm text-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-zinc-300 mb-1">Notes / Preferences</label>
                <input
                  type="text"
                  value={walkinMsg}
                  onChange={(e) => setWalkinMsg(e.target.value)}
                  placeholder="e.g. Walk-in customer seated in Chair 2"
                  className="w-full bg-[#121214] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-white/10 text-xs font-semibold text-zinc-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={walkinSaving}
                  className="px-5 py-2.5 rounded-xl bg-[#D4AF37] text-xs font-bold text-[#121214] shadow-md"
                >
                  {walkinSaving ? 'Saving...' : 'Confirm Appointment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
