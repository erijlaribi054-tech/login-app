import React from 'react';
import { Link } from 'react-router-dom';

const SidebarChef = ({ isOpen, onClose }) => {
  const menuItems = [
    { text: 'Dashboard', path: '/chef/dashboard' },
    { text: 'Demandes à valider', path: '/chef/demandes-a-valider' },
    { text: 'Planning équipe', path: '/chef/planning-equipe' },
    { text: 'Gestion présence', path: '/chef/gestion-presence' },
    { text: 'Calendrier équipe', path: '/chef/calendrier-equipe' },
  ];

  return (
    <>
      {isOpen && <div className="sidebar-overlay" onClick={onClose}></div>}
      <aside className={`sidebar ${isOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-header">
          <div className="sidebar-logo">F</div>
          <span className="sidebar-title">Chef de Projet</span>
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
          <Link to="/employe/mon-profil" className="sidebar-link" onClick={onClose}>
            <span className="sidebar-text">Mon profil</span>
          </Link>
          <Link to="/login" className="sidebar-link" onClick={onClose}>
            <span className="sidebar-text">Déconnexion</span>
          </Link>
        </div>
      </aside>
    </>
  );
};

export default SidebarChef;
