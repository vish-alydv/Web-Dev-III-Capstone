import { Link } from 'react-router-dom';
import TrustGauge from './TrustGauge';
import { ArrowRightIcon, MapPinIcon, StarIcon } from './Icons';

function initialsOf(name = 'FN') {
  return name
    .split(' ')
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();
}

export default function ProviderCard({ provider, onBook, currentUser, index = 0 }) {
  const name = provider.user?.name || 'Local Specialist';
  const avatarColor = provider.user?.avatarColor || '#1B4332';
  const avg = provider.averageRating ? Number(provider.averageRating).toFixed(1) : 'New';

  const isOwnListing =
    currentUser?.role === 'provider' &&
    provider.user?._id &&
    String(provider.user._id) === String(currentUser._id);

  const isSameSector =
    Boolean(currentUser?.area) &&
    provider.area?.toLowerCase() === currentUser.area.toLowerCase();

  const visibleSkills = (provider.skills || []).slice(0, 2);
  const extraSkillsCount = Math.max(0, (provider.skills || []).length - 2);

  return (
    <article
      className={`provider-card ${isOwnListing ? 'provider-card-own' : ''}`}
      style={{ animationDelay: `${Math.min(index * 55, 330)}ms` }}
    >
      <div className="provider-card-top">
        <div className="provider-card-head">
          <div className="provider-identity">
            <div className="monogram-avatar" style={{ backgroundColor: avatarColor }}>
              {initialsOf(name)}
              {provider.verified && (
                <span className="verified-dot" title="Verified Gurugram specialist">
                  ✓
                </span>
              )}
            </div>
            <div className="provider-title-wrap">
              <div className="provider-name-row">
                <Link to={`/providers/${provider._id}`} className="provider-name-link">
                  <h3 className="provider-name">{name}</h3>
                </Link>
                {isOwnListing && <span className="own-listing-chip">You</span>}
                {!isOwnListing && isSameSector && (
                  <span className="sector-match-chip">Nearby</span>
                )}
              </div>
              <div className="provider-meta-line">
                <span style={{ fontWeight: 700, color: 'var(--copper-600)' }}>
                  {provider.category}
                </span>
                <span>·</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                  <MapPinIcon size={12} />
                  {provider.area}
                </span>
              </div>
            </div>
          </div>

          <div
            className="trust-compact"
            title={`Trust Score ${provider.trustScore}/100 (${avg}★ across ${provider.completedJobs} completed jobs)`}
          >
            <TrustGauge score={provider.trustScore} size={42} />
          </div>
        </div>

        <div className="provider-trust-line">
          <span className="provider-rating-stat">
            <StarIcon size={13} /> {avg}
          </span>
          <span className="dot-sep">·</span>
          <span>{provider.completedJobs} completed jobs</span>
          <span className="dot-sep">·</span>
          <span className="availability-tag">
            <span className="pulse-dot" />
            {provider.availability}
          </span>
        </div>

        <p className="provider-headline">{provider.headline}</p>

        <div className="skills-row">
          {visibleSkills.map((skill) => (
            <span key={skill} className="skill-chip">
              {skill}
            </span>
          ))}
          {extraSkillsCount > 0 && (
            <span className="skill-chip skill-chip-muted">+{extraSkillsCount}</span>
          )}
        </div>
      </div>

      <div className="provider-ledger">
        <div className="rate-block">
          <strong>₹{provider.hourlyRate}</strong>
          <span className="rate-unit">/hr</span>
        </div>

        <div className="provider-actions">
          <Link to={`/providers/${provider._id}`} className="btn-text-link">
            Profile
          </Link>

          {isOwnListing ? (
            <Link to="/dashboard" className="btn btn-pine btn-sm">
              <span>Edit</span>
              <ArrowRightIcon size={13} />
            </Link>
          ) : currentUser?.role === 'provider' ? (
            <Link to={`/providers/${provider._id}`} className="btn btn-pine btn-sm">
              <span>Dossier</span>
              <ArrowRightIcon size={13} />
            </Link>
          ) : currentUser?.role === 'admin' ? (
            <Link to="/dashboard" className="btn btn-pine btn-sm">
              <span>Manage</span>
              <ArrowRightIcon size={13} />
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => onBook(provider)}
              className="btn btn-copper btn-sm"
            >
              <span>Book</span>
              <ArrowRightIcon size={13} />
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
