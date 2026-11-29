import { useCallback, useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import TrustGauge from '../components/TrustGauge';
import ReviewModal from '../components/ReviewModal';
import { ArrowRightIcon, MapPinIcon, ShieldCheckIcon, StarIcon } from '../components/Icons';

const GURUGRAM_SECTORS = [
  'DLF Phase 1',
  'DLF Phase 2',
  'DLF Phase 4',
  'Sushant Lok 1',
  'Golf Course Road',
  'Sohna Road',
  'Sector 14',
  'Sector 45',
  'Sector 56',
  'South City 1',
  'Palam Vihar',
];

function JobStepper({ status }) {
  if (status === 'rejected') {
    return (
      <div className="flow-stepper">
        <span className="flow-step done">
          <span className="flow-step-dot" /> Requested
        </span>
        <span className="flow-divider" />
        <span className="flow-step" style={{ color: '#991B1B' }}>
          <span className="flow-step-dot" /> Declined by Provider
        </span>
      </div>
    );
  }
  const steps = ['requested', 'accepted', 'completed'];
  const currentIdx = steps.indexOf(status);
  return (
    <div className="flow-stepper">
      {steps.map((s, idx) => (
        <span key={s} style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
          <span className={`flow-step ${idx <= currentIdx ? 'done' : ''}`}>
            <span className="flow-step-dot" />
            {s.charAt(0).toUpperCase() + s.slice(1)}
          </span>
          {idx < steps.length - 1 && <span className="flow-divider" />}
        </span>
      ))}
    </div>
  );
}

export default function DashboardPage() {
  const { user, loading: authLoading, updateProviderProfileState, refreshUser } = useAuth();
  const { addToast } = useToast();

  const [requests, setRequests] = useState([]);
  const [providerData, setProviderData] = useState(null);
  const [adminData, setAdminData] = useState(null);
  const [loading, setLoading] = useState(true);

  const [providerTab, setProviderTab] = useState('jobs');
  const [adminTab, setAdminTab] = useState('providers');
  const [adminRequestStatus, setAdminRequestStatus] = useState('all');
  const [adminSearch, setAdminSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [reviewTarget, setReviewTarget] = useState(null);
  const [actionNotes, setActionNotes] = useState({});

  const [profileForm, setProfileForm] = useState({
    category: 'Plumber',
    headline: '',
    skills: '',
    area: '',
    hourlyRate: 450,
    visitFee: 149,
    experienceYears: 3,
    availability: 'Available Today',
    responseTimeMins: 20,
    bio: '',
  });

  const loadWorkspace = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      if (user.role === 'admin') {
        const overview = await apiFetch('/api/admin/overview');
        setAdminData(overview);
      } else {
        const reqData = await apiFetch('/api/requests/my');
        setRequests(reqData.requests || []);
        if (user.role === 'provider') {
          const prof = await apiFetch('/api/providers/me/profile');
          setProviderData(prof.provider);
          setProfileForm({
            category: prof.provider.category,
            headline: prof.provider.headline || '',
            skills: (prof.provider.skills || []).join(', '),
            area: prof.provider.area || '',
            hourlyRate: prof.provider.hourlyRate || 450,
            visitFee: prof.provider.visitFee ?? 149,
            experienceYears: prof.provider.experienceYears || 3,
            availability: prof.provider.availability || 'Available Today',
            responseTimeMins: prof.provider.responseTimeMins || 20,
            bio: prof.provider.bio || '',
          });
        }
      }
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [user, addToast]);

  useEffect(() => {
    loadWorkspace();
  }, [loadWorkspace]);

  if (authLoading) {
    return (
      <div className="container page-shell">
        <p>Checking session...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  const handleStatusUpdate = async (requestId, status) => {
    try {
      const note = actionNotes[requestId] || '';
      const data = await apiFetch(`/api/requests/${requestId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status, note }),
      });
      addToast(data.message, 'success');
      await loadWorkspace();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleSaveProviderProfile = async (e) => {
    e.preventDefault();
    try {
      const data = await apiFetch('/api/providers/me/profile', {
        method: 'PUT',
        body: JSON.stringify(profileForm),
      });
      setProviderData(data.provider);
      updateProviderProfileState(data.provider);
      await refreshUser();
      addToast('Specialist profile updated!', 'success');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleCancelRequest = async (requestId) => {
    try {
      const data = await apiFetch(`/api/requests/${requestId}`, {
        method: 'DELETE',
      });
      addToast(data.message || 'Request cancelled', 'success');
      await loadWorkspace();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleVerifyToggle = async (providerId) => {
    try {
      const data = await apiFetch(`/api/admin/providers/${providerId}/verify`, {
        method: 'PATCH',
      });
      addToast(data.message, 'success');
      await loadWorkspace();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleDeleteReview = async (reviewId) => {
    try {
      const data = await apiFetch(`/api/admin/reviews/${reviewId}`, {
        method: 'DELETE',
      });
      addToast(data.message, 'success');
      await loadWorkspace();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  // ==================== ADMIN CONSOLE ====================
  if (user.role === 'admin') {
    const stats = adminData?.stats;
    return (
      <main className="container page-shell">
        <div className="dashboard-hero">
          <div>
            <div className="section-kicker">Operations Console</div>
            <h1 className="section-title">Admin Oversight</h1>
            <p style={{ margin: '6px 0 0', color: 'var(--ink-secondary)' }}>
              Verify local specialists, monitor service request flows, and inspect Trust Scores.
            </p>
          </div>
          <span className="role-chip admin">Admin · {user.name}</span>
        </div>

        {loading || !stats ? (
          <p>Loading platform metrics...</p>
        ) : (
          <>
            <div className="stats-row">
              <div className="stat-card dark">
                <div className="trust-label-tiny" style={{ color: 'var(--brass-300)' }}>
                  Avg Trust Score
                </div>
                <div className="stat-value">{stats.avgTrustScore}/100</div>
                <div style={{ fontSize: 12.5, opacity: 0.8 }}>Platform Quality Index</div>
              </div>
              <div className="stat-card">
                <div className="trust-label-tiny">Providers</div>
                <div className="stat-value">{stats.providersCount}</div>
                <div style={{ fontSize: 12.5, color: 'var(--ink-secondary)' }}>
                  {stats.customersCount} customers registered
                </div>
              </div>
              <div className="stat-card">
                <div className="trust-label-tiny">Completed Jobs</div>
                <div className="stat-value">{stats.statusCounts.completed}</div>
                <div style={{ fontSize: 12.5, color: 'var(--ink-secondary)' }}>
                  {stats.statusCounts.accepted} active · {stats.statusCounts.requested} requested
                </div>
              </div>
              <div className="stat-card">
                <div className="trust-label-tiny">Total Members</div>
                <div className="stat-value">{stats.totalUsers}</div>
                <div style={{ fontSize: 12.5, color: 'var(--ink-secondary)' }}>
                  Active community accounts
                </div>
              </div>
            </div>

            <div className="tab-strip">
              <button
                type="button"
                className={`tab-btn ${adminTab === 'providers' ? 'active' : ''}`}
                onClick={() => setAdminTab('providers')}
              >
                Providers ({adminData.providers.length})
              </button>
              <button
                type="button"
                className={`tab-btn ${adminTab === 'requests' ? 'active' : ''}`}
                onClick={() => setAdminTab('requests')}
              >
                Job Requests ({adminData.requests.length})
              </button>
              <button
                type="button"
                className={`tab-btn ${adminTab === 'reviews' ? 'active' : ''}`}
                onClick={() => setAdminTab('reviews')}
              >
                Reviews ({adminData.recentReviews.length})
              </button>
              <button
                type="button"
                className={`tab-btn ${adminTab === 'users' ? 'active' : ''}`}
                onClick={() => setAdminTab('users')}
              >
                Users ({adminData.users?.length || 0})
              </button>
            </div>

            {adminTab === 'providers' && (
              <div className="job-card table-scroll">
                <table className="clean-table">
                  <thead>
                    <tr>
                      <th>Specialist</th>
                      <th>Specialty & Area</th>
                      <th>Rate</th>
                      <th>Avg Rating / Jobs</th>
                      <th>Trust Score</th>
                      <th>Verification</th>
                    </tr>
                  </thead>
                  <tbody>
                    {adminData.providers.map((p) => (
                      <tr key={p._id}>
                        <td>
                          <strong>{p.user?.name}</strong>
                          <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
                            {p.user?.email}
                          </div>
                        </td>
                        <td>
                          {p.category} · {p.area}
                        </td>
                        <td style={{ fontFamily: 'var(--font-mono)' }}>₹{p.hourlyRate}/hr</td>
                        <td>
                          {p.averageRating}★ · {p.completedJobs} jobs
                        </td>
                        <td>
                          <strong>{p.trustScore}/100</strong>
                        </td>
                        <td>
                          <button
                            type="button"
                            onClick={() => handleVerifyToggle(p._id)}
                            className={`btn btn-sm ${p.verified ? 'btn-pine' : 'btn-outline'}`}
                          >
                            {p.verified ? '✓ Verified' : 'Verify Pro'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {adminTab === 'requests' && (
              <div className="job-card">
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                    flexWrap: 'wrap',
                    marginBottom: 14,
                  }}
                >
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {['all', 'requested', 'accepted', 'completed', 'rejected'].map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setAdminRequestStatus(st)}
                        className={`btn btn-sm ${adminRequestStatus === st ? 'btn-pine' : 'btn-outline'}`}
                      >
                        {st.charAt(0).toUpperCase() + st.slice(1)}
                      </button>
                    ))}
                  </div>
                  <input
                    type="search"
                    className="input-control"
                    style={{ maxWidth: 260, padding: '8px 12px' }}
                    placeholder="Filter by service, area, or name..."
                    value={adminSearch}
                    onChange={(e) => setAdminSearch(e.target.value)}
                  />
                </div>

                <div className="table-scroll">
                  <table className="clean-table">
                    <thead>
                      <tr>
                        <th>Service</th>
                        <th>Customer</th>
                        <th>Provider</th>
                        <th>Schedule</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {adminData.requests
                        .filter((r) => {
                          if (adminRequestStatus !== 'all' && r.status !== adminRequestStatus) {
                            return false;
                          }
                          if (!adminSearch.trim()) return true;
                          const q = adminSearch.trim().toLowerCase();
                          return [
                            r.serviceTitle,
                            r.area,
                            r.customer?.name,
                            r.provider?.user?.name,
                            r.provider?.category,
                          ]
                            .filter(Boolean)
                            .join(' ')
                            .toLowerCase()
                            .includes(q);
                        })
                        .map((r) => (
                          <tr key={r._id}>
                            <td>
                              <strong>{r.serviceTitle}</strong>
                              <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>{r.area}</div>
                            </td>
                            <td>{r.customer?.name}</td>
                            <td>
                              {r.provider?.user?.name} ({r.provider?.category})
                            </td>
                            <td>
                              {r.preferredDate} · {r.preferredSlot}
                            </td>
                            <td>
                              <span className={`status-badge status-${r.status}`}>{r.status}</span>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {adminTab === 'reviews' && (
              <div className="reviews-grid">
                {adminData.recentReviews.map((rev) => (
                  <article key={rev._id} className="review-card">
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                        <strong style={{ color: '#C07A28' }}>{rev.rating}.0 ★</strong>
                        <button
                          type="button"
                          className="btn btn-danger-ghost btn-sm"
                          onClick={() => handleDeleteReview(rev._id)}
                        >
                          Remove
                        </button>
                      </div>
                      <p style={{ margin: '0 0 10px' }}>“{rev.comment}”</p>
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>
                      {rev.customer?.name} → {rev.provider?.user?.name}
                    </div>
                  </article>
                ))}
              </div>
            )}

            {adminTab === 'users' && (
              <div className="job-card table-scroll">
                <table className="clean-table">
                  <thead>
                    <tr>
                      <th>Member</th>
                      <th>Role</th>
                      <th>Gurugram Sector</th>
                      <th>Joined</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(adminData.users || []).map((u) => (
                      <tr key={u._id}>
                        <td>
                          <strong>{u.name}</strong>
                          <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>{u.email}</div>
                        </td>
                        <td>
                          <span className={`role-chip ${u.role}`}>{u.role}</span>
                        </td>
                        <td>{u.area || 'Gurugram'}</td>
                        <td style={{ fontSize: 12.5, color: 'var(--ink-secondary)' }}>
                          {new Date(u.createdAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </main>
    );
  }

  // ==================== CUSTOMER & PROVIDER DESK ====================
  const filteredRequests =
    statusFilter === 'all' ? requests : requests.filter((r) => r.status === statusFilter);

  const countBy = (st) => requests.filter((r) => r.status === st).length;

  return (
    <main className="container page-shell">
      <div className="dashboard-hero">
        <div>
          <div className="section-kicker">
            {user.role === 'provider' ? 'Specialist Workspace' : 'Customer Workspace'}
          </div>
          <h1 className="section-title">
            {user.role === 'provider' ? `${user.name}'s Craft Desk` : `Hello, ${user.name}`}
          </h1>
          <p style={{ margin: '6px 0 0', color: 'var(--ink-secondary)' }}>
            {user.role === 'provider'
              ? 'Accept or decline incoming job requests, mark work completed, and manage your skills & rates.'
              : 'Track your service requests from requested to completed, then rate specialists to update their Trust Score.'}
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          {user.role === 'provider' && providerData && (
            <div className="trust-badge-box" style={{ padding: '10px 14px' }}>
              <TrustGauge score={providerData.trustScore} size={50} />
              <div className="trust-breakdown">
                <span className="trust-label-tiny">Your Live Trust</span>
                <span className="trust-sub-stats">
                  {providerData.averageRating}★ · {providerData.completedJobs} completed
                </span>
              </div>
            </div>
          )}

          {user.role === 'customer' && (
            <Link to="/" className="btn btn-copper">
              <span>Find Another Specialist</span>
              <ArrowRightIcon size={15} />
            </Link>
          )}
        </div>
      </div>

      <div className="stats-row">
        <div className="stat-card dark">
          <div className="trust-label-tiny" style={{ color: 'var(--brass-300)' }}>
            Pending Requests
          </div>
          <div className="stat-value">{countBy('requested')}</div>
          <div style={{ fontSize: 12.5, opacity: 0.8 }}>Awaiting response</div>
        </div>
        <div className="stat-card">
          <div className="trust-label-tiny">Accepted / Active</div>
          <div className="stat-value">{countBy('accepted')}</div>
          <div style={{ fontSize: 12.5, color: 'var(--ink-secondary)' }}>Scheduled visits</div>
        </div>
        <div className="stat-card">
          <div className="trust-label-tiny">Completed</div>
          <div className="stat-value">{countBy('completed')}</div>
          <div style={{ fontSize: 12.5, color: 'var(--ink-secondary)' }}>
            {user.role === 'provider' ? 'Verified finished jobs' : 'Your completed visits'}
          </div>
        </div>
        <div className="stat-card">
          <div className="trust-label-tiny">
            {user.role === 'provider' ? 'Hourly Rate' : 'To Review'}
          </div>
          <div className="stat-value">
            {user.role === 'provider'
              ? `₹${providerData?.hourlyRate || 0}`
              : requests.filter((r) => r.status === 'completed' && !r.review).length}
          </div>
          <div style={{ fontSize: 12.5, color: 'var(--ink-secondary)' }}>
            {user.role === 'provider' ? providerData?.area : 'Completed jobs awaiting rating'}
          </div>
        </div>
      </div>

      {user.role === 'provider' && (
        <div className="tab-strip">
          <button
            type="button"
            className={`tab-btn ${providerTab === 'jobs' ? 'active' : ''}`}
            onClick={() => setProviderTab('jobs')}
          >
            Incoming & Active Jobs ({requests.length})
          </button>
          <button
            type="button"
            className={`tab-btn ${providerTab === 'profile' ? 'active' : ''}`}
            onClick={() => setProviderTab('profile')}
          >
            Edit Skills, Area & Rates
          </button>
        </div>
      )}

      {user.role === 'provider' && providerTab === 'profile' ? (
        <section className="job-card">
          <h2 style={{ margin: '0 0 6px' }}>Specialist Profile & Rates</h2>
          <p style={{ margin: '0 0 20px', color: 'var(--ink-secondary)', fontSize: 13.5 }}>
            Customers search FixNear by specialty, neighborhood area, and skills.
          </p>

          <form onSubmit={handleSaveProviderProfile} className="form-grid">
            <div className="form-row-2">
              <div className="field-group">
                <label htmlFor="editCategory">Trade / Category</label>
                <select
                  id="editCategory"
                  className="input-control"
                  value={profileForm.category}
                  onChange={(e) => setProfileForm((f) => ({ ...f, category: e.target.value }))}
                >
                  <option value="Plumber">Plumber</option>
                  <option value="Electrician">Electrician</option>
                  <option value="Tutor">Tutor</option>
                  <option value="Carpenter">Carpenter</option>
                  <option value="Appliance Tech">Appliance Tech</option>
                  <option value="Painter">Painter</option>
                </select>
              </div>
              <div className="field-group">
                <label htmlFor="editArea">Gurugram Service Sector</label>
                <select
                  id="editArea"
                  className="input-control"
                  value={profileForm.area}
                  onChange={(e) => setProfileForm((f) => ({ ...f, area: e.target.value }))}
                >
                  {GURUGRAM_SECTORS.map((sec) => (
                    <option key={sec} value={sec}>
                      {sec}
                    </option>
                  ))}
                  {!GURUGRAM_SECTORS.includes(profileForm.area) && profileForm.area && (
                    <option value={profileForm.area}>{profileForm.area}</option>
                  )}
                </select>
              </div>
            </div>

            <div className="form-row-2">
              <div className="field-group">
                <label htmlFor="editHeadline">Specialist Headline</label>
                <input
                  id="editHeadline"
                  className="input-control"
                  required
                  value={profileForm.headline}
                  onChange={(e) => setProfileForm((f) => ({ ...f, headline: e.target.value }))}
                />
              </div>

              <div className="field-group">
                <label htmlFor="editSkills">Skills (comma-separated)</label>
                <input
                  id="editSkills"
                  className="input-control"
                  required
                  value={profileForm.skills}
                  onChange={(e) => setProfileForm((f) => ({ ...f, skills: e.target.value }))}
                />
              </div>
            </div>

            <div className="form-row-2">
              <div className="field-group">
                <label htmlFor="editHourly">Hourly Rate (₹)</label>
                <input
                  id="editHourly"
                  type="number"
                  min={100}
                  className="input-control"
                  required
                  value={profileForm.hourlyRate}
                  onChange={(e) =>
                    setProfileForm((f) => ({ ...f, hourlyRate: Number(e.target.value) }))
                  }
                />
              </div>
              <div className="field-group">
                <label htmlFor="editVisit">Inspection / Visit Fee (₹)</label>
                <input
                  id="editVisit"
                  type="number"
                  min={0}
                  className="input-control"
                  value={profileForm.visitFee}
                  onChange={(e) =>
                    setProfileForm((f) => ({ ...f, visitFee: Number(e.target.value) }))
                  }
                />
              </div>
            </div>

            <div className="form-row-2">
              <div className="field-group">
                <label htmlFor="editAvail">Availability</label>
                <select
                  id="editAvail"
                  className="input-control"
                  value={profileForm.availability}
                  onChange={(e) =>
                    setProfileForm((f) => ({ ...f, availability: e.target.value }))
                  }
                >
                  <option value="Available Today">Available Today</option>
                  <option value="Next-Day">Next-Day</option>
                  <option value="Busy">Busy</option>
                </select>
              </div>
              <div className="field-group">
                <label htmlFor="editResp">Typical Reply Time (mins)</label>
                <input
                  id="editResp"
                  type="number"
                  min={5}
                  className="input-control"
                  value={profileForm.responseTimeMins}
                  onChange={(e) =>
                    setProfileForm((f) => ({
                      ...f,
                      responseTimeMins: Number(e.target.value),
                    }))
                  }
                />
              </div>
            </div>

            <div className="field-group">
              <label htmlFor="editBio">About your craft & approach</label>
              <textarea
                id="editBio"
                rows={3}
                className="input-control"
                value={profileForm.bio}
                onChange={(e) => setProfileForm((f) => ({ ...f, bio: e.target.value }))}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="submit" className="btn btn-pine">
                Save Profile Updates
              </button>
            </div>
          </form>
        </section>
      ) : (
        <section>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 14,
              flexWrap: 'wrap',
              gap: 10,
            }}
          >
            <h2 style={{ margin: 0, fontSize: 20 }}>Service Requests</h2>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {['all', 'requested', 'accepted', 'completed', 'rejected'].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`btn btn-sm ${statusFilter === st ? 'btn-pine' : 'btn-outline'}`}
                >
                  {st.charAt(0).toUpperCase() + st.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <p>Loading requests...</p>
          ) : filteredRequests.length === 0 ? (
            <div className="job-card">
              <p style={{ margin: 0, color: 'var(--ink-secondary)' }}>
                No job requests in this view yet.
              </p>
            </div>
          ) : (
            filteredRequests.map((job) => (
              <article key={job._id} className="job-card">
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    gap: 14,
                    flexWrap: 'wrap',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                      <span className={`status-badge status-${job.status}`}>{job.status}</span>
                      <span style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
                        {job.urgency} · ₹{job.quotedRate}/hr
                      </span>
                    </div>
                    <h3 style={{ margin: '8px 0 4px', fontSize: 19 }}>{job.serviceTitle}</h3>
                    <p style={{ margin: '0 0 8px', color: 'var(--ink-secondary)' }}>
                      {job.description}
                    </p>
                    <div
                      style={{
                        fontSize: 13,
                        color: 'var(--ink-secondary)',
                        display: 'flex',
                        gap: 16,
                        flexWrap: 'wrap',
                      }}
                    >
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <MapPinIcon size={14} /> {job.address} ({job.area})
                      </span>
                      <span>
                        Slot: <strong>{job.preferredDate}</strong> · {job.preferredSlot}
                      </span>
                      <span>
                        {user.role === 'provider' ? (
                          `Customer: ${job.customer?.name}`
                        ) : (
                          <>
                            Specialist:{' '}
                            <Link
                              to={`/providers/${job.provider?._id}`}
                              style={{ fontWeight: 700, color: 'var(--pine-800)' }}
                            >
                              {job.provider?.user?.name} ({job.provider?.category})
                            </Link>
                          </>
                        )}
                      </span>
                    </div>
                  </div>
                </div>

                <JobStepper status={job.status} />

                {job.providerNote && (
                  <div
                    style={{
                      padding: '10px 14px',
                      borderRadius: 'var(--radius-sm)',
                      background: 'var(--bg-travertine-soft)',
                      fontSize: 13,
                      marginBottom: 12,
                    }}
                  >
                    <strong>Provider note:</strong> {job.providerNote}
                  </div>
                )}

                {/* Provider Actions */}
                {user.role === 'provider' &&
                  ['requested', 'accepted'].includes(job.status) && (
                    <div
                      style={{
                        display: 'flex',
                        gap: 10,
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        marginTop: 8,
                      }}
                    >
                      <input
                        type="text"
                        className="input-control"
                        style={{ flex: '1 1 240px', padding: '8px 12px' }}
                        placeholder="Optional note for customer (e.g. ETA or tools carried)..."
                        value={actionNotes[job._id] || ''}
                        onChange={(e) =>
                          setActionNotes((n) => ({ ...n, [job._id]: e.target.value }))
                        }
                      />
                      {job.status === 'requested' && (
                        <>
                          <button
                            type="button"
                            className="btn btn-pine btn-sm"
                            onClick={() => handleStatusUpdate(job._id, 'accepted')}
                          >
                            Accept Job
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => handleStatusUpdate(job._id, 'rejected')}
                          >
                            Reject
                          </button>
                        </>
                      )}
                      {job.status === 'accepted' && (
                        <button
                          type="button"
                          className="btn btn-copper btn-sm"
                          onClick={() => handleStatusUpdate(job._id, 'completed')}
                        >
                          Mark Completed
                        </button>
                      )}
                    </div>
                  )}

                {/* Customer Cancel Pending Request Action */}
                {user.role === 'customer' && job.status === 'requested' && (
                  <div style={{ marginTop: 10 }}>
                    <button
                      type="button"
                      className="btn btn-danger-ghost btn-sm"
                      onClick={() => handleCancelRequest(job._id)}
                    >
                      Cancel Request
                    </button>
                  </div>
                )}

                {/* Customer Post-Job Rating Action */}
                {user.role === 'customer' && job.status === 'completed' && (
                  <div style={{ marginTop: 10 }}>
                    {job.review ? (
                      <div
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 8,
                          padding: '8px 14px',
                          borderRadius: 'var(--radius-pill)',
                          background: 'var(--pine-100)',
                          color: 'var(--pine-800)',
                          fontSize: 13,
                          fontWeight: 600,
                        }}
                      >
                        <ShieldCheckIcon size={15} />
                        <span>
                          Rated {job.review.rating}.0 ★ — “{job.review.comment}”
                        </span>
                      </div>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-copper btn-sm"
                        onClick={() => setReviewTarget(job)}
                      >
                        <StarIcon size={14} />
                        <span>Rate & Review Specialist</span>
                      </button>
                    )}
                  </div>
                )}
              </article>
            ))
          )}
        </section>
      )}

      <ReviewModal
        request={reviewTarget}
        onClose={() => setReviewTarget(null)}
        onSubmitted={() => loadWorkspace()}
      />
    </main>
  );
}
