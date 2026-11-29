import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ArrowRightIcon, BrandMark, MapPinIcon } from './Icons';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <header className="site-header">
      <div className="container navbar-inner">
        <Link to="/" className="brand-lockup">
          <BrandMark size={34} />
          <div className="brand-text">
            <span className="brand-name">FixNear</span>
            <span className="brand-sub">Neighborhood Craft</span>
          </div>
        </Link>

        <nav className="nav-links" aria-label="Main navigation">
          <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Explore Pros
          </NavLink>
          <a href="/#specialties" className="nav-link">
            Specialties
          </a>
          <a href="/#trust-standard" className="nav-link">
            Trust Score
          </a>
          {user && (
            <NavLink
              to="/dashboard"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              {user.role === 'admin'
                ? 'Admin Console'
                : user.role === 'provider'
                  ? 'Provider Desk'
                  : 'My Jobs'}
            </NavLink>
          )}
        </nav>

        <div className="nav-actions">
          <span className="area-pill">
            <MapPinIcon size={14} />
            <span>{user?.area ? `${user.area}, Gurugram` : 'Gurugram, NCR'}</span>
          </span>

          {user ? (
            <>
              <Link to="/dashboard" className="btn btn-outline btn-sm">
                <span>{user.name.split(' ')[0]}</span>
                <span className={`role-chip ${user.role}`}>{user.role}</span>
              </Link>
              <button type="button" onClick={handleLogout} className="btn btn-ghost btn-sm">
                Sign out
              </button>
            </>
          ) : (
            <Link to="/auth" className="btn btn-pine btn-sm">
              <span>Join FixNear</span>
              <ArrowRightIcon size={14} />
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
