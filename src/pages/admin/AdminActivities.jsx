import React, { useState } from 'react';
import { Plus, Edit3, Trash2, Ban, CheckCircle2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusBadge, Modal, ConfirmModal } from '../../components/common/UI';
import { formatCurrency } from '../../utils/formatters';

const EMPTY_ACTIVITY = {
  title: '',
  description: '',
  category: 'Temple Visit',
  date: '2026-11-28',
  time: '08:00 AM',
  duration: '2 hrs',
  venue: '',
  location: 'Model Town',
  price: 300,
  totalSeats: 10,
  mobilityRequirement: 'Wheelchair Friendly',
  accessibilityTagsText: 'Wheelchair Ramp, Seated Rest Stops',
  imageKey: 'temple',
  status: 'Published',
};

export function AdminActivities() {
  const { activities, saveActivity, deleteActivity, toggleActivityStatus } = useApp();
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_ACTIVITY);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const openCreate = () => {
    setForm(EMPTY_ACTIVITY);
    setFormOpen(true);
  };

  const openEdit = (act) => {
    setForm({
      ...act,
      accessibilityTagsText: (act.accessibilityTags || []).join(', '),
    });
    setFormOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const tags = form.accessibilityTagsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    saveActivity({
      ...form,
      price: Number(form.price),
      totalSeats: Number(form.totalSeats),
      accessibilityTags: tags,
    });
    setFormOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="ec-card p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-heading font-bold text-2xl text-ink">Activity Management</h2>
          <p className="text-sm text-ink-muted">
            Create, edit, publish, cancel, or remove group activities for seniors.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="ec-btn-primary text-sm">
          <Plus className="w-4 h-4" /> Create New Activity
        </button>
      </div>

      <div className="ec-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#F7F9F6] text-ink-muted text-xs uppercase border-b border-[#E3EBE6]">
              <tr>
                <th className="py-3.5 px-4">Activity</th>
                <th className="py-3.5 px-4">Date & Time</th>
                <th className="py-3.5 px-4">Venue</th>
                <th className="py-3.5 px-4">Price</th>
                <th className="py-3.5 px-4">Seats</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF4F1]">
              {activities.map((act) => (
                <tr key={act.id} className="hover:bg-[#FAFDFB]">
                  <td className="py-3.5 px-4">
                    <p className="font-bold text-ink">{act.title}</p>
                    <p className="text-xs text-ink-muted">{act.category} • {act.mobilityRequirement}</p>
                  </td>
                  <td className="py-3.5 px-4">
                    <p>{act.date}</p>
                    <p className="text-xs text-ink-muted">{act.time} ({act.duration})</p>
                  </td>
                  <td className="py-3.5 px-4 text-xs">{act.venue}</td>
                  <td className="py-3.5 px-4 font-bold text-primary">{formatCurrency(act.price)}</td>
                  <td className="py-3.5 px-4">{act.bookedSeats}/{act.totalSeats}</td>
                  <td className="py-3.5 px-4"><StatusBadge status={act.status} /></td>
                  <td className="py-3.5 px-4 text-right space-x-1.5 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => openEdit(act)}
                      className="p-2 rounded-lg border border-[#CBD8D1] hover:bg-primary-50 text-ink"
                      title="Edit activity"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleActivityStatus(act.id)}
                      className="p-2 rounded-lg border border-[#CBD8D1] hover:bg-[#FDF6E7] text-ink"
                      title={act.status === 'Published' ? 'Cancel activity' : 'Publish activity'}
                    >
                      {act.status === 'Published' ? (
                        <Ban className="w-4 h-4 text-accent-dark" />
                      ) : (
                        <CheckCircle2 className="w-4 h-4 text-primary" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(act)}
                      className="p-2 rounded-lg border border-danger/30 hover:bg-danger-light text-danger"
                      title="Delete activity"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit Activity Modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={form.id ? 'Edit Activity' : 'Create New Activity'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="ec-label">Activity Name *</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="ec-input"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="ec-label">Description *</label>
              <textarea
                rows={2}
                required
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="ec-input"
              />
            </div>
            <div>
              <label className="ec-label">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="ec-input"
              >
                <option>Temple Visit</option>
                <option>Park Walk</option>
                <option>Pottery Workshop</option>
                <option>Knitting Workshop</option>
                <option>Yoga Session</option>
                <option>Painting Workshop</option>
                <option>Cultural Events</option>
              </select>
            </div>
            <div>
              <label className="ec-label">Illustration Theme</label>
              <select
                value={form.imageKey}
                onChange={(e) => setForm({ ...form, imageKey: e.target.value })}
                className="ec-input"
              >
                <option value="temple">Temple</option>
                <option value="park">Park Walk</option>
                <option value="pottery">Pottery</option>
                <option value="knitting">Knitting</option>
                <option value="yoga">Yoga</option>
                <option value="painting">Painting</option>
                <option value="cultural">Cultural Event</option>
                <option value="museum">Museum Tour</option>
              </select>
            </div>
            <div>
              <label className="ec-label">Date *</label>
              <input
                type="date"
                required
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="ec-input"
              />
            </div>
            <div>
              <label className="ec-label">Start Time *</label>
              <input
                type="text"
                required
                value={form.time}
                onChange={(e) => setForm({ ...form, time: e.target.value })}
                className="ec-input"
              />
            </div>
            <div>
              <label className="ec-label">Duration</label>
              <input
                type="text"
                value={form.duration}
                onChange={(e) => setForm({ ...form, duration: e.target.value })}
                className="ec-input"
              />
            </div>
            <div>
              <label className="ec-label">Neighborhood Area</label>
              <input
                type="text"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="ec-input"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="ec-label">Venue *</label>
              <input
                type="text"
                required
                value={form.venue}
                onChange={(e) => setForm({ ...form, venue: e.target.value })}
                className="ec-input"
              />
            </div>
            <div>
              <label className="ec-label">Price (₹) *</label>
              <input
                type="number"
                min={0}
                required
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className="ec-input"
              />
            </div>
            <div>
              <label className="ec-label">Total Seats *</label>
              <input
                type="number"
                min={4}
                required
                value={form.totalSeats}
                onChange={(e) => setForm({ ...form, totalSeats: e.target.value })}
                className="ec-input"
              />
            </div>
            <div>
              <label className="ec-label">Mobility Support</label>
              <select
                value={form.mobilityRequirement}
                onChange={(e) => setForm({ ...form, mobilityRequirement: e.target.value })}
                className="ec-input"
              >
                <option>Wheelchair Friendly</option>
                <option>Walking Stick Friendly</option>
                <option>Seated / All Mobility</option>
              </select>
            </div>
            <div>
              <label className="ec-label">Accessibility Tags (comma separated)</label>
              <input
                type="text"
                value={form.accessibilityTagsText}
                onChange={(e) => setForm({ ...form, accessibilityTagsText: e.target.value })}
                className="ec-input"
              />
            </div>
          </div>

          <button type="submit" className="ec-btn-primary w-full">
            {form.id ? 'Save Activity Updates' : 'Publish Activity'}
          </button>
        </form>
      </Modal>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteActivity(deleteTarget.id)}
        title="Delete Activity?"
        message={`Are you sure you want to delete "${deleteTarget?.title}"?`}
        confirmLabel="Delete Activity"
        danger
      />
    </div>
  );
}
