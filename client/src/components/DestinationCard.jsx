import { Link } from 'react-router-dom';
import { MapPin, Star, Calendar, DollarSign, ShieldCheck } from 'lucide-react';

export default function DestinationCard({ destination }) {
  const safetyClass =
    destination.safety_level === 'Low Risk' ? 'badge-success' : 'badge-warning';

  return (
    <article className="card">
      <div className="card-media">
        <img src={destination.cover_image} alt={`${destination.name}, ${destination.country}`} />
        <span className="badge badge-dark card-badge-tl">{destination.category}</span>
        {destination.is_featured === 1 && (
          <span className="badge badge-accent card-badge-tr">Featured</span>
        )}
      </div>

      <div className="card-body">
        <div className="card-meta">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <MapPin size={14} /> {destination.country} · {destination.region}
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontWeight: 700, color: '#0f2936' }}>
            <Star size={14} fill="#e59819" color="#e59819" /> {destination.rating_avg || 'New'} ({destination.review_count})
          </span>
        </div>

        <h3 style={{ fontSize: '1.28rem' }}>{destination.name}</h3>
        <p style={{ margin: 0, color: 'var(--ink-muted)', fontSize: '0.92rem' }}>
          {destination.summary}
        </p>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 4 }}>
          <span className={`badge ${safetyClass}`}>
            <ShieldCheck size={12} /> {destination.safety_level}
          </span>
          <span className="badge badge-neutral">
            <Calendar size={12} /> {destination.best_season}
          </span>
        </div>

        <div className="card-footer">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, fontWeight: 700 }}>
            <DollarSign size={15} /> {destination.avg_daily_budget_usd}/day
          </span>
          <Link to={`/destinations/${destination.slug}`} className="btn btn-dark btn-sm">
            View Guide
          </Link>
        </div>
      </div>
    </article>
  );
}
