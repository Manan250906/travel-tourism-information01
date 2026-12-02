import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Globe, Search, SlidersHorizontal, Sparkles } from 'lucide-react';
import { apiRequest } from '../api.js';
import DestinationCard from '../components/DestinationCard.jsx';

export default function ExplorePage() {
  const [destinations, setDestinations] = useState([]);
  const [stats, setStats] = useState(null);
  const [filtersMeta, setFiltersMeta] = useState({ regions: [], categories: [], safetyLevels: [] });

  const [query, setQuery] = useState('');
  const [region, setRegion] = useState('All');
  const [category, setCategory] = useState('All');
  const [safety, setSafety] = useState('All');
  const [maxBudget, setMaxBudget] = useState(650);
  const [sort, setSort] = useState('rating');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest('/stats').then(setStats).catch(() => {});
    apiRequest('/destinations/meta/filters').then(setFiltersMeta).catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (region !== 'All') params.set('region', region);
    if (category !== 'All') params.set('category', category);
    if (safety !== 'All') params.set('safety', safety);
    if (maxBudget < 650) params.set('maxBudget', String(maxBudget));
    params.set('sort', sort);

    apiRequest(`/destinations?${params.toString()}`)
      .then((data) => {
        if (active) setDestinations(data.destinations || []);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [query, region, category, safety, maxBudget, sort]);

  function resetFilters() {
    setQuery('');
    setRegion('All');
    setCategory('All');
    setSafety('All');
    setMaxBudget(650);
    setSort('rating');
  }

  return (
    <div>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <span className="hero-eyebrow">
              <Sparkles size={14} /> Verified Global Tourism Intelligence
            </span>
            <h1>Explore destinations with real travel logistics, stays &amp; safety insights.</h1>
            <p>
              Compare seasonal windows, daily budgets, visa guidance, local transit routes, and build
              day-by-day itineraries in one unified Tourism &amp; Travel Information System.
            </p>
            <form
              className="hero-search"
              onSubmit={(e) => {
                e.preventDefault();
              }}
            >
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search city, country, heritage, coastal, Kyoto, Jaipur..."
                aria-label="Search destinations"
              />
              <button type="submit" className="btn btn-primary">
                <Search size={16} /> Search
              </button>
            </form>
          </div>

          <div className="stats-panel" aria-label="System coverage statistics">
            <div className="stat-tile">
              <div className="stat-value">{stats ? stats.destinations : '—'}</div>
              <div className="stat-label">Curated Destinations</div>
            </div>
            <div className="stat-tile">
              <div className="stat-value">{stats ? stats.attractions : '—'}</div>
              <div className="stat-label">Verified Landmarks</div>
            </div>
            <div className="stat-tile">
              <div className="stat-value">{stats ? stats.accommodations : '—'}</div>
              <div className="stat-label">Accommodations</div>
            </div>
            <div className="stat-tile">
              <div className="stat-value">{stats ? stats.activeAdvisories : '—'}</div>
              <div className="stat-label">Active Advisories</div>
            </div>
          </div>
        </div>
      </section>

      <section className="section container">
        <div className="section-header">
          <div>
            <h2 style={{ fontSize: '1.85rem' }}>Destination Directory</h2>
            <p className="section-subtitle">
              Filter by travel style, region, safety rating, and average daily budget.
            </p>
          </div>
          <Link to="/planner" className="btn btn-outline">
            <Globe size={16} /> Open Trip Planner
          </Link>
        </div>

        <div className="pill-row" role="tablist" aria-label="Category quick filter">
          {['All', ...filtersMeta.categories].map((cat) => (
            <button
              key={cat}
              type="button"
              className={`pill ${category === cat ? 'active' : ''}`}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="filter-bar">
          <div className="field">
            <label htmlFor="region-filter">Region</label>
            <select
              id="region-filter"
              className="select"
              value={region}
              onChange={(e) => setRegion(e.target.value)}
            >
              <option value="All">All Regions</option>
              {filtersMeta.regions.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="safety-filter">Safety Tier</label>
            <select
              id="safety-filter"
              className="select"
              value={safety}
              onChange={(e) => setSafety(e.target.value)}
            >
              <option value="All">All Levels</option>
              {filtersMeta.safetyLevels.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="budget-filter">
              Max Daily Budget: {maxBudget >= 650 ? 'Any' : `$${maxBudget}/day`}
            </label>
            <input
              id="budget-filter"
              type="range"
              min="50"
              max="650"
              step="15"
              value={maxBudget}
              onChange={(e) => setMaxBudget(Number(e.target.value))}
              style={{ width: '100%', marginTop: 8 }}
            />
          </div>

          <div className="field">
            <label htmlFor="sort-filter">Sort By</label>
            <select
              id="sort-filter"
              className="select"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
            >
              <option value="rating">Highest Rated</option>
              <option value="budget_asc">Budget: Low to High</option>
              <option value="budget_desc">Budget: High to Low</option>
              <option value="name">Alphabetical (A–Z)</option>
            </select>
          </div>

          <div className="field" style={{ display: 'flex', alignItems: 'flex-end' }}>
            <button type="button" className="btn btn-outline" onClick={resetFilters} style={{ width: '100%' }}>
              <SlidersHorizontal size={15} /> Reset Filters
            </button>
          </div>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {loading ? (
          <div className="panel">Loading destinations...</div>
        ) : destinations.length === 0 ? (
          <div className="panel">
            <h3 style={{ marginBottom: 8 }}>No matching destinations found</h3>
            <p style={{ margin: '0 0 14px', color: 'var(--ink-muted)' }}>
              Try increasing your daily budget slider or clearing your active search filters.
            </p>
            <button type="button" className="btn btn-primary btn-sm" onClick={resetFilters}>
              Clear All Filters
            </button>
          </div>
        ) : (
          <div className="card-grid">
            {destinations.map((dest) => (
              <DestinationCard key={dest.id} destination={dest} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
