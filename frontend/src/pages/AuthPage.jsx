import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ArrowRightIcon, ShieldCheckIcon } from '../components/Icons';

const DEMO_USERS = [
  {
    label: 'Customer',
    sub: 'Ananya Rao',
    email: 'ananya@fixnear.in',
    pass: 'Customer@123',
  },
  {
    label: 'Provider',
    sub: 'Arjun (Plumber)',
    email: 'provider@fixnear.in',
    pass: 'Provider@123',
  },
  {
    label: 'Admin',
    sub: 'Vikram · Platform',
    email: 'admin@fixnear.in',
    pass: 'Admin@123',
  },
];

export default function AuthPage() {
  const [searchParams] = useSearchParams();
  const initialMode = searchParams.get('mode') === 'register' ? 'register' : 'login';

  const { user, login, register } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [mode, setMode] = useState(initialMode);
  const [submitting, setSubmitting] = useState(false);

  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [regForm, setRegForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'customer',
    area: 'DLF Phase 1',
    phone: '',
    category: 'Plumber',
    headline: '',
    skills: 'Pipe Fitting, Leak Diagnostics',
    hourlyRate: 499,
    visitFee: 149,
    experienceYears: 3,
    bio: '',
  });

  useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await login(loginForm.email, loginForm.password);
      addToast(`Welcome back, ${res.user.name}!`, 'success');
      navigate('/dashboard');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickDemo = async (demo) => {
    setSubmitting(true);
    try {
      const res = await login(demo.email, demo.pass);
      addToast(`Signed in as ${res.user.name} (${res.user.role})`, 'success');
      navigate('/dashboard');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await register(regForm);
      addToast(`Account created for ${res.user.name}!`, 'success');
      navigate('/dashboard');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="container">
      <div className="auth-split">
        <aside className="auth-editorial-panel">
          <div>
            <div className="section-kicker" style={{ color: 'var(--brass-300)' }}>
              FixNear Member Access
            </div>
            <h1
              className="hero-title"
              style={{ color: '#F8F5F0', fontSize: 'clamp(40px, 4.4vw, 58px)', marginTop: 8 }}
            >
              Neighborhood
              <br />
              Trust, Built
              <br />
              <span className="hero-title-italic" style={{ color: 'var(--brass-300)' }}>
                transparently.
              </span>
            </h1>
            <p style={{ color: 'rgba(248, 245, 240, 0.8)', maxWidth: 420 }}>
              Dedicated workspaces for Homeowners, Local Specialists, and Platform Admins—with
              encrypted sign-in, verified job tracking, and real neighbor ratings.
            </p>
          </div>

          <div
            style={{
              marginTop: 28,
              paddingTop: 22,
              borderTop: '1px solid rgba(255,255,255,0.14)',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                fontSize: 12.5,
                fontWeight: 700,
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                color: 'var(--brass-300)',
              }}
            >
              <ShieldCheckIcon size={16} />
              <span>1-Click Demo Role Access</span>
            </div>
            <div className="demo-accounts-grid">
              {DEMO_USERS.map((d) => (
                <button
                  key={d.label}
                  type="button"
                  disabled={submitting}
                  onClick={() => handleQuickDemo(d)}
                  className="demo-pill-btn"
                >
                  <div style={{ fontWeight: 700 }}>{d.label}</div>
                  <div style={{ opacity: 0.78, fontSize: 11 }}>{d.sub}</div>
                </button>
              ))}
            </div>
          </div>
        </aside>

        <section className="auth-form-panel">
          <div className="tab-strip">
            <button
              type="button"
              className={`tab-btn ${mode === 'login' ? 'active' : ''}`}
              onClick={() => setMode('login')}
            >
              Sign In
            </button>
            <button
              type="button"
              className={`tab-btn ${mode === 'register' ? 'active' : ''}`}
              onClick={() => setMode('register')}
            >
              Create Account
            </button>
          </div>

          {mode === 'login' ? (
            <form onSubmit={handleLogin} className="form-grid">
              <h2 style={{ margin: '0 0 4px' }}>Welcome back</h2>
              <p style={{ margin: '0 0 12px', color: 'var(--ink-secondary)', fontSize: 13.5 }}>
                Sign in with your FixNear email or use a demo role on the left.
              </p>

              <div className="field-group">
                <label htmlFor="loginEmail">Email Address</label>
                <input
                  id="loginEmail"
                  type="email"
                  required
                  className="input-control"
                  value={loginForm.email}
                  onChange={(e) => setLoginForm((f) => ({ ...f, email: e.target.value }))}
                  placeholder="you@example.com"
                />
              </div>

              <div className="field-group">
                <label htmlFor="loginPass">Password</label>
                <input
                  id="loginPass"
                  type="password"
                  required
                  className="input-control"
                  value={loginForm.password}
                  onChange={(e) => setLoginForm((f) => ({ ...f, password: e.target.value }))}
                  placeholder="••••••••"
                />
              </div>

              <button type="submit" className="btn btn-copper" disabled={submitting}>
                <span>{submitting ? 'Signing in...' : 'Sign In'}</span>
                <ArrowRightIcon size={15} />
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="form-grid">
              <h2 style={{ margin: '0 0 4px' }}>Join FixNear</h2>
              <p style={{ margin: '0 0 8px', color: 'var(--ink-secondary)', fontSize: 13.5 }}>
                Book local craftspeople as a customer or build your Trust Score as a specialist.
              </p>

              <div className="form-row-2">
                <div className="field-group">
                  <label htmlFor="regRole">I want to join as</label>
                  <select
                    id="regRole"
                    className="input-control"
                    value={regForm.role}
                    onChange={(e) => setRegForm((f) => ({ ...f, role: e.target.value }))}
                  >
                    <option value="customer">Customer (Hire Pros)</option>
                    <option value="provider">Service Provider</option>
                  </select>
                </div>

                <div className="field-group">
                  <label htmlFor="regArea">Gurugram Sector / Locality</label>
                  <select
                    id="regArea"
                    className="input-control"
                    value={regForm.area}
                    onChange={(e) => setRegForm((f) => ({ ...f, area: e.target.value }))}
                  >
                    <option value="DLF Phase 1">DLF Phase 1</option>
                    <option value="DLF Phase 2">DLF Phase 2</option>
                    <option value="DLF Phase 4">DLF Phase 4</option>
                    <option value="Sushant Lok 1">Sushant Lok 1</option>
                    <option value="Golf Course Road">Golf Course Road</option>
                    <option value="Sohna Road">Sohna Road</option>
                    <option value="Sector 14">Sector 14</option>
                    <option value="Sector 45">Sector 45</option>
                    <option value="Sector 56">Sector 56</option>
                    <option value="South City 1">South City 1</option>
                    <option value="Palam Vihar">Palam Vihar</option>
                  </select>
                </div>
              </div>

              <div className="form-row-2">
                <div className="field-group">
                  <label htmlFor="regName">Full Name</label>
                  <input
                    id="regName"
                    className="input-control"
                    required
                    value={regForm.name}
                    onChange={(e) => setRegForm((f) => ({ ...f, name: e.target.value }))}
                    placeholder="Aarav Nair"
                  />
                </div>
                <div className="field-group">
                  <label htmlFor="regPhone">Phone</label>
                  <input
                    id="regPhone"
                    className="input-control"
                    value={regForm.phone}
                    onChange={(e) => setRegForm((f) => ({ ...f, phone: e.target.value }))}
                    placeholder="+91 98..."
                  />
                </div>
              </div>

              <div className="form-row-2">
                <div className="field-group">
                  <label htmlFor="regEmail">Email</label>
                  <input
                    id="regEmail"
                    type="email"
                    className="input-control"
                    required
                    value={regForm.email}
                    onChange={(e) => setRegForm((f) => ({ ...f, email: e.target.value }))}
                  />
                </div>
                <div className="field-group">
                  <label htmlFor="regPassword">Password (min 6 chars)</label>
                  <input
                    id="regPassword"
                    type="password"
                    minLength={6}
                    className="input-control"
                    required
                    value={regForm.password}
                    onChange={(e) => setRegForm((f) => ({ ...f, password: e.target.value }))}
                  />
                </div>
              </div>

              {regForm.role === 'provider' && (
                <div
                  style={{
                    padding: 16,
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--bg-travertine-soft)',
                    border: '1px solid var(--border-hairline)',
                    display: 'grid',
                    gap: 12,
                  }}
                >
                  <div className="form-row-2">
                    <div className="field-group">
                      <label htmlFor="provCat">Specialty</label>
                      <select
                        id="provCat"
                        className="input-control"
                        value={regForm.category}
                        onChange={(e) =>
                          setRegForm((f) => ({ ...f, category: e.target.value }))
                        }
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
                      <label htmlFor="provRate">Hourly Rate (₹)</label>
                      <input
                        id="provRate"
                        type="number"
                        min={100}
                        className="input-control"
                        value={regForm.hourlyRate}
                        onChange={(e) =>
                          setRegForm((f) => ({ ...f, hourlyRate: Number(e.target.value) }))
                        }
                      />
                    </div>
                  </div>
                  <div className="field-group">
                    <label htmlFor="provHead">Headline</label>
                    <input
                      id="provHead"
                      className="input-control"
                      value={regForm.headline}
                      onChange={(e) =>
                        setRegForm((f) => ({ ...f, headline: e.target.value }))
                      }
                      placeholder="e.g., Residential Leak & Brass Pipe Specialist"
                    />
                  </div>
                  <div className="field-group">
                    <label htmlFor="provSkills">Skills (comma separated)</label>
                    <input
                      id="provSkills"
                      className="input-control"
                      value={regForm.skills}
                      onChange={(e) => setRegForm((f) => ({ ...f, skills: e.target.value }))}
                    />
                  </div>
                </div>
              )}

              <button type="submit" className="btn btn-pine" disabled={submitting}>
                <span>{submitting ? 'Creating account...' : 'Create FixNear Account'}</span>
                <ArrowRightIcon size={15} />
              </button>
            </form>
          )}
        </section>
      </div>
    </main>
  );
}
