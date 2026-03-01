import React from 'react';
import { Link } from 'react-router-dom';

const SidebarAdmin = ({ isOpen, onClose }) => {
  const menuItems = [
    { text: 'Dashboard', path: '/admin/dashboard' },
    { text: 'Gestion utilisateurs', path: '/admin/gestion-utilisateurs' },
    { text: 'Gestion chefs', path: '/admin/gestion-chefs' },
    { text: 'Gestion équipes', path: '/admin/gestion-equipes' },
    { text: 'Gestion salles', path: '/admin/gestion-salles' },
    { text: 'Notifications', path: '/admin/notifications' },
    { text: 'Statistiques', path: '/admin/statistiques' },
  ];

  return (
    <>
      {isOpen && <div className="sidebar-overlay" onClick={onClose}></div>}
      <aside className={`sidebar ${isOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-header">
          <div className="sidebar-logo">F</div>
          <span className="sidebar-title">Administration</span>
        </div>

        <nav className="sidebar-nav">
          {menuItems.map((item) => (
            <Link 
              key={item.text} 
              to={item.path}
              className="sidebar-link"
              onClick={onClose}
            >
              <span className="sidebar-text">{item.text}</span>
            </Link>
          ))}
        </nav>

        <div className="sidebar-footer">
          <Link to="/login" className="sidebar-link" onClick={onClose}>
            <span className="sidebar-text">Déconnexion</span>
          </Link>
        </div>
      </aside>
    </>
  );
};

export default SidebarAdmin;
