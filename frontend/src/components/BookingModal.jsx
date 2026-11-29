import { useState } from 'react';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ArrowRightIcon } from './Icons';

export default function BookingModal({ provider, onClose, onSuccess }) {
  const { user } = useAuth();
  const { addToast } = useToast();
  const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);

  const [form, setForm] = useState({
    serviceTitle: provider?.skills?.[0]
      ? `${provider.skills[0]} Service`
      : `${provider?.category || 'Home'} Service`,
    description: '',
    area: user?.area || provider?.area || '',
    address: '',
    preferredDate: tomorrow,
    preferredSlot: 'Morning (9 AM - 12 PM)',
    urgency: 'Standard',
  });
  const [submitting, setSubmitting] = useState(false);

  if (!provider) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const data = await apiFetch('/api/requests', {
        method: 'POST',
        body: JSON.stringify({
          providerId: provider._id,
          ...form,
        }),
      });
      addToast(data.message || 'Job request sent!', 'success');
      onSuccess?.(data.request);
      onClose();
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-panel">
        <div className="modal-header">
          <div>
            <div className="section-kicker" style={{ marginBottom: 4 }}>
              Send Job Request
            </div>
            <h2 style={{ margin: 0, fontSize: 22 }}>
              Book {provider.user?.name} ({provider.category})
            </h2>
            <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--ink-secondary)' }}>
              Area: {provider.area} · Rate: ₹{provider.hourlyRate}/hr · Trust Score:{' '}
              <strong>{provider.trustScore}/100</strong>
            </p>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="form-grid">
          <div className="field-group">
            <label htmlFor="serviceTitle">What needs fixing or tutoring?</label>
            <input
              id="serviceTitle"
              className="input-control"
              required
              value={form.serviceTitle}
              onChange={(e) => setForm((f) => ({ ...f, serviceTitle: e.target.value }))}
              placeholder="e.g., Kitchen sink brass trap leak"
            />
          </div>

          <div className="field-group">
            <label htmlFor="description">Job details & symptoms</label>
            <textarea
              id="description"
              className="input-control"
              rows={3}
              required
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="Describe the issue, floor/access notes, or topics to cover..."
            />
          </div>

          <div className="form-row-2">
            <div className="field-group">
              <label htmlFor="area">Neighborhood / Area</label>
              <input
                id="area"
                className="input-control"
                required
                value={form.area}
                onChange={(e) => setForm((f) => ({ ...f, area: e.target.value }))}
              />
            </div>

            <div className="field-group">
              <label htmlFor="urgency">Priority</label>
              <select
                id="urgency"
                className="input-control"
                value={form.urgency}
                onChange={(e) => setForm((f) => ({ ...f, urgency: e.target.value }))}
              >
                <option value="Standard">Standard Visit</option>
                <option value="Same-Day Express">Same-Day Express</option>
              </select>
            </div>
          </div>

          <div className="field-group">
            <label htmlFor="address">House / Flat & Sector Address (Gurugram)</label>
            <input
              id="address"
              className="input-control"
              required
              value={form.address}
              onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
              placeholder="C-42, Arjun Marg, DLF Phase 1, Gurugram"
            />
          </div>

          <div className="form-row-2">
            <div className="field-group">
              <label htmlFor="preferredDate">Preferred Date</label>
              <input
                id="preferredDate"
                type="date"
                className="input-control"
                required
                value={form.preferredDate}
                onChange={(e) => setForm((f) => ({ ...f, preferredDate: e.target.value }))}
              />
            </div>

            <div className="field-group">
              <label htmlFor="preferredSlot">Arrival Window</label>
              <select
                id="preferredSlot"
                className="input-control"
                value={form.preferredSlot}
                onChange={(e) => setForm((f) => ({ ...f, preferredSlot: e.target.value }))}
              >
                <option value="Morning (9 AM - 12 PM)">Morning (9 AM - 12 PM)</option>
                <option value="Afternoon (12 PM - 4 PM)">Afternoon (12 PM - 4 PM)</option>
                <option value="Evening (4 PM - 8 PM)">Evening (4 PM - 8 PM)</option>
              </select>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'flex-end',
              gap: 10,
              marginTop: 8,
            }}
          >
            <button type="button" className="btn btn-outline" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-copper" disabled={submitting}>
              <span>{submitting ? 'Sending Request...' : 'Send Job Request'}</span>
              <ArrowRightIcon size={15} />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
