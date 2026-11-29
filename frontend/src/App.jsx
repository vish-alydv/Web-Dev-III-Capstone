import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import AuthPage from './pages/AuthPage';
import ProviderDetailPage from './pages/ProviderDetailPage';
import DashboardPage from './pages/DashboardPage';
import { BrandMark } from './components/Icons';

const FOOTER_TRADES = ['Plumber', 'Electrician', 'Tutor', 'Carpenter', 'Appliance Tech', 'Painter'];

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
          <Navbar />
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/auth" element={<AuthPage />} />
            <Route path="/providers/:id" element={<ProviderDetailPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
          </Routes>
          <footer className="site-footer">
            <div className="container footer-grid">
              <div style={{ maxWidth: 420 }}>
                <div className="brand-lockup" style={{ marginBottom: 10 }}>
                  <BrandMark size={28} />
                  <div className="brand-text">
                    <span className="brand-name" style={{ fontSize: 20 }}>
                      FixNear
                    </span>
                    <span className="brand-sub">Gurugram Neighborhood Craft</span>
                  </div>
                </div>
                <p style={{ margin: 0, fontSize: 13, color: 'var(--ink-secondary)' }}>
                  Connecting Gurugram homes across DLF Phases, Sushant Lok, Golf Course Road,
                  and Sohna Road with verified local craftspeople and 1-on-1 tutors.
                </p>
              </div>

              <div>
                <div
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                    color: 'var(--ink-muted)',
                    marginBottom: 10,
                  }}
                >
                  Browse Gurugram Trades
                </div>
                <div className="footer-trades">
                  {FOOTER_TRADES.map((trade) => (
                    <Link
                      key={trade}
                      to={`/?service=${encodeURIComponent(trade)}#directory`}
                      className="footer-trade-link"
                    >
                      {trade}
                    </Link>
                  ))}
                  <Link to="/auth" className="footer-trade-link">
                    Join / Sign In
                  </Link>
                </div>
              </div>
            </div>
          </footer>
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  );
}
