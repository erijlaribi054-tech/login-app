import React from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { authService } from '../services/authService';

const menuItems = [
  { text: 'Dashboard', path: '/chef/dashboard' },
  { text: 'Demandes a valider', path: '/chef/demandes-a-valider' },
  { text: 'Planning equipe', path: '/chef/planning-equipe' },
  { text: 'Gestion presence', path: '/chef/gestion-presence' },
  { text: 'Calendrier equipe', path: '/chef/calendrier-equipe' },
];

export const LayoutChef = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    authService.logout();
    navigate('/login');
  };

  return (
    <div className="top-layout">
      <header className="top-navbar">
        <div className="top-navbar-left">
          <img src="/fondative-logo.png" alt="Fondative" className="top-navbar-logo" />
        </div>
        <nav className="top-navbar-menu" aria-label="Navigation chef">
          <ul className="top-navbar-list">
            {menuItems.map((item) => (
              <li key={item.path}>
                <Link
                  to={item.path}
                  className={`top-navbar-link ${location.pathname === item.path ? 'active' : ''}`}
                >
                  {item.text}
                </Link>
              </li>
            ))}
            <li>
              <button type="button" className="top-navbar-link top-navbar-button" onClick={handleLogout}>
                Deconnexion
              </button>
            </li>
          </ul>
        </nav>
      </header>
      <main className="top-layout-content">
        <Outlet />
      </main>
    </div>
  );
};

