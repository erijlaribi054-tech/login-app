import React from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { authService } from '../services/authService';

const menuItems = [
  { text: 'Dashboard', path: '/admin/dashboard' },
  { text: 'Utilisateurs', path: '/admin/gestion-utilisateurs' },
  { text: 'Chefs', path: '/admin/gestion-chefs' },
  { text: 'Equipes', path: '/admin/gestion-equipes' },
  { text: 'Salles', path: '/admin/gestion-salles' },
  { text: 'Notifications', path: '/admin/notifications' },
  { text: 'Statistiques', path: '/admin/statistiques' },
];

export const LayoutAdmin = () => {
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
        <nav className="top-navbar-menu" aria-label="Navigation admin">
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

