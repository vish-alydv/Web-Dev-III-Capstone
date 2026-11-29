import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import TrustGauge from '../components/TrustGauge';
import BookingModal from '../components/BookingModal';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CategoryIcon,
  ClockIcon,
  MapPinIcon,
  ShieldCheckIcon,
  StarIcon,
} from '../components/Icons';

function initialsOf(name = 'FN') {
  return name
    .split(' ')
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();
}

export default function ProviderDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [provider, setProvider] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bookingOpen, setBookingOpen] = useState(false);

  useEffect(() => {
    setLoading(true);
    apiFetch(`/api/providers/${id}`)
      .then((data) => {
        setProvider(data.provider);
        setReviews(data.reviews || []);
      })
      .catch((err) => {
        addToast(err.message, 'error');
      })
      .finally(() => setLoading(false));
  }, [id, addToast]);

  const topTags = useMemo(() => {
    const counts = new Map();
    reviews.forEach((r) => {
      (r.tags || []).forEach((t) => counts.set(t, (counts.get(t) || 0) + 1));
    });
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([tag, count]) => ({ tag, count }));
  }, [reviews]);

  const isOwnListing =
    user?.role === 'provider' &&
    provider?.user?._id &&
    String(provider.user._id) === String(user._id);

  const handleBook = () => {
    if (!user) {
      addToast('Sign in as a customer to request this specialist', 'info');
      navigate('/auth');
      return;
    }
    if (user.role !== 'customer') {
      addToast('Switch to a customer account to send job requests', 'info');
      return;
    }
    setBookingOpen(true);
  };

  if (loading) {
    return (
      <div className="container page-shell">
        <div className="dossier-card" style={{ padding: 48, textAlign: 'center' }}>
          Loading specialist dossier...
        </div>
      </div>
    );
  }

  if (!provider) {
    return (
      <div className="container page-shell">
        <h2>Specialist not found</h2>
        <Link to="/" className="btn btn-pine btn-sm">
          Back to directory
        </Link>
      </div>
    );
  }

  const name = provider.user?.name || 'Local Specialist';
  const avatarColor = provider.user?.avatarColor || '#1B4332';
  const ratingPts = Math.round(((provider.averageRating || 0) / 5) * 70);
  const jobsPts = Math.min(30, provider.completedJobs || 0);

  return (
    <main className="container page-shell">
      <div className="dossier-topbar">
        <Link to="/" className="btn btn-ghost btn-sm" style={{ paddingLeft: 0 }}>
          <ArrowLeftIcon size={14} />
          <span>Back to all specialists</span>
        </Link>
        <span className="dossier-breadcrumb">
          Gurugram · {provider.area} · {provider.category}
        </span>
      </div>

      <div className="dossier-layout">
        {/* ==================== LEFT COLUMN: EDITORIAL DOSSIER ==================== */}
        <div className="dossier-main">
          <section className="dossier-card dossier-hero-card">
            <div className="dossier-hero-top">
              <div className="dossier-avatar-lg" style={{ backgroundColor: avatarColor }}>
                {initialsOf(name)}
                {provider.verified && (
                  <span className="dossier-verified-seal" title="Verified Specialist">
                    ✓
                  </span>
                )}
              </div>

              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="dossier-badges">
                  <span className="dossier-trade-pill">
                    <CategoryIcon category={provider.category} size={14} />
                    <span>{provider.category}</span>
                  </span>
                  {provider.verified ? (
                    <span className="dossier-verified-pill">
                      <ShieldCheckIcon size={13} />
                      <span>Verified Pro</span>
                    </span>
                  ) : (
                    <span className="dossier-pending-pill">Verification Pending</span>
                  )}
                  <span className="availability-tag">
                    <span className="pulse-dot" />
                    {provider.availability}
                  </span>
                </div>

                <h1 className="dossier-name">{name}</h1>
                <p className="dossier-headline">{provider.headline}</p>
              </div>
            </div>

            <div className="dossier-facts-grid">
              <div className="dossier-fact-tile">
                <span className="dossier-fact-label">Service Area</span>
                <strong className="dossier-fact-val">
                  <MapPinIcon size={14} /> {provider.area}, Gurugram
                </strong>
              </div>
              <div className="dossier-fact-tile">
                <span className="dossier-fact-label">Experience</span>
                <strong className="dossier-fact-val">
                  {provider.experienceYears} Years in Trade
                </strong>
              </div>
              <div className="dossier-fact-tile">
                <span className="dossier-fact-label">Response Time</span>
                <strong className="dossier-fact-val">
                  <ClockIcon size={14} /> ~{provider.responseTimeMins} mins
                </strong>
              </div>
            </div>
          </section>

          <section className="dossier-card">
            <div className="section-kicker" style={{ marginBottom: 6 }}>
              Craft & Capabilities
            </div>
            <h2 className="dossier-section-heading">About {name.split(' ')[0]}’s Work</h2>
            <p className="dossier-bio">{provider.bio}</p>

            <div className="dossier-capabilities-grid">
              {(provider.skills || []).map((skill) => (
                <div key={skill} className="dossier-capability-item">
                  <span className="capability-check">✓</span>
                  <span>{skill}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="dossier-card">
            <div className="dossier-reviews-header">
              <div>
                <div className="section-kicker" style={{ marginBottom: 4 }}>
                  Verified Neighborhood Feedback
                </div>
                <h2 className="dossier-section-heading" style={{ margin: 0 }}>
                  Neighbor Reviews ({reviews.length})
                </h2>
              </div>

              <div className="dossier-rating-pill">
                <StarIcon size={16} />
                <strong>{provider.averageRating || 'New'}</strong>
                <span>/ 5.0</span>
              </div>
            </div>

            {topTags.length > 0 && (
              <div className="dossier-praise-bar">
                <span className="dossier-praise-label">Most praised for:</span>
                {topTags.map((t) => (
                  <span key={t.tag} className="dossier-praise-tag">
                    {t.tag} ({t.count})
                  </span>
                ))}
              </div>
            )}

            {reviews.length === 0 ? (
              <div className="dossier-empty-reviews">
                No reviews yet. Reviews unlock after a customer’s job is marked completed.
              </div>
            ) : (
              <div className="dossier-reviews-list">
                {reviews.map((rev) => {
                  const custName = rev.customer?.name || 'Verified Neighbor';
                  return (
                    <article key={rev._id} className="dossier-review-item">
                      <div className="dossier-review-top">
                        <div className="dossier-reviewer">
                          <span
                            className="dossier-reviewer-avatar"
                            style={{ background: rev.customer?.avatarColor || '#9C5E2D' }}
                          >
                            {initialsOf(custName)}
                          </span>
                          <div>
                            <strong>{custName}</strong>
                            <span>
                              {rev.customer?.area || provider.area} ·{' '}
                              {new Date(rev.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        </div>

                        <span className="dossier-review-stars">
                          <StarIcon size={14} /> {rev.rating}.0
                        </span>
                      </div>

                      <p className="dossier-review-quote">“{rev.comment}”</p>

                      {(rev.tags || []).length > 0 && (
                        <div className="dossier-review-tags">
                          {rev.tags.map((t) => (
                            <span key={t} className="skill-chip">
                              {t}
                            </span>
                          ))}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* ==================== RIGHT COLUMN: STICKY TRUST & BOOKING SHEET ==================== */}
        <aside className="dossier-sidebar">
          <div className="dossier-sticky-sheet">
            <div className="dossier-trust-panel">
              <div className="dossier-trust-top">
                <TrustGauge score={provider.trustScore} size={70} dark />
                <div>
                  <span className="dossier-trust-kicker">Neighborhood Trust</span>
                  <div className="dossier-trust-title">
                    {provider.trustScore >= 85
                      ? 'Top-Rated Craft Pro'
                      : provider.trustScore >= 70
                        ? 'Trusted Specialist'
                        : 'Verified Local Pro'}
                  </div>
                  <div className="dossier-trust-sub">
                    {provider.averageRating ? `${provider.averageRating} ★` : 'New'} ·{' '}
                    {provider.completedJobs} completed jobs
                  </div>
                </div>
              </div>

              <div className="dossier-meter-group">
                <div className="dossier-meter-row">
                  <div className="dossier-meter-label">
                    <span>Neighbor Star Rating</span>
                    <span>{ratingPts} / 70 pts</span>
                  </div>
                  <div className="dossier-meter-track">
                    <div
                      className="dossier-meter-fill"
                      style={{ width: `${Math.min(100, (ratingPts / 70) * 100)}%` }}
                    />
                  </div>
                </div>

                <div className="dossier-meter-row">
                  <div className="dossier-meter-label">
                    <span>Completed Local Jobs</span>
                    <span>{jobsPts} / 30 pts</span>
                  </div>
                  <div className="dossier-meter-track">
                    <div
                      className="dossier-meter-fill"
                      style={{ width: `${Math.min(100, (jobsPts / 30) * 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="dossier-booking-panel">
              <div className="dossier-rate-row">
                <div>
                  <span className="dossier-fact-label">Hourly Rate</span>
                  <div className="dossier-price">
                    ₹{provider.hourlyRate}
                    <span>/hr</span>
                  </div>
                </div>
                <div className="dossier-rate-divider" />
                <div style={{ textAlign: 'right' }}>
                  <span className="dossier-fact-label">Inspection</span>
                  <div style={{ fontSize: 13.5, fontWeight: 700 }}>
                    {provider.visitFee > 0 ? `₹${provider.visitFee}` : 'Free Visit'}
                  </div>
                </div>
              </div>

              {provider.visitFee > 0 && (
                <p className="dossier-fee-note">
                  Inspection fee is waived when you proceed with the repair.
                </p>
              )}

              {isOwnListing ? (
                <Link to="/dashboard" className="btn btn-pine" style={{ width: '100%' }}>
                  <span>Edit Profile & Rates</span>
                  <ArrowRightIcon size={15} />
                </Link>
              ) : user?.role === 'provider' ? (
                <Link to="/dashboard" className="btn btn-pine" style={{ width: '100%' }}>
                  <span>Back to Craft Desk</span>
                  <ArrowRightIcon size={15} />
                </Link>
              ) : user?.role === 'admin' ? (
                <Link to="/dashboard" className="btn btn-pine" style={{ width: '100%' }}>
                  <span>Manage in Admin Console</span>
                  <ArrowRightIcon size={15} />
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={handleBook}
                  className="btn btn-copper"
                  style={{ width: '100%' }}
                >
                  <span>Request Booking</span>
                  <ArrowRightIcon size={15} />
                </button>
              )}

              <div className="dossier-guarantees">
                <div>
                  <ShieldCheckIcon size={15} />
                  <span>Specialist confirms arrival slot before visit</span>
                </div>
                <div>
                  <StarIcon size={15} />
                  <span>Rate work only after job is completed</span>
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {bookingOpen && (
        <BookingModal
          provider={provider}
          onClose={() => setBookingOpen(false)}
          onSuccess={() => navigate('/dashboard')}
        />
      )}
    </main>
  );
}
