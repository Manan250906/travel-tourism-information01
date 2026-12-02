import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarRange, Plus, Trash2, CheckCircle2, Clock, Hotel } from 'lucide-react';
import { apiRequest } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function PlannerPage() {
  const { user, loading: authLoading } = useAuth();
  const [destinations, setDestinations] = useState([]);
  const [itineraries, setItineraries] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [selectedDetail, setSelectedDetail] = useState(null);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // New Trip form
  const [destinationId, setDestinationId] = useState('');
  const [title, setTitle] = useState('');
  const [startDate, setStartDate] = useState('2026-12-20');
  const [endDate, setEndDate] = useState('2026-12-24');
  const [travelers, setTravelers] = useState(2);
  const [budget, setBudget] = useState(850);
  const [notes, setNotes] = useState('');

  // New Activity form
  const [dayNumber, setDayNumber] = useState(1);
  const [timeSlot, setTimeSlot] = useState('09:00');
  const [itemTitle, setItemTitle] = useState('');
  const [itemCategory, setItemCategory] = useState('Landmark');
  const [itemCost, setItemCost] = useState(0);
  const [itemNotes, setItemNotes] = useState('');

  async function loadAll() {
    try {
      const [destRes, itinRes, bookRes] = await Promise.all([
        apiRequest('/destinations'),
        apiRequest('/itineraries'),
        apiRequest('/bookings'),
      ]);
      setDestinations(destRes.destinations || []);
      if (!destinationId && destRes.destinations?.length) {
        setDestinationId(String(destRes.destinations[0].id));
      }
      const list = itinRes.itineraries || [];
      setItineraries(list);
      setBookings(bookRes.bookings || []);
      if (list.length > 0 && !selectedId) {
        setSelectedId(list[0].id);
      }
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    if (user) {
      loadAll();
    }
  }, [user]);

  useEffect(() => {
    if (!user || !selectedId) {
      setSelectedDetail(null);
      return;
    }
    apiRequest(`/itineraries/${selectedId}`)
      .then(setSelectedDetail)
      .catch((err) => setError(err.message));
  }, [user, selectedId]);

  async function handleCreateTrip(e) {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const res = await apiRequest('/itineraries', {
        method: 'POST',
        body: JSON.stringify({
          destination_id: Number(destinationId),
          title,
          start_date: startDate,
          end_date: endDate,
          travelers_count: Number(travelers),
          budget_usd: Number(budget),
          notes,
        }),
      });
      setTitle('');
      setNotes('');
      setSuccess(`Trip "${res.itinerary.title}" created.`);
      await loadAll();
      setSelectedId(res.itinerary.id);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleAddItem(e) {
    e.preventDefault();
    if (!selectedId) return;
    setError('');
    try {
      await apiRequest(`/itineraries/${selectedId}/items`, {
        method: 'POST',
        body: JSON.stringify({
          day_number: Number(dayNumber),
          time_slot: timeSlot,
          title: itemTitle,
          category: itemCategory,
          estimated_cost_usd: Number(itemCost),
          notes: itemNotes,
        }),
      });
      setItemTitle('');
      setItemNotes('');
      const refreshed = await apiRequest(`/itineraries/${selectedId}`);
      setSelectedDetail(refreshed);
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDeleteItem(itemId) {
    try {
      await apiRequest(`/itineraries/${selectedId}/items/${itemId}`, { method: 'DELETE' });
      const refreshed = await apiRequest(`/itineraries/${selectedId}`);
      setSelectedDetail(refreshed);
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDeleteTrip(id) {
    try {
      await apiRequest(`/itineraries/${id}`, { method: 'DELETE' });
      if (selectedId === id) {
        setSelectedId(null);
        setSelectedDetail(null);
      }
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleUpdateTripStatus(id, status) {
    try {
      await apiRequest(`/itineraries/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      const refreshed = await apiRequest(`/itineraries/${id}`);
      setSelectedDetail(refreshed);
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleCancelBooking(id) {
    try {
      await apiRequest(`/bookings/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'Cancelled' }),
      });
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  }

  if (authLoading) {
    return <div className="container section"><div className="panel">Checking session...</div></div>;
  }

  if (!user) {
    return (
      <div className="container section">
        <div className="panel" style={{ maxWidth: 560, margin: '0 auto', textAlign: 'center' }}>
          <CalendarRange size={36} color="var(--accent)" />
          <h2 style={{ marginTop: 10 }}>Personal Trip &amp; Itinerary Planner</h2>
          <p style={{ color: 'var(--ink-muted)' }}>
            Sign in to save multi-day itineraries, organize activities by time slot, track trip budgets,
            and manage your stay booking inquiries.
          </p>
          <Link to="/auth" className="btn btn-primary">
            Sign In / Use Demo Account
          </Link>
        </div>
      </div>
    );
  }

  const plannedTotal = (selectedDetail?.items || []).reduce(
    (sum, item) => sum + Number(item.estimated_cost_usd || 0),
    0
  );

  return (
    <div className="container section">
      <div className="section-header">
        <div>
          <h1 style={{ fontSize: '2rem' }}>Trip &amp; Itinerary Planner</h1>
          <p className="section-subtitle">
            Build day-by-day travel schedules and track booking inquiries for {user.name}.
          </p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="two-col">
        <div className="stack">
          <div className="panel">
            <h3 style={{ marginBottom: 14 }}>Your Saved Trips ({itineraries.length})</h3>
            {itineraries.length === 0 ? (
              <p style={{ color: 'var(--ink-muted)', margin: 0 }}>
                No trips yet. Create one using the form on the right!
              </p>
            ) : (
              <div className="stack">
                {itineraries.map((trip) => (
                  <div
                    key={trip.id}
                    style={{
                      border: selectedId === trip.id ? '2px solid var(--accent)' : '1px solid var(--border)',
                      borderRadius: 'var(--radius-sm)',
                      padding: 14,
                      cursor: 'pointer',
                      background: selectedId === trip.id ? '#fff9f6' : '#fff',
                    }}
                    onClick={() => setSelectedId(trip.id)}
                  >
                    <div className="row-between">
                      <strong>{trip.title}</strong>
                      <span className={`badge ${trip.status === 'Confirmed' ? 'badge-success' : 'badge-info'}`}>
                        {trip.status}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.86rem', color: 'var(--ink-muted)', marginTop: 4 }}>
                      {trip.destination_name}, {trip.destination_country} · {trip.start_date} to {trip.end_date}
                    </div>
                    <div className="row-between" style={{ marginTop: 8, fontSize: '0.84rem' }}>
                      <span>{trip.item_count} activities · Budget ${trip.budget_usd}</span>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteTrip(trip.id);
                        }}
                      >
                        <Trash2 size={13} /> Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {selectedDetail && (
            <div className="panel stack">
              <div className="row-between">
                <div>
                  <h3 style={{ fontSize: '1.35rem' }}>{selectedDetail.itinerary.title}</h3>
                  <div style={{ fontSize: '0.88rem', color: 'var(--ink-muted)' }}>
                    {selectedDetail.itinerary.destination_name} · {selectedDetail.itinerary.travelers_count} travelers ·
                    Planned activities: <strong>${plannedTotal}</strong> / Budget <strong>${selectedDetail.itinerary.budget_usd}</strong>
                  </div>
                </div>
                <select
                  className="select"
                  style={{ width: 'auto' }}
                  value={selectedDetail.itinerary.status}
                  onChange={(e) => handleUpdateTripStatus(selectedDetail.itinerary.id, e.target.value)}
                >
                  <option value="Planning">Planning</option>
                  <option value="Confirmed">Confirmed</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>

              <div className="stack">
                {selectedDetail.items.length === 0 ? (
                  <p style={{ color: 'var(--ink-muted)', margin: 0 }}>
                    No day activities scheduled yet. Add your first stop below!
                  </p>
                ) : (
                  selectedDetail.items.map((item) => (
                    <div
                      key={item.id}
                      className="row-between"
                      style={{
                        padding: 12,
                        border: '1px solid var(--border)',
                        borderRadius: 'var(--radius-sm)',
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                          <span className="badge badge-dark">Day {item.day_number}</span>
                          <span className="badge badge-neutral"><Clock size={12} /> {item.time_slot}</span>
                          <span className="badge badge-info">{item.category}</span>
                        </div>
                        <div style={{ fontWeight: 700, marginTop: 6 }}>{item.title}</div>
                        {item.notes && (
                          <div style={{ fontSize: '0.86rem', color: 'var(--ink-muted)' }}>{item.notes}</div>
                        )}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <strong>${item.estimated_cost_usd}</strong>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => handleDeleteItem(item.id)}
                          aria-label="Remove activity"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <form onSubmit={handleAddItem} className="stack" style={{ borderTop: '1px solid var(--border)', paddingTop: 16 }}>
                <h4>Add Day Activity</h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
                  <div className="field">
                    <label htmlFor="item-day">Day #</label>
                    <input
                      id="item-day"
                      type="number"
                      min="1"
                      className="input"
                      value={dayNumber}
                      onChange={(e) => setDayNumber(e.target.value)}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="item-time">Time</label>
                    <input
                      id="item-time"
                      className="input"
                      value={timeSlot}
                      onChange={(e) => setTimeSlot(e.target.value)}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="item-cost">Est. Cost ($)</label>
                    <input
                      id="item-cost"
                      type="number"
                      min="0"
                      className="input"
                      value={itemCost}
                      onChange={(e) => setItemCost(e.target.value)}
                    />
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 10 }}>
                  <div className="field">
                    <label htmlFor="item-title">Activity</label>
                    <input
                      id="item-title"
                      className="input"
                      placeholder="e.g., Sunset walk at Amber Fort"
                      value={itemTitle}
                      onChange={(e) => setItemTitle(e.target.value)}
                      required
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="item-cat">Category</label>
                    <select
                      id="item-cat"
                      className="select"
                      value={itemCategory}
                      onChange={(e) => setItemCategory(e.target.value)}
                    >
                      <option value="Landmark">Landmark</option>
                      <option value="Nature">Nature</option>
                      <option value="Food & Market">Food &amp; Market</option>
                      <option value="Transport">Transport</option>
                      <option value="Cultural">Cultural</option>
                    </select>
                  </div>
                </div>
                <div className="field">
                  <label htmlFor="item-notes">Notes (optional)</label>
                  <input
                    id="item-notes"
                    className="input"
                    placeholder="Booking tip, dress code, meeting point..."
                    value={itemNotes}
                    onChange={(e) => setItemNotes(e.target.value)}
                  />
                </div>
                <button type="submit" className="btn btn-primary btn-sm">
                  <Plus size={14} /> Add to Timeline
                </button>
              </form>
            </div>
          )}
        </div>

        <div className="stack">
          <form className="panel stack" onSubmit={handleCreateTrip}>
            <h3>Create New Trip</h3>
            <div className="field">
              <label htmlFor="trip-dest">Destination</label>
              <select
                id="trip-dest"
                className="select"
                value={destinationId}
                onChange={(e) => setDestinationId(e.target.value)}
              >
                {destinations.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}, {d.country} (~${d.avg_daily_budget_usd}/day)
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="trip-title">Trip Title</label>
              <input
                id="trip-title"
                className="input"
                placeholder="e.g., Winter Heritage Escape"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div className="field">
                <label htmlFor="trip-start">Start Date</label>
                <input
                  id="trip-start"
                  type="date"
                  className="input"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="trip-end">End Date</label>
                <input
                  id="trip-end"
                  type="date"
                  className="input"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  required
                />
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div className="field">
                <label htmlFor="trip-travelers">Travelers</label>
                <input
                  id="trip-travelers"
                  type="number"
                  min="1"
                  className="input"
                  value={travelers}
                  onChange={(e) => setTravelers(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="trip-budget">Total Budget ($)</label>
                <input
                  id="trip-budget"
                  type="number"
                  min="0"
                  className="input"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                />
              </div>
            </div>
            <div className="field">
              <label htmlFor="trip-notes">Trip Notes</label>
              <textarea
                id="trip-notes"
                className="textarea"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Flight preferences, dietary notes..."
              />
            </div>
            <button type="submit" className="btn btn-dark">
              <Plus size={15} /> Save Trip Itinerary
            </button>
          </form>

          <div className="panel stack">
            <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Hotel size={18} /> Stay &amp; Tour Booking Inquiries ({bookings.length})
            </h3>
            {bookings.length === 0 ? (
              <p style={{ margin: 0, color: 'var(--ink-muted)' }}>
                No stay inquiries yet. Open any destination guide to request a stay booking.
              </p>
            ) : (
              bookings.map((b) => (
                <div
                  key={b.id}
                  style={{
                    border: '1px solid var(--border)',
                    borderRadius: 'var(--radius-sm)',
                    padding: 12,
                  }}
                >
                  <div className="row-between">
                    <strong>{b.reference_code}</strong>
                    <span
                      className={`badge ${
                        b.status === 'Confirmed'
                          ? 'badge-success'
                          : b.status === 'Cancelled'
                          ? 'badge-danger'
                          : 'badge-warning'
                      }`}
                    >
                      <CheckCircle2 size={12} /> {b.status}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.88rem', marginTop: 4 }}>
                    <strong>{b.accommodation_name || 'Custom Stay'}</strong> · {b.destination_name}
                  </div>
                  <div style={{ fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
                    {b.check_in} → {b.check_out} · {b.guests} guests · Est. ${b.total_estimated_usd}
                  </div>
                  {b.status !== 'Cancelled' && (
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      style={{ marginTop: 8 }}
                      onClick={() => handleCancelBooking(b.id)}
                    >
                      Cancel Inquiry
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
