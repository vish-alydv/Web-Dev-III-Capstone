import { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import ProviderCard from '../components/ProviderCard';
import BookingModal from '../components/BookingModal';
import Reveal from '../components/Reveal';
import {
  ArrowRightIcon,
  CategoryIcon,
  ClockIcon,
  SearchIcon,
  ShieldCheckIcon,
  StarIcon,
} from '../components/Icons';

const CATEGORIES = [
  { name: 'Plumber', tag: 'Leaks & Brass Fittings' },
  { name: 'Electrician', tag: 'Wiring & Safety Audits' },
  { name: 'Tutor', tag: '1-on-1 Home Coaching' },
  { name: 'Carpenter', tag: 'Joinery & Modular Care' },
  { name: 'Appliance Tech', tag: 'AC, Washers & PCB' },
  { name: 'Painter', tag: 'Limewash & Finishes' },
];

export default function HomePage() {
  const { user, providerProfile } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [providers, setProviders] = useState([]);
  const [areas, setAreas] = useState([]);
  const [stats, setStats] = useState({
    totalProviders: 9,
    totalCompletedJobs: 88,
    platformAvgRating: 4.8,
  });
  const [recentReviews, setRecentReviews] = useState([]);
  const [userSummary, setUserSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  const [filters, setFilters] = useState({
    service: searchParams.get('service') || 'All',
    area: 'All',
    q: '',
    availability: 'All',
    sort: 'trust',
  });

  useEffect(() => {
    const svc = searchParams.get('service');
    if (svc) {
      setFilters((f) => ({ ...f, service: svc }));
      document.getElementById('directory')?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [searchParams]);

  const [bookingProvider, setBookingProvider] = useState(null);

  useEffect(() => {
    Promise.all([
      apiFetch('/api/providers/meta'),
      apiFetch('/api/reviews/recent'),
    ])
      .then(([meta, revData]) => {
        setAreas(meta.areas || []);
        if (meta.stats) setStats(meta.stats);
        setRecentReviews(revData.reviews || []);
      })
      .catch(() => {})
      .finally(() => {});
  }, []);

  useEffect(() => {
    if (!user) {
      setUserSummary(null);
      return;
    }

    if (user.role === 'admin') {
      apiFetch('/api/admin/overview')
        .then((data) => {
          setUserSummary({
            role: 'admin',
            avgTrustScore: data.stats?.avgTrustScore || 0,
            providersCount: data.stats?.providersCount || 0,
            pendingRequests: data.stats?.statusCounts?.requested || 0,
          });
        })
        .catch(() => {});
    } else {
      apiFetch('/api/requests/my')
        .then((data) => {
          const list = data.requests || [];
          setUserSummary({
            role: user.role,
            requested: list.filter((r) => r.status === 'requested').length,
            accepted: list.filter((r) => r.status === 'accepted').length,
            completed: list.filter((r) => r.status === 'completed').length,
            toReview: list.filter((r) => r.status === 'completed' && !r.review).length,
          });
        })
        .catch(() => {});
    }
  }, [user]);

  const fetchProviders = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.service !== 'All') params.set('service', filters.service);
      if (filters.area !== 'All') params.set('area', filters.area);
      if (filters.availability !== 'All') params.set('availability', filters.availability);
      if (filters.q.trim()) params.set('q', filters.q.trim());
      if (filters.sort) params.set('sort', filters.sort);

      const data = await apiFetch(`/api/providers?${params.toString()}`);
      setProviders(data.providers || []);
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [filters, addToast]);

  useEffect(() => {
    const timer = setTimeout(fetchProviders, 180);
    return () => clearTimeout(timer);
  }, [fetchProviders]);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const el = document.getElementById('directory');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleBookClick = (provider) => {
    if (!user) {
      addToast('Sign in as a customer to send a job request', 'info');
      navigate('/auth');
      return;
    }
    if (user.role !== 'customer') {
      addToast(`Signed in as ${user.role}. Switch to a customer account to book jobs.`, 'info');
      return;
    }
    setBookingProvider(provider);
  };

  const firstName = user?.name?.split(' ')[0];

  return (
    <main>
      {/* ==================== POST-LOGIN PERSONALIZED GURUGRAM STRIP ==================== */}
      {user && (
        <section className="member-strip-wrap">
          <div className="container">
            <div className="member-strip">
              <div className="member-strip-left">
                <span className={`role-chip ${user.role}`}>{user.role}</span>
                <div>
                  <strong style={{ fontSize: 14.5 }}>
                    Welcome back, {firstName} · {user.area}, Gurugram
                  </strong>
                  <div style={{ fontSize: 12.5, color: 'var(--ink-secondary)' }}>
                    {user.role === 'customer' && userSummary && (
                      <span>
                        {userSummary.requested} pending · {userSummary.accepted} active ·{' '}
                        {userSummary.toReview > 0
                          ? `${userSummary.toReview} completed job ready to rate`
                          : `${userSummary.completed} completed jobs`}
                      </span>
                    )}
                    {user.role === 'provider' && (
                      <span>
                        Live Trust {providerProfile?.trustScore || 0}/100 ·{' '}
                        {userSummary
                          ? `${userSummary.requested} incoming request${userSummary.requested === 1 ? '' : 's'} · ${userSummary.accepted} scheduled`
                          : 'Manage your Gurugram craft queue'}
                      </span>
                    )}
                    {user.role === 'admin' && userSummary && (
                      <span>
                        {userSummary.providersCount} Gurugram specialists · Avg Trust{' '}
                        {userSummary.avgTrustScore}/100 · {userSummary.pendingRequests} open requests
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="member-strip-actions">
                {user.area && (
                  <button
                    type="button"
                    className={`btn btn-sm ${filters.area === user.area ? 'btn-pine' : 'btn-outline'}`}
                    onClick={() => {
                      setFilters((f) => ({
                        ...f,
                        area: f.area === user.area ? 'All' : user.area,
                      }));
                      document.getElementById('directory')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                  >
                    {filters.area === user.area ? `Showing ${user.area} ✓` : `Near ${user.area}`}
                  </button>
                )}

                <Link to="/dashboard" className="btn btn-copper btn-sm">
                  <span>
                    {user.role === 'admin'
                      ? 'Open Admin Console'
                      : user.role === 'provider'
                        ? 'Open Craft Desk'
                        : userSummary?.toReview > 0
                          ? 'Rate Completed Job'
                          : 'My Job Tracker'}
                  </span>
                  <ArrowRightIcon size={14} />
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ==================== EDITORIAL HERO ==================== */}
      <section className="hero-wrap">
        <div className="container">
          <div
            className="hero-frame"
            style={{ backgroundImage: `url('/images/hero-craftsman.jpg')` }}
          >
            <div className="hero-scrim" />
            <div className="hero-grid">
              <div className="hero-left">
                <div className="hero-eyebrow hero-anim-1">
                  <span className="hero-eyebrow-line" />
                  <span>
                    {user
                      ? `Gurugram · Signed in as ${user.name}`
                      : 'Gurugram’s Verified Neighborhood Specialists'}
                  </span>
                </div>

                <h1 className="hero-title hero-anim-2">
                  Skilled.
                  <br />
                  Trusted.
                  <br />
                  <span className="hero-title-italic">Across Gurugram.</span>
                </h1>

                <p className="hero-subtitle hero-anim-3">
                  {user?.role === 'provider'
                    ? `Your ${providerProfile?.category || 'specialist'} profile in ${user.area} is live on FixNear. Review peer Trust rankings or jump to your Craft Desk.`
                    : 'Discover vetted plumbers, electricians, and 1-on-1 tutors across DLF Phases, Sushant Lok, and Gurugram sectors—ranked by verified neighbor ratings and completed jobs.'}
                </p>

                <form onSubmit={handleHeroSearch} className="hero-finder hero-anim-4">
                  <div className="finder-field">
                    <span className="finder-label">Service Needed</span>
                    <select
                      aria-label="Service Needed"
                      className="finder-select"
                      value={filters.service}
                      onChange={(e) =>
                        setFilters((f) => ({ ...f, service: e.target.value }))
                      }
                    >
                      <option value="All">All Specialties</option>
                      {CATEGORIES.map((c) => (
                        <option key={c.name} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="finder-field">
                    <span className="finder-label">Gurugram Sector</span>
                    <select
                      aria-label="Gurugram Sector"
                      className="finder-select"
                      value={filters.area}
                      onChange={(e) =>
                        setFilters((f) => ({ ...f, area: e.target.value }))
                      }
                    >
                      <option value="All">All Gurugram Sectors</option>
                      {areas.map((a) => (
                        <option key={a} value={a}>
                          {a}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button type="submit" className="btn btn-copper">
                    <span>Find Nearby</span>
                    <ArrowRightIcon size={15} />
                  </button>
                </form>

                <div className="hero-proof">
                  <div className="avatar-stack" aria-hidden="true">
                    <span className="avatar-chip" style={{ background: '#1B4332' }}>
                      AM
                    </span>
                    <span className="avatar-chip" style={{ background: '#9C5E2D' }}>
                      KS
                    </span>
                    <span className="avatar-chip" style={{ background: '#2B4C7E' }}>
                      NK
                    </span>
                    <span className="avatar-chip" style={{ background: '#6B3E26' }}>
                      FQ
                    </span>
                  </div>
                  <div className="proof-copy">
                    <strong>
                      {stats.totalCompletedJobs}+ Completed Jobs · {stats.platformAvgRating}★ Avg
                    </strong>
                    <span>{stats.totalProviders} vetted neighborhood pros active now</span>
                  </div>
                </div>
              </div>

              <div className="hero-right">
                <div className="hero-badge-stack">
                  <div className="badge-row">
                    <span className="badge-icon-box">
                      <ShieldCheckIcon size={16} />
                    </span>
                    <div>
                      <strong style={{ display: 'block', lineHeight: 1.2 }}>
                        Live Trust Index
                      </strong>
                      <span style={{ color: 'var(--ink-secondary)', fontSize: 11.5 }}>
                        Rating + completed jobs
                      </span>
                    </div>
                  </div>
                  <div className="badge-row">
                    <span className="badge-icon-box">
                      <ClockIcon size={16} />
                    </span>
                    <div>
                      <strong style={{ display: 'block', lineHeight: 1.2 }}>
                        Upfront Hourly Rates
                      </strong>
                      <span style={{ color: 'var(--ink-secondary)', fontSize: 11.5 }}>
                        Accept/reject before visit
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ==================== OVERLAPPING 3-CARD GLASS STRIP ==================== */}
          <div className="overlap-strip">
            <div className="overlap-grid">
              <div className="overlap-card featured">
                <div>
                  <div className="overlap-icon">
                    <ShieldCheckIcon size={22} />
                  </div>
                  <h3>Live Neighborhood Trust Score</h3>
                  <p>
                    Every specialist carries a live score earned from verified homeowner ratings and
                    real completed visits—never bought with ads.
                  </p>
                </div>
                <a href="#trust-standard" className="overlap-link">
                  <span>See how Trust works</span>
                  <ArrowRightIcon size={14} />
                </a>
              </div>

              <div className="overlap-card">
                <div>
                  <div className="overlap-icon">
                    <CategoryIcon category="Plumber" size={22} />
                  </div>
                  <h3>Plumbing & Electrical</h3>
                  <p>
                    Concealed leak diagnostics, brass fittings, MCB upgrades, and same-day safety
                    audits with clear upfront fees.
                  </p>
                </div>
                <button
                  type="button"
                  className="overlap-link"
                  onClick={() => {
                    setFilters((f) => ({ ...f, service: 'Plumber' }));
                    document.getElementById('directory')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                >
                  <span>Browse home technicians</span>
                  <ArrowRightIcon size={14} />
                </button>
              </div>

              <div className="overlap-card">
                <div>
                  <div className="overlap-icon">
                    <CategoryIcon category="Tutor" size={22} />
                  </div>
                  <h3>1-on-1 Tutors & Craft</h3>
                  <p>
                    Local STEM mentors, coding coaches, bespoke carpenters, and zero-VOC painters
                    serving your immediate block.
                  </p>
                </div>
                <button
                  type="button"
                  className="overlap-link"
                  onClick={() => {
                    setFilters((f) => ({ ...f, service: 'Tutor' }));
                    document.getElementById('directory')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                >
                  <span>Explore local tutors</span>
                  <ArrowRightIcon size={14} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== CATEGORY TILES ==================== */}
      <section className="section" id="specialties">
        <div className="container">
          <Reveal>
            <div className="section-header">
              <div>
                <div className="section-kicker">Curated Trades</div>
                <h2 className="section-title">Browse by Specialty</h2>
              </div>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() =>
                  setFilters({
                    service: 'All',
                    area: 'All',
                    q: '',
                    availability: 'All',
                    sort: 'trust',
                  })
                }
              >
                Reset all filters
              </button>
            </div>
          </Reveal>

          <Reveal delay={70}>
            <div className="category-rail">
            {CATEGORIES.map((cat) => {
              const active = filters.service === cat.name;
              return (
                <button
                  key={cat.name}
                  type="button"
                  className={`category-tile ${active ? 'active' : ''}`}
                  onClick={() => {
                    setFilters((f) => ({
                      ...f,
                      service: f.service === cat.name ? 'All' : cat.name,
                    }));
                    document.getElementById('directory')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                >
                  <div className="category-tile-icon">
                    <CategoryIcon category={cat.name} size={22} />
                  </div>
                  <div className="category-tile-foot">
                    <div>
                      <span className="category-tile-name" style={{ display: 'block' }}>
                        {cat.name}
                      </span>
                      <span className="category-tile-sub">{cat.tag}</span>
                    </div>
                    <span className="category-tile-arrow">
                      <ArrowRightIcon size={14} />
                    </span>
                  </div>
                </button>
              );
            })}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ==================== LIVE PROVIDER DIRECTORY ==================== */}
      <section className="section" id="directory" style={{ paddingTop: 12 }}>
        <div className="container">
          <div className="section-header">
            <div>
              <div className="section-kicker">Community Ranked</div>
              <h2 className="section-title">
                Neighborhood Roster{' '}
                <span style={{ color: 'var(--copper-600)' }}>({providers.length})</span>
              </h2>
            </div>
            <div style={{ fontSize: 13.5, color: 'var(--ink-secondary)' }}>
              Trust Scores update automatically after every verified job completion
            </div>
          </div>

          <div className="filter-bar">
            <div className="search-input-wrap">
              <SearchIcon size={17} />
              <input
                type="search"
                value={filters.q}
                onChange={(e) => setFilters((f) => ({ ...f, q: e.target.value }))}
                placeholder="Search skill, name, or sector (e.g. Copper, Maths, DLF Phase 1)..."
              />
            </div>

            <div className="filter-controls">
              <select
                aria-label="Filter by area"
                className="pill-select"
                value={filters.area}
                onChange={(e) => setFilters((f) => ({ ...f, area: e.target.value }))}
              >
                <option value="All">All Gurugram Sectors</option>
                {areas.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by availability"
                className="pill-select"
                value={filters.availability}
                onChange={(e) => setFilters((f) => ({ ...f, availability: e.target.value }))}
              >
                <option value="All">Any Availability</option>
                <option value="Available Today">Available Today</option>
                <option value="Next-Day">Next-Day</option>
              </select>

              <select
                aria-label="Sort providers"
                className="pill-select"
                value={filters.sort}
                onChange={(e) => setFilters((f) => ({ ...f, sort: e.target.value }))}
              >
                <option value="trust">Highest Trust Score</option>
                <option value="rating">Top Star Rating</option>
                <option value="jobs">Most Completed Jobs</option>
                <option value="rate_asc">Lowest Hourly Rate</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="providers-grid">
              {[1, 2, 3].map((n) => (
                <div key={n} className="provider-card" style={{ minHeight: 240, opacity: 0.6 }}>
                  Loading specialist dossier...
                </div>
              ))}
            </div>
          ) : providers.length === 0 ? (
            <div
              className="provider-card"
              style={{ textAlign: 'center', padding: '48px 24px', alignItems: 'center' }}
            >
              <h3 style={{ margin: 0 }}>No specialists match those filters yet</h3>
              <p style={{ color: 'var(--ink-secondary)', maxWidth: 420 }}>
                Try clearing the area or search query to view all nearby neighborhood pros.
              </p>
              <button
                type="button"
                className="btn btn-pine btn-sm"
                onClick={() =>
                  setFilters({
                    service: 'All',
                    area: 'All',
                    q: '',
                    availability: 'All',
                    sort: 'trust',
                  })
                }
              >
                Show All Specialists
              </button>
            </div>
          ) : (
            <div className="providers-grid">
              {providers.map((p, idx) => (
                <ProviderCard
                  key={p._id}
                  provider={p}
                  onBook={handleBookClick}
                  currentUser={user}
                  index={idx}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ==================== EDITORIAL TRUST SCORE SHOWCASE ==================== */}
      <section className="section" id="trust-standard" style={{ paddingTop: 18 }}>
        <div className="container">
          <Reveal>
            <div
              className="editorial-banner"
              style={{ backgroundImage: `url('/images/featured-craft.jpg')` }}
            >
            <div className="editorial-banner-scrim" />
            <div className="editorial-banner-content">
              <div className="section-kicker" style={{ color: 'var(--brass-300)' }}>
                The FixNear Standard
              </div>
              <h2 className="editorial-banner-title">
                No Paid Rankings.
                <br />
                Only Earned Trust.
              </h2>
              <p style={{ color: 'rgba(248, 245, 240, 0.86)', marginBottom: 20 }}>
                Every specialist’s Trust Score is calculated live from verified homeowner reviews
                and completed neighborhood visits—so skilled newcomers can rise quickly and
                consistent craftspeople stay on top.
              </p>
              <div className="trust-pillars-row">
                <div className="trust-pillar-chip">
                  <strong>70 pts</strong>
                  <span>Average Neighbor Rating</span>
                </div>
                <div className="trust-pillar-chip">
                  <strong>30 pts</strong>
                  <span>Completed Local Jobs</span>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                {user ? (
                  <Link to="/dashboard" className="btn btn-copper">
                    <span>
                      {user.role === 'admin'
                        ? 'Open Admin Console'
                        : user.role === 'provider'
                          ? 'Manage Craft Desk & Rates'
                          : 'Open My Job Tracker'}
                    </span>
                    <ArrowRightIcon size={15} />
                  </Link>
                ) : (
                  <Link to="/auth?mode=register" className="btn btn-copper">
                    <span>Join as a Customer or Pro</span>
                    <ArrowRightIcon size={15} />
                  </Link>
                )}
              </div>
            </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ==================== VERIFIED NEIGHBORHOOD REVIEWS & TRUST CERTIFICATIONS ==================== */}
      <section className="section" style={{ paddingTop: 12 }}>
        <div className="container">
          <Reveal>
            <div className="section-header">
              <div>
                <div className="section-kicker">Verified Proof</div>
                <h2 className="section-title">Recent Neighbor Reviews</h2>
              </div>
            </div>
          </Reveal>

          <Reveal delay={80}>
            <div className="reviews-grid">
            {recentReviews.slice(0, 3).map((rev) => (
              <article key={rev._id} className="review-card">
                <div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: 12,
                    }}
                  >
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        color: '#C07A28',
                        fontWeight: 700,
                        fontSize: 14,
                      }}
                    >
                      <StarIcon size={15} /> {rev.rating}.0
                    </span>
                    <span style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
                      {rev.provider?.category} · {rev.provider?.area}
                    </span>
                  </div>
                  <p style={{ margin: '0 0 14px', fontSize: 14.5 }}>“{rev.comment}”</p>
                  <div className="skills-row">
                    {(rev.tags || []).map((t) => (
                      <span key={t} className="skill-chip">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
                <div
                  style={{
                    borderTop: '1px solid var(--border-hairline)',
                    paddingTop: 12,
                    fontSize: 12.5,
                    color: 'var(--ink-secondary)',
                  }}
                >
                  <strong>{rev.customer?.name || 'Neighbor'}</strong> for{' '}
                  <strong>{rev.provider?.user?.name || 'Specialist'}</strong>
                </div>
              </article>
            ))}
            </div>
          </Reveal>

          <Reveal delay={140}>
            <div className="trust-cert-strip">
            <div className="cert-box">
              <span className="badge-icon-box">
                <ShieldCheckIcon size={18} />
              </span>
              <div>
                <strong style={{ display: 'block', fontSize: 13.5 }}>Verified Local Pros</strong>
                <span style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>
                  Every specialist carries clear trade skills, service area, and verification status
                </span>
              </div>
            </div>
            <div className="cert-box">
              <span className="badge-icon-box">
                <StarIcon size={18} />
              </span>
              <div>
                <strong style={{ display: 'block', fontSize: 13.5 }}>Post-Job Only Ratings</strong>
                <span style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>
                  Reviews unlock strictly after a request reaches completed status
                </span>
              </div>
            </div>
            <div className="cert-box">
              <span className="badge-icon-box">
                <ClockIcon size={18} />
              </span>
              <div>
                <strong style={{ display: 'block', fontSize: 13.5 }}>3-Stage Job Flow</strong>
                <span style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>
                  Clear requested → accepted/rejected → completed lifecycle
                </span>
              </div>
            </div>
            <div className="cert-box">
              <span className="badge-icon-box">
                <CategoryIcon category="Carpenter" size={18} />
              </span>
              <div>
                <strong style={{ display: 'block', fontSize: 13.5 }}>Transparent Rates</strong>
                <span style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>
                  Every pro publishes hourly & inspection fees upfront
                </span>
              </div>
            </div>
            </div>
          </Reveal>
        </div>
      </section>

      <BookingModal
        provider={bookingProvider}
        onClose={() => setBookingProvider(null)}
        onSuccess={() => navigate('/dashboard')}
      />
    </main>
  );
}
