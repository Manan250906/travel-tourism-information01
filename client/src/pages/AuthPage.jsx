import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { KeyRound, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export default function AuthPage() {
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [homeCountry, setHomeCountry] = useState('India');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await register({ name, email, password, home_country: homeCountry });
      }
      navigate('/planner');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function demoSignIn(demoEmail, demoPassword) {
    setError('');
    setBusy(true);
    try {
      const user = await login(demoEmail, demoPassword);
      navigate(user.role === 'admin' ? '/admin' : '/planner');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="container section" style={{ maxWidth: 520 }}>
      <div className="panel stack">
        <div className="pill-row" style={{ marginBottom: 4 }}>
          <button
            type="button"
            className={`pill ${mode === 'login' ? 'active' : ''}`}
            onClick={() => setMode('login')}
          >
            <KeyRound size={14} /> Sign In
          </button>
          <button
            type="button"
            className={`pill ${mode === 'register' ? 'active' : ''}`}
            onClick={() => setMode('register')}
          >
            <UserPlus size={14} /> Create Account
          </button>
        </div>

        <h2>{mode === 'login' ? 'Welcome back to WanderAtlas' : 'Create your Traveler Profile'}</h2>
        <p style={{ margin: 0, color: 'var(--ink-muted)' }}>
          Save multi-day itineraries, publish verified destination reviews, and submit stay inquiries.
        </p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit} className="stack">
          {mode === 'register' && (
            <>
              <div className="field">
                <label htmlFor="auth-name">Full Name</label>
                <input
                  id="auth-name"
                  className="input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="auth-country">Home Country</label>
                <input
                  id="auth-country"
                  className="input"
                  value={homeCountry}
                  onChange={(e) => setHomeCountry(e.target.value)}
                />
              </div>
            </>
          )}

          <div className="field">
            <label htmlFor="auth-email">Email Address</label>
            <input
              id="auth-email"
              type="email"
              className="input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="auth-password">Password</label>
            <input
              id="auth-password"
              type="password"
              className="input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={busy}>
            {busy ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <div style={{ borderTop: '1px solid var(--border)', paddingTop: 14 }}>
          <div style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--ink-muted)', marginBottom: 8 }}>
            Instant Demo Accounts
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              disabled={busy}
              onClick={() => demoSignIn('traveler@wanderatlas.dev', 'travel123')}
            >
              Demo Traveler (Aarav)
            </button>
            <button
              type="button"
              className="btn btn-dark btn-sm"
              disabled={busy}
              onClick={() => demoSignIn('admin@wanderatlas.dev', 'admin123')}
            >
              Demo Admin / Curator
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
