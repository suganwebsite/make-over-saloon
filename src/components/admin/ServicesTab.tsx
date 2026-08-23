import { useState, useEffect, FormEvent } from 'react';
import { Plus, Edit2, Trash2, Eye, EyeOff, Check, X, Sparkles, Tag, Clock, IndianRupee, Image as ImageIcon } from 'lucide-react';
import { ServiceItem } from '../../types';
import { api } from '../../services/api';

export function ServicesTab() {
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'hair' | 'beauty' | 'family'>('all');
  
  // Modal states
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<Partial<ServiceItem> | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [modalError, setModalError] = useState('');

  const loadServices = async () => {
    setLoading(true);
    try {
      const data = await api.getServices(true); // include disabled
      setServices(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadServices();
  }, []);

  const handleToggleEnabled = async (service: ServiceItem) => {
    try {
      const newEnabled = !service.enabled;
      await api.updateService(service.id, { enabled: newEnabled });
      setServices(prev =>
        prev.map(s => (s.id === service.id ? { ...s, enabled: newEnabled } : s))
      );
    } catch (err) {
      alert('Failed to update service status');
    }
  };

  const handleOpenAdd = () => {
    setEditingService({
      name: '',
      category: 'hair',
      description: '',
      price: undefined,
      durationMinutes: 30,
      duration: '30 mins',
      imageUrl: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=600&q=80',
      popular: false,
      enabled: true
    });
    setModalError('');
    setIsEditModalOpen(true);
  };

  const handleOpenEdit = (service: ServiceItem) => {
    setEditingService({ ...service });
    setModalError('');
    setIsEditModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this service?')) {
      try {
        await api.deleteService(id);
        setServices(prev => prev.filter(s => s.id !== id));
      } catch (err) {
        alert('Failed to delete service');
      }
    }
  };

  const handleSaveService = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingService?.name || !editingService?.description || !editingService?.category) {
      setModalError('Please enter service name, category, and description.');
      return;
    }

    setIsSaving(true);
    setModalError('');

    try {
      if (editingService.id) {
        // Update existing
        const updated = await api.updateService(editingService.id, editingService);
        setServices(prev => prev.map(s => (s.id === updated.id ? updated : s)));
      } else {
        // Create new
        const created = await api.addService(editingService);
        setServices(prev => [...prev, created]);
      }
      setIsEditModalOpen(false);
      setEditingService(null);
    } catch (err: any) {
      setModalError(err.message || 'Failed to save service');
    } finally {
      setIsSaving(false);
    }
  };

  const filteredServices = services.filter(s =>
    selectedCategory === 'all' ? true : s.category === selectedCategory
  );

  return (
    <div className="space-y-6">
      {/* Header & Add Button */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-xl sm:text-2xl font-bold text-white">
            Manage Salon Services
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Add new treatments, edit pricing, or toggle visibility on the public booking page.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          id="add-new-service-btn"
          className="w-full sm:w-auto py-3 px-4 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B38F24] hover:from-[#E5BE4A] hover:to-[#C29D2E] text-[#121214] font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-[#D4AF37]/20 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add New Service
        </button>
      </div>

      {/* Category Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {(['all', 'hair', 'beauty', 'family'] as const).map(cat => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap cursor-pointer ${
              selectedCategory === cat
                ? 'bg-[#D4AF37] text-[#121214]'
                : 'bg-[#18181C] text-zinc-400 hover:text-white border border-white/5'
            }`}
          >
            {cat === 'all' ? 'All Services' : cat === 'hair' ? 'Hair & Beard' : cat === 'beauty' ? 'Beauty & Skin' : 'Family & Kids'}
          </button>
        ))}
      </div>

      {/* Public Pricing Notice */}
      <div className="p-3 bg-white/5 border border-white/10 rounded-xl text-xs text-zinc-300 flex items-center gap-2">
        <Sparkles className="w-4 h-4 text-[#D4AF37] shrink-0" />
        <span>
          <strong>Note on Pricing:</strong> Prices only appear on the public website if you explicitly enter an amount. If left blank, it shows "Price on Consultation".
        </span>
      </div>

      {/* Services List Grid */}
      {loading ? (
        <div className="text-center py-12 text-zinc-500 text-xs">
          Loading salon services...
        </div>
      ) : filteredServices.length === 0 ? (
        <div className="text-center py-12 bg-[#18181C] rounded-2xl border border-white/5 p-6">
          <p className="text-sm font-semibold text-zinc-300">No services found in this category.</p>
          <button
            onClick={handleOpenAdd}
            className="mt-3 px-4 py-2 rounded-xl bg-[#D4AF37] text-[#121214] text-xs font-bold"
          >
            Add First Service
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredServices.map(service => (
            <div
              key={service.id}
              className={`bg-[#18181C] border rounded-2xl p-4 sm:p-5 transition-all flex flex-col justify-between ${
                service.enabled !== false
                  ? 'border-white/10'
                  : 'border-white/5 opacity-60 bg-black/40'
              }`}
            >
              <div className="space-y-3">
                {/* Top Info row */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="px-2 py-0.5 rounded-md bg-[#D4AF37]/15 text-[#D4AF37] text-[10px] font-bold uppercase tracking-wider">
                        {service.category}
                      </span>
                      {service.popular && (
                        <span className="px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300 text-[10px] font-bold uppercase">
                          Popular
                        </span>
                      )}
                      {service.enabled === false && (
                        <span className="px-2 py-0.5 rounded-md bg-rose-500/20 text-rose-300 text-[10px] font-bold uppercase">
                          Disabled
                        </span>
                      )}
                    </div>
                    <h3 className="font-bold text-base text-white">
                      {service.name}
                    </h3>
                  </div>

                  {/* Thumbnail */}
                  {service.imageUrl && (
                    <img
                      src={service.imageUrl}
                      alt={service.name}
                      className="w-14 h-14 rounded-xl object-cover border border-white/10 shrink-0"
                    />
                  )}
                </div>

                <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">
                  {service.description}
                </p>

                {/* Duration & Price */}
                <div className="flex items-center gap-4 text-xs font-semibold text-zinc-300 pt-1">
                  <div className="flex items-center gap-1.5 text-zinc-400">
                    <Clock className="w-3.5 h-3.5 text-[#D4AF37]" />
                    <span>{service.duration || `${service.durationMinutes || 30} mins`}</span>
                  </div>
                  <div className="flex items-center gap-1 text-white">
                    <IndianRupee className="w-3.5 h-3.5 text-[#D4AF37]" />
                    <span>{service.price ? `₹${service.price}` : 'Price on request'}</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons Row */}
              <div className="pt-4 mt-3 border-t border-white/10 flex items-center justify-between gap-2">
                {/* Enable/Disable Toggle */}
                <button
                  type="button"
                  onClick={() => handleToggleEnabled(service)}
                  className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                    service.enabled !== false
                      ? 'bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25 border border-emerald-500/30'
                      : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'
                  }`}
                  title={service.enabled !== false ? 'Click to Disable' : 'Click to Enable'}
                >
                  {service.enabled !== false ? (
                    <>
                      <Eye className="w-3.5 h-3.5" />
                      <span>Active</span>
                    </>
                  ) : (
                    <>
                      <EyeOff className="w-3.5 h-3.5" />
                      <span>Hidden</span>
                    </>
                  )}
                </button>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleOpenEdit(service)}
                    className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-zinc-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Edit</span>
                  </button>

                  <button
                    onClick={() => handleDelete(service.id)}
                    className="p-2.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-xs font-bold flex items-center gap-1 cursor-pointer"
                    title="Delete Service"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Service Modal */}
      {isEditModalOpen && editingService && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-[#18181C] border border-white/10 rounded-2xl max-w-lg w-full p-5 sm:p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="font-serif text-lg font-bold text-white">
                {editingService.id ? 'Edit Salon Service' : 'Add New Service'}
              </h3>
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {modalError && (
              <p className="text-xs text-red-400 bg-red-500/10 p-2.5 rounded-lg">
                {modalError}
              </p>
            )}

            <form onSubmit={handleSaveService} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-zinc-300 mb-1">
                  Service Name *
                </label>
                <input
                  type="text"
                  required
                  value={editingService.name || ''}
                  onChange={(e) => setEditingService({ ...editingService, name: e.target.value })}
                  placeholder="e.g. Keratin & Hair Smoothening"
                  className="w-full bg-[#121214] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-zinc-300 mb-1">
                    Category *
                  </label>
                  <select
                    value={editingService.category || 'hair'}
                    onChange={(e) => setEditingService({ ...editingService, category: e.target.value as any })}
                    className="w-full bg-[#121214] border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
                  >
                    <option value="hair">Hair & Beard</option>
                    <option value="beauty">Beauty & Grooming</option>
                    <option value="family">Family & Kids</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-zinc-300 mb-1">
                    Duration (Minutes)
                  </label>
                  <input
                    type="number"
                    min={5}
                    step={5}
                    value={editingService.durationMinutes || 30}
                    onChange={(e) => {
                      const mins = Number(e.target.value);
                      setEditingService({
                        ...editingService,
                        durationMinutes: mins,
                        duration: `${mins} mins`
                      });
                    }}
                    className="w-full bg-[#121214] border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-zinc-300 mb-1">
                    Price in INR (Optional)
                  </label>
                  <input
                    type="number"
                    min={0}
                    placeholder="e.g. 450"
                    value={editingService.price ?? ''}
                    onChange={(e) => setEditingService({ ...editingService, price: e.target.value ? Number(e.target.value) : undefined })}
                    className="w-full bg-[#121214] border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
                  />
                  <span className="text-[10px] text-zinc-500 mt-0.5 block">
                    Leave blank to show "Price on consultation"
                  </span>
                </div>

                <div>
                  <label className="block font-semibold text-zinc-300 mb-1">
                    Ideal For (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Men & Young Adults"
                    value={editingService.idealFor || ''}
                    onChange={(e) => setEditingService({ ...editingService, idealFor: e.target.value })}
                    className="w-full bg-[#121214] border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-zinc-300 mb-1">
                  Description *
                </label>
                <textarea
                  rows={2}
                  required
                  value={editingService.description || ''}
                  onChange={(e) => setEditingService({ ...editingService, description: e.target.value })}
                  placeholder="Describe the treatment, process, and finish..."
                  className="w-full bg-[#121214] border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
                />
              </div>

              <div>
                <label className="block font-semibold text-zinc-300 mb-1">
                  Image URL
                </label>
                <input
                  type="url"
                  value={editingService.imageUrl || ''}
                  onChange={(e) => setEditingService({ ...editingService, imageUrl: e.target.value })}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full bg-[#121214] border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
                />
              </div>

              <div className="flex items-center gap-6 pt-1">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingService.popular || false}
                    onChange={(e) => setEditingService({ ...editingService, popular: e.target.checked })}
                    className="rounded text-[#D4AF37] focus:ring-0"
                  />
                  <span className="text-zinc-300">Feature as "Popular / Trending"</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingService.enabled !== false}
                    onChange={(e) => setEditingService({ ...editingService, enabled: e.target.checked })}
                    className="rounded text-[#D4AF37] focus:ring-0"
                  />
                  <span className="text-zinc-300">Active on Public Booking</span>
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-white/10 text-xs font-semibold text-zinc-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2.5 rounded-xl bg-[#D4AF37] text-xs font-bold text-[#121214] shadow-md"
                >
                  {isSaving ? 'Saving...' : editingService.id ? 'Update Service' : 'Add Service'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
