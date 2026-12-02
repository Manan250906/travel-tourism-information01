import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, Settings, ShieldCheck, Trash2 } from 'lucide-react';
import { apiRequest } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function AdminPage() {
  const { user, loading: authLoading } = useAuth();
  const [destinations, setDestinations] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // New Destination form
  const [destForm, setDestForm] = useState({
    name: '',
    country: '',
    region: 'Europe',
    category: 'Heritage',
    summary: '',
    description: '',
    best_season: 'May–September',
    avg_daily_budget_usd: 120,
    currency: 'EUR (€)',
    language: 'Local & English',
    climate: 'Temperate coastal',
    visa_info: 'Standard tourist entry rules apply.',
    safety_level: 'Low Risk',
    emergency_number: '112',
    is_featured: false,
  });

  // New Advisory form
  const [advForm, setAdvForm] = useState({
    destination_id: '',
    title: '',
    severity: 'Info',
    summary: '',
    source: 'WanderAtlas Editorial Desk',
  });

  async function loadAdminData() {
    try {
      const [destRes, bookRes] = await Promise.all([
        apiRequest('/destinations'),
        apiRequest('/bookings?all=true'),
      ]);
      setDestinations(destRes.destinations || []);
      setBookings(bookRes.bookings || []);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    if (user?.role === 'admin') {
      loadAdminData();
    }
  }, [user]);

  async function handleCreateDestination(e) {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      const res = await apiRequest('/destinations', {
        method: 'POST',
        body: JSON.stringify(destForm),
      });
      setMessage(`Destination "${res.destination.name}" added to directory.`);
      setDestForm({
        ...destForm,
        name: '',
        country: '',
        summary: '',
        description: '',
      });
      await loadAdminData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDeleteDestination(id) {
    setError('');
    try {
      await apiRequest(`/destinations/${id}`, { method: 'DELETE' });
      setMessage('Destination removed.');
      await loadAdminData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handlePublishAdvisory(e) {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      await apiRequest('/advisories', {
        method: 'POST',
        body: JSON.stringify({
          ...advForm,
          destination_id: advForm.destination_id ? Number(advForm.destination_id) : null,
        }),
      });
      setMessage('Travel advisory published.');
      setAdvForm({ ...advForm, title: '', summary: '' });
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleBookingDecision(id, status) {
    setError('');
    try {
      await apiRequest(`/bookings/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      await loadAdminData();
    } catch (err) {
      setError(err.message);
    }
  }

  if (authLoading) return <div className="container section"><div className="panel">Loading...</div></div>;

  if (!user || user.role !== 'admin') {
    return (
      <div className="container section">
        <div className="panel" style={{ maxWidth: 520, margin: '0 auto', textAlign: 'center' }}>
          <Settings size={34} color="var(--accent)" />
          <h2 style={{ marginTop: 10 }}>Admin / Curator Access Required</h2>
          <p style={{ color: 'var(--ink-muted)' }}>
            Sign in with the Demo Admin account on the Sign In page to add destinations, publish
            travel advisories, and confirm traveler stay inquiries.
          </p>
          <Link to="/auth" className="btn btn-dark">Go to Sign In</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container section">
      <div className="section-header">
        <div>
          <h1 style={{ fontSize: '2rem' }}>Tourism Content &amp; Operations Console</h1>
          <p className="section-subtitle">
            Curate destinations, issue live travel advisories, and approve traveler booking inquiries.
          </p>
        </div>
      </div>

      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      <div className="two-col">
        <form className="panel stack" onSubmit={handleCreateDestination}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <PlusCircle size={18} /> Add New Destination
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div className="field">
              <label htmlFor="ad-name">City / Destination</label>
              <input
                id="ad-name"
                className="input"
                value={destForm.name}
                onChange={(e) => setDestForm({ ...destForm, name: e.target.value })}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="ad-country">Country</label>
              <input
                id="ad-country"
                className="input"
                value={destForm.country}
                onChange={(e) => setDestForm({ ...destForm, country: e.target.value })}
                required
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
            <div className="field">
              <label htmlFor="ad-region">Region</label>
              <select
                id="ad-region"
                className="select"
                value={destForm.region}
                onChange={(e) => setDestForm({ ...destForm, region: e.target.value })}
              >
                <option value="Asia">Asia</option>
                <option value="Europe">Europe</option>
                <option value="Americas">Americas</option>
                <option value="Africa">Africa</option>
                <option value="Oceania">Oceania</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="ad-cat">Category</label>
              <select
                id="ad-cat"
                className="select"
                value={destForm.category}
                onChange={(e) => setDestForm({ ...destForm, category: e.target.value })}
              >
                <option value="Heritage">Heritage</option>
                <option value="Coastal">Coastal</option>
                <option value="Mountain">Mountain</option>
                <option value="Adventure">Adventure</option>
                <option value="Wellness">Wellness</option>
                <option value="Urban">Urban</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="ad-budget">Daily Budget ($)</label>
              <input
                id="ad-budget"
                type="number"
                className="input"
                value={destForm.avg_daily_budget_usd}
                onChange={(e) => setDestForm({ ...destForm, avg_daily_budget_usd: Number(e.target.value) })}
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="ad-season">Best Season</label>
            <input
              id="ad-season"
              className="input"
              value={destForm.best_season}
              onChange={(e) => setDestForm({ ...destForm, best_season: e.target.value })}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="ad-summary">Short Summary</label>
            <input
              id="ad-summary"
              className="input"
              value={destForm.summary}
              onChange={(e) => setDestForm({ ...destForm, summary: e.target.value })}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="ad-desc">Full Description</label>
            <textarea
              id="ad-desc"
              className="textarea"
              rows={3}
              value={destForm.description}
              onChange={(e) => setDestForm({ ...destForm, description: e.target.value })}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary">
            Publish Destination
          </button>
        </form>

        <div className="stack">
          <form className="panel stack" onSubmit={handlePublishAdvisory}>
            <h3>Publish Travel Advisory</h3>
            <div className="field">
              <label htmlFor="adv-dest">Target Destination</label>
              <select
                id="adv-dest"
                className="select"
                value={advForm.destination_id}
                onChange={(e) => setAdvForm({ ...advForm, destination_id: e.target.value })}
              >
                <option value="">Global (All Travelers)</option>
                {destinations.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}, {d.country}
                  </option>
                ))}
              </select>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 10 }}>
              <div className="field">
                <label htmlFor="adv-sev">Severity</label>
                <select
                  id="adv-sev"
                  className="select"
                  value={advForm.severity}
                  onChange={(e) => setAdvForm({ ...advForm, severity: e.target.value })}
                >
                  <option value="Info">Info</option>
                  <option value="Weather">Weather</option>
                  <option value="Health">Health</option>
                  <option value="Safety">Safety</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="adv-title">Advisory Title</label>
                <input
                  id="adv-title"
                  className="input"
                  value={advForm.title}
                  onChange={(e) => setAdvForm({ ...advForm, title: e.target.value })}
                  required
                />
              </div>
            </div>
            <div className="field">
              <label htmlFor="adv-summary">Summary</label>
              <textarea
                id="adv-summary"
                className="textarea"
                rows={2}
                value={advForm.summary}
                onChange={(e) => setAdvForm({ ...advForm, summary: e.target.value })}
                required
              />
            </div>
            <button type="submit" className="btn btn-dark">Publish Advisory</button>
          </form>

          <div className="panel stack">
            <h3>Traveler Stay Inquiries ({bookings.length})</h3>
            {bookings.map((b) => (
              <div key={b.id} style={{ border: '1px solid var(--border)', borderRadius: 8, padding: 12 }}>
                <div className="row-between">
                  <strong>{b.reference_code} · {b.traveler_name}</strong>
                  <span className={`badge ${b.status === 'Confirmed' ? 'badge-success' : b.status === 'Cancelled' ? 'badge-danger' : 'badge-warning'}`}>
                    {b.status}
                  </span>
                </div>
                <div style={{ fontSize: '0.86rem', color: 'var(--ink-muted)', marginTop: 4 }}>
                  {b.destination_name} · {b.accommodation_name || 'Custom Stay'} · {b.check_in} to {b.check_out} (${b.total_estimated_usd})
                </div>
                <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => handleBookingDecision(b.id, 'Confirmed')}
                  >
                    <ShieldCheck size={13} /> Confirm
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => handleBookingDecision(b.id, 'Cancelled')}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="panel" style={{ marginTop: 24 }}>
        <h3 style={{ marginBottom: 12 }}>Manage Destinations ({destinations.length})</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: 12 }}>
          {destinations.map((d) => (
            <div key={d.id} className="row-between" style={{ border: '1px solid var(--border)', borderRadius: 8, padding: 10 }}>
              <div>
                <strong>{d.name}</strong>
                <div style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>{d.country} · ${d.avg_daily_budget_usd}/day</div>
              </div>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() => handleDeleteDestination(d.id)}
                aria-label={`Delete ${d.name}`}
              >
                <Trash2 size={13} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
