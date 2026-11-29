import { useState } from 'react';
import { apiFetch } from '../api/client';
import { useToast } from '../context/ToastContext';
import { StarIcon } from './Icons';

const PRESET_TAGS = [
  'Punctual',
  'Clean Finish',
  'Transparent Rate',
  'Expert Diagnosis',
  'Polite',
];

export default function ReviewModal({ request, onClose, onSubmitted }) {
  const { addToast } = useToast();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [tags, setTags] = useState(['Punctual', 'Clean Finish']);
  const [submitting, setSubmitting] = useState(false);

  if (!request) return null;

  const toggleTag = (tag) => {
    setTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag].slice(0, 4)
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const data = await apiFetch('/api/reviews', {
        method: 'POST',
        body: JSON.stringify({
          serviceRequestId: request._id,
          rating,
          comment,
          tags,
        }),
      });
      addToast(data.message || 'Review published!', 'success');
      onSubmitted?.(data);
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
              Post-Job Rating
            </div>
            <h2 style={{ margin: 0, fontSize: 22 }}>
              Rate {request.provider?.user?.name || 'Provider'}
            </h2>
            <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--ink-secondary)' }}>
              Job: {request.serviceTitle}
            </p>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="form-grid">
          <div className="field-group">
            <label>How was the workmanship?</label>
            <div style={{ display: 'flex', gap: 8, paddingTop: 4 }}>
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  style={{
                    width: 42,
                    height: 42,
                    borderRadius: 12,
                    border: '1px solid var(--border-strong)',
                    background: star <= rating ? '#FEF3C7' : '#fff',
                    color: star <= rating ? '#D97706' : '#A8A29E',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <StarIcon size={20} filled={star <= rating} />
                </button>
              ))}
            </div>
          </div>

          <div className="field-group">
            <label>Highlight what stood out (up to 4)</label>
            <div className="skills-row">
              {PRESET_TAGS.map((tag) => {
                const active = tags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleTag(tag)}
                    className="skill-chip"
                    style={{
                      cursor: 'pointer',
                      border: active ? '1px solid var(--pine-800)' : '1px solid transparent',
                      background: active ? 'var(--pine-100)' : 'var(--bg-travertine-soft)',
                      color: active ? 'var(--pine-800)' : 'var(--ink-secondary)',
                    }}
                  >
                    {active ? `✓ ${tag}` : tag}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="field-group">
            <label htmlFor="reviewComment">Your neighborhood review</label>
            <textarea
              id="reviewComment"
              className="input-control"
              rows={3}
              required
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share punctuality, quality of fix, and pricing clarity..."
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" className="btn btn-outline" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-pine" disabled={submitting}>
              {submitting ? 'Publishing...' : 'Publish Rating & Update Trust Score'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
