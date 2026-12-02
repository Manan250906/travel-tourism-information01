import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, ArrowRight } from 'lucide-react';
import { apiRequest } from '../api.js';

export default function AdvisoriesPage() {
  const [advisories, setAdvisories] = useState([]);
  const [severity, setSeverity] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    const query = severity === 'All' ? '' : `?severity=${encodeURIComponent(severity)}`;
    apiRequest(`/advisories${query}`)
      .then((res) => setAdvisories(res.advisories || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [severity]);

  function badgeFor(sev) {
    if (sev === 'Safety') return 'badge-danger';
    if (sev === 'Weather' || sev === 'Health') return 'badge-warning';
    return 'badge-info';
  }

  return (
    <div className="container section">
      <div className="section-header">
        <div>
          <h1 style={{ fontSize: '2rem', display: 'flex', alignItems: 'center', gap: 10 }}>
            <ShieldAlert size={28} color="var(--accent)" /> Global Travel Advisories &amp; Alerts
          </h1>
          <p className="section-subtitle">
            Official seasonal weather notices, health preparedness, and local visitor etiquette guidelines.
          </p>
        </div>
      </div>

      <div className="pill-row">
        {['All', 'Info', 'Weather', 'Health', 'Safety'].map((sev) => (
          <button
            key={sev}
            type="button"
            className={`pill ${severity === sev ? 'active' : ''}`}
            onClick={() => setSeverity(sev)}
          >
            {sev}
          </button>
        ))}
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="panel">Loading advisories...</div>
      ) : advisories.length === 0 ? (
        <div className="panel">No active advisories for this category.</div>
      ) : (
        <div className="stack">
          {advisories.map((adv) => (
            <article key={adv.id} className="panel">
              <div className="row-between" style={{ marginBottom: 8 }}>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                  <span className={`badge ${badgeFor(adv.severity)}`}>{adv.severity}</span>
                  <span className="badge badge-neutral">
                    {adv.destination_name ? `${adv.destination_name}, ${adv.destination_country}` : 'Global Notice'}
                  </span>
                </div>
                <span style={{ fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
                  Effective {adv.effective_date} · Source: {adv.source}
                </span>
              </div>

              <h3 style={{ marginBottom: 6 }}>{adv.title}</h3>
              <p style={{ margin: '0 0 12px', color: 'var(--ink-muted)' }}>{adv.summary}</p>

              {adv.destination_slug && (
                <Link to={`/destinations/${adv.destination_slug}`} className="btn btn-outline btn-sm">
                  Open {adv.destination_name} Travel Guide <ArrowRight size={14} />
                </Link>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
