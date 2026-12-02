import { NavLink, useNavigate } from 'react-router-dom';
import { Compass, CalendarRange, ShieldAlert, Settings, LogOut, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <NavLink to="/" className="brand">
          <span className="brand-mark">
            <Compass size={20} />
          </span>
          <span>WanderAtlas</span>
        </NavLink>

        <nav className="nav-links" aria-label="Primary Navigation">
          <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <Compass size={16} /> Explore
          </NavLink>
          <NavLink to="/planner" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <CalendarRange size={16} /> Trip Planner
          </NavLink>
          <NavLink to="/advisories" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <ShieldAlert size={16} /> Travel Advisories
          </NavLink>
          {user?.role === 'admin' && (
            <NavLink to="/admin" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <Settings size={16} /> Admin Console
            </NavLink>
          )}
        </nav>

        <div className="nav-actions">
          {user ? (
            <>
              <span className="badge badge-neutral">
                <User size={13} /> {user.name} ({user.role})
              </span>
              <button type="button" className="btn btn-outline btn-sm" onClick={handleLogout}>
                <LogOut size={14} /> Sign Out
              </button>
            </>
          ) : (
            <NavLink to="/auth" className="btn btn-primary btn-sm">
              Sign In / Join
            </NavLink>
          )}
        </div>
      </div>
    </header>
  );
}
