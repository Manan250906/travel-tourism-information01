import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bus,
  Calendar,
  CloudSun,
  Compass,
  DollarSign,
  Hotel,
  Landmark,
  Languages,
  MapPin,
  PhoneCall,
  PlusCircle,
  ShieldAlert,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { apiRequest } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function DestinationDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [dossier, setDossier] = useState(null);
  const [activeTab, setActiveTab] = useState('attractions');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  // Review state
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [visitMonth, setVisitMonth] = useState('October 2026');
  const [submittingReview, setSubmittingReview] = useState(false);

  // Booking modal state
  const [bookingStay, setBookingStay] = useState(null);
  const [checkIn, setCheckIn] = useState('2026-12-15');
  const [checkOut, setCheckOut] = useState('2026-12-18');
  const [guests, setGuests] = useState(2);
  const [specialRequests, setSpecialRequests] = useState('');
  const [bookingBusy, setBookingBusy] = useState(false);

  async function loadDossier() {
    setLoading(true);
    setError('');
    try {
      const data = await apiRequest(`/destinations/${slug}`);
      setDossier(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDossier();
  }, [slug]);

  async function handleQuickCreateTrip() {
    if (!user) {
      navigate('/auth');
      return;
    }
    try {
      const res = await apiRequest('/itineraries', {
        method: 'POST',
        body: JSON.stringify({
          destination_id: dossier.destination.id,
          title: `${dossier.destination.name} Explorer Trip`,
          start_date: '2026-12-15',
          end_date: '2026-12-19',
          travelers_count: 2,
          budget_usd: dossier.destination.avg_daily_budget_usd * 4,
          notes: `Auto-created from ${dossier.destination.name} Travel Dossier`,
        }),
      });
      setFeedback(`Created itinerary "${res.itinerary.title}". Opening Trip Planner...`);
      setTimeout(() => navigate('/planner'), 900);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleReviewSubmit(e) {
    e.preventDefault();
    if (!user) {
      navigate('/auth');
      return;
    }
    setSubmittingReview(true);
    setError('');
    setFeedback('');
    try {
      await apiRequest(`/destinations/${dossier.destination.id}/reviews`, {
        method: 'POST',
        body: JSON.stringify({
          rating: Number(reviewRating),
          title: reviewTitle,
          comment: reviewComment,
          visit_month: visitMonth,
        }),
      });
      setReviewTitle('');
      setReviewComment('');
      setFeedback('Thank you! Your traveler review has been published.');
      await loadDossier();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmittingReview(false);
    }
  }

  async function handleBookingSubmit(e) {
    e.preventDefault();
    if (!user) {
      navigate('/auth');
      return;
    }
    setBookingBusy(true);
    setError('');
    try {
      const res = await apiRequest('/bookings', {
        method: 'POST',
        body: JSON.stringify({
          destination_id: dossier.destination.id,
          accommodation_id: bookingStay?.id || null,
          check_in: checkIn,
          check_out: checkOut,
          guests: Number(guests),
          special_requests: specialRequests,
        }),
      });
      setBookingStay(null);
      setSpecialRequests('');
      setFeedback(
        `Booking request submitted! Reference: ${res.booking.reference_code} (Est. $${res.booking.total_estimated_usd}). View it in Trip Planner.`
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setBookingBusy(false);
    }
  }

  if (loading) {
    return (
      <div className="container section">
        <div className="panel">Loading destination travel dossier...</div>
      </div>
    );
  }

  if (error && !dossier) {
    return (
      <div className="container section">
        <div className="alert alert-error">{error}</div>
        <Link to="/" className="btn btn-outline">
          <ArrowLeft size={16} /> Back to Explore
        </Link>
      </div>
    );
  }

  const { destination, attractions, accommodations, transportOptions, advisories, reviews } = dossier;

  return (
    <div className="container">
      <div style={{ marginTop: 22 }}>
        <Link to="/" className="btn btn-outline btn-sm">
          <ArrowLeft size={14} /> Back to Directory
        </Link>
      </div>

      <section className="dossier-hero">
        <div className="dossier-hero-text">
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <span className="badge badge-accent">{destination.category}</span>
            <span className="badge badge-dark">{destination.region}</span>
            <span className="badge badge-success">
              <ShieldCheck size={12} /> {destination.safety_level}
            </span>
          </div>
          <h1 style={{ fontSize: '2.4rem' }}>
            {destination.name}, {destination.country}
          </h1>
          <p style={{ margin: 0, color: 'rgba(255,255,255,0.88)' }}>{destination.description}</p>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 8 }}>
            <button type="button" className="btn btn-primary" onClick={handleQuickCreateTrip}>
              <PlusCircle size={16} /> Plan Trip Here
            </button>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => {
                if (!user) return navigate('/auth');
                setBookingStay(accommodations[0] || { id: null, name: `${destination.name} Custom Stay`, price_per_night_usd: destination.avg_daily_budget_usd });
              }}
            >
              <Hotel size={16} /> Request Stay Inquiry
            </button>
          </div>
        </div>
        <div className="dossier-hero-media">
          <img src={destination.cover_image} alt={destination.name} />
        </div>
      </section>

      {feedback && <div className="alert alert-success" style={{ marginTop: 18 }}>{feedback}</div>}
      {error && <div className="alert alert-error" style={{ marginTop: 18 }}>{error}</div>}

      <section className="facts-grid" aria-label="Destination key travel facts">
        <div className="fact-box">
          <div className="fact-label"><Calendar size={14} /> Best Season</div>
          <div className="fact-value">{destination.best_season}</div>
        </div>
        <div className="fact-box">
          <div className="fact-label"><DollarSign size={14} /> Avg Daily Budget</div>
          <div className="fact-value">${destination.avg_daily_budget_usd} USD / day</div>
        </div>
        <div className="fact-box">
          <div className="fact-label"><Compass size={14} /> Currency</div>
          <div className="fact-value">{destination.currency}</div>
        </div>
        <div className="fact-box">
          <div className="fact-label"><Languages size={14} /> Languages</div>
          <div className="fact-value">{destination.language}</div>
        </div>
        <div className="fact-box">
          <div className="fact-label"><CloudSun size={14} /> Climate</div>
          <div className="fact-value">{destination.climate}</div>
        </div>
        <div className="fact-box">
          <div className="fact-label"><PhoneCall size={14} /> Emergency</div>
          <div className="fact-value">{destination.emergency_number}</div>
        </div>
        <div className="fact-box">
          <div className="fact-label"><MapPin size={14} /> Coordinates</div>
          <div className="fact-value">{destination.latitude.toFixed(2)}, {destination.longitude.toFixed(2)}</div>
        </div>
        <div className="fact-box">
          <div className="fact-label"><Star size={14} /> Traveler Score</div>
          <div className="fact-value">{destination.rating_avg} / 5 ({destination.review_count} reviews)</div>
        </div>
      </section>

      <div className="alert alert-info">
        <strong>Entry &amp; Visa Guidance:</strong> {destination.visa_info}
      </div>

      <div className="tabs" role="tablist">
        <button
          type="button"
          className={`pill ${activeTab === 'attractions' ? 'active' : ''}`}
          onClick={() => setActiveTab('attractions')}
        >
          <Landmark size={14} /> Attractions ({attractions.length})
        </button>
        <button
          type="button"
          className={`pill ${activeTab === 'accommodations' ? 'active' : ''}`}
          onClick={() => setActiveTab('accommodations')}
        >
          <Hotel size={14} /> Stays ({accommodations.length})
        </button>
        <button
          type="button"
          className={`pill ${activeTab === 'transport' ? 'active' : ''}`}
          onClick={() => setActiveTab('transport')}
        >
          <Bus size={14} /> Transport ({transportOptions.length})
        </button>
        <button
          type="button"
          className={`pill ${activeTab === 'advisories' ? 'active' : ''}`}
          onClick={() => setActiveTab('advisories')}
        >
          <ShieldAlert size={14} /> Advisories ({advisories.length})
        </button>
        <button
          type="button"
          className={`pill ${activeTab === 'reviews' ? 'active' : ''}`}
          onClick={() => setActiveTab('reviews')}
        >
          <Star size={14} /> Reviews ({reviews.length})
        </button>
      </div>

      {activeTab === 'attractions' && (
        <div className="card-grid">
          {attractions.map((attr) => (
            <div key={attr.id} className="panel stack">
              <div className="row-between">
                <span className="badge badge-neutral">{attr.category}</span>
                {attr.must_see === 1 && <span className="badge badge-accent">Must See</span>}
              </div>
              <h3 style={{ fontSize: '1.22rem' }}>{attr.name}</h3>
              <p style={{ margin: 0, color: 'var(--ink-muted)' }}>{attr.description}</p>
              <div style={{ fontSize: '0.88rem', color: 'var(--ink)' }}>
                <div><strong>Hours:</strong> {attr.opening_hours}</div>
                <div><strong>Entry Fee:</strong> {attr.entry_fee_usd === 0 ? 'Free' : `$${attr.entry_fee_usd}`}</div>
                <div><strong>Suggested Time:</strong> {attr.visit_duration_hours} hrs</div>
                <div><strong>Address:</strong> {attr.address}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'accommodations' && (
        <div className="card-grid">
          {accommodations.map((stay) => (
            <div key={stay.id} className="panel stack">
              <div className="row-between">
                <span className="badge badge-info">{stay.tier}</span>
                <span style={{ fontWeight: 700 }}>${stay.price_per_night_usd}/night</span>
              </div>
              <h3 style={{ fontSize: '1.22rem' }}>{stay.name}</h3>
              <p style={{ margin: 0, color: 'var(--ink-muted)' }}>{stay.description}</p>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {(stay.amenities || []).map((am) => (
                  <span key={am} className="badge badge-neutral">{am}</span>
                ))}
              </div>
              <div className="row-between" style={{ marginTop: 'auto', paddingTop: 10 }}>
                <span style={{ fontSize: '0.86rem', color: 'var(--ink-muted)' }}>{stay.address}</span>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => {
                    if (!user) return navigate('/auth');
                    setBookingStay(stay);
                  }}
                >
                  Request Booking
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'transport' && (
        <div className="stack">
          {transportOptions.map((t) => (
            <div key={t.id} className="panel">
              <div className="row-between" style={{ marginBottom: 8 }}>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  <span className="badge badge-dark">{t.mode}</span>
                  <strong>{t.provider}</strong>
                </div>
                <span className="badge badge-success">~${t.estimated_cost_usd} · {t.duration_text}</span>
              </div>
              <p style={{ margin: '0 0 6px' }}><strong>Route:</strong> {t.route_info}</p>
              <p style={{ margin: 0, color: 'var(--ink-muted)' }}><strong>Insider Tip:</strong> {t.tips}</p>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'advisories' && (
        <div className="stack">
          {advisories.map((adv) => (
            <div key={adv.id} className="panel">
              <div className="row-between" style={{ marginBottom: 8 }}>
                <span className={`badge ${adv.severity === 'Safety' ? 'badge-danger' : adv.severity === 'Weather' || adv.severity === 'Health' ? 'badge-warning' : 'badge-info'}`}>
                  {adv.severity}
                </span>
                <span style={{ fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
                  Effective {adv.effective_date} · {adv.source}
                </span>
              </div>
              <h3 style={{ marginBottom: 6 }}>{adv.title}</h3>
              <p style={{ margin: 0, color: 'var(--ink-muted)' }}>{adv.summary}</p>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'reviews' && (
        <div className="two-col">
          <div className="stack">
            {reviews.map((rev) => (
              <div key={rev.id} className="panel">
                <div className="row-between" style={{ marginBottom: 6 }}>
                  <strong>{rev.title}</strong>
                  <span className="badge badge-accent">{rev.rating} / 5 ★</span>
                </div>
                <p style={{ margin: '0 0 8px', color: 'var(--ink-muted)' }}>{rev.comment}</p>
                <div style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
                  By <strong>{rev.author_name}</strong> · Visited {rev.visit_month}
                </div>
              </div>
            ))}
          </div>

          <form className="panel stack" onSubmit={handleReviewSubmit}>
            <h3>Share Your Experience</h3>
            {!user && (
              <div className="alert alert-info">
                Please <Link to="/auth" style={{ textDecoration: 'underline', fontWeight: 700 }}>sign in</Link> to publish a review.
              </div>
            )}
            <div className="field">
              <label htmlFor="rev-rating">Rating</label>
              <select
                id="rev-rating"
                className="select"
                value={reviewRating}
                onChange={(e) => setReviewRating(e.target.value)}
              >
                <option value="5">5 — Exceptional</option>
                <option value="4">4 — Great</option>
                <option value="3">3 — Good</option>
                <option value="2">2 — Fair</option>
                <option value="1">1 — Poor</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="rev-month">Visit Month</label>
              <input
                id="rev-month"
                className="input"
                value={visitMonth}
                onChange={(e) => setVisitMonth(e.target.value)}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="rev-title">Headline</label>
              <input
                id="rev-title"
                className="input"
                value={reviewTitle}
                onChange={(e) => setReviewTitle(e.target.value)}
                placeholder="e.g., Peaceful dawn walks and seamless rail"
                required
              />
            </div>
            <div className="field">
              <label htmlFor="rev-comment">Review Details</label>
              <textarea
                id="rev-comment"
                className="textarea"
                rows={4}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Share transport, budget, or seasonal tips for fellow travelers..."
                required
              />
            </div>
            <button type="submit" className="btn btn-primary" disabled={submittingReview}>
              {submittingReview ? 'Submitting...' : 'Publish Review'}
            </button>
          </form>
        </div>
      )}

      {bookingStay && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <form className="modal-card stack" onSubmit={handleBookingSubmit}>
            <div className="row-between">
              <h3>Request Stay Inquiry</h3>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setBookingStay(null)}>
                Close
              </button>
            </div>
            <p style={{ margin: 0, color: 'var(--ink-muted)' }}>
              <strong>{bookingStay.name}</strong> · ${bookingStay.price_per_night_usd}/night in {destination.name}
            </p>
            <div className="field">
              <label htmlFor="bk-in">Check-in Date</label>
              <input
                id="bk-in"
                type="date"
                className="input"
                value={checkIn}
                onChange={(e) => setCheckIn(e.target.value)}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="bk-out">Check-out Date</label>
              <input
                id="bk-out"
                type="date"
                className="input"
                value={checkOut}
                onChange={(e) => setCheckOut(e.target.value)}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="bk-guests">Guests</label>
              <input
                id="bk-guests"
                type="number"
                min="1"
                max="12"
                className="input"
                value={guests}
                onChange={(e) => setGuests(e.target.value)}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="bk-notes">Special Requests</label>
              <textarea
                id="bk-notes"
                className="textarea"
                rows={3}
                value={specialRequests}
                onChange={(e) => setSpecialRequests(e.target.value)}
                placeholder="Airport pickup, vegetarian breakfast, late arrival..."
              />
            </div>
            <button type="submit" className="btn btn-primary" disabled={bookingBusy}>
              {bookingBusy ? 'Submitting...' : 'Confirm Booking Inquiry'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
