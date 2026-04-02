import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import adminService from '../../services/adminService';

export const DashboardAdmin = () => {
  const [stats, setStats] = useState({
    utilisateurs: 0,
    chefs: 0,
    equipes: 0,
    salles: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const data = await adminService.getStats();
      setStats({
        utilisateurs: data.utilisateurs || 0,
        chefs: data.chefs || 0,
        equipes: data.equipes || 0,
        salles: data.salles || 0
      });
    } catch (err) {
      console.error('Error fetching stats:', err);
      setError('Erreur lors du chargement des statistiques');
    } finally {
      setLoading(false);
    }
  };

  const statsData = [
    { 
      title: 'Utilisateurs', 
      value: stats.utilisateurs, 
      path: '/admin/gestion-utilisateurs', 
      description: 'Comptes actifs', 
      color: 'var(--rose-500)',
      icon: (
        <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
      )
    },
    { 
      title: 'Chefs de projet', 
      value: stats.chefs, 
      path: '/admin/gestion-chefs', 
      description: "Chefs d'équipes", 
      color: 'var(--rose-600)',
      icon: (
        <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
      )
    },
    { 
      title: 'Équipes', 
      value: stats.equipes, 
      path: '/admin/gestion-equipes', 
      description: 'Équipes actives', 
      color: 'var(--rose-700)',
      icon: (
        <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
        </svg>
      )
    },
    { 
      title: 'Salles', 
      value: stats.salles, 
      path: '/admin/gestion-salles', 
      description: 'Salles disponibles', 
      color: 'var(--rose-400)',
      icon: (
        <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
        </svg>
      )
    },
  ];

  const quickLinks = [
    { title: 'Gestion utilisateurs', description: 'Gérer les comptes utilisateurs', path: '/admin/gestion-utilisateurs', color: 'var(--rose-500)' },
    { title: 'Gestion chefs', description: 'Gérer les chefs de projet', path: '/admin/gestion-chefs', color: 'var(--rose-600)' },
    { title: 'Gestion équipes', description: 'Gérer les équipes', path: '/admin/gestion-equipes', color: 'var(--rose-700)' },
    { title: 'Gestion salles', description: 'Gérer les salles de réunion', path: '/admin/gestion-salles', color: 'var(--rose-400)' },
    { title: 'Notifications', description: 'Envoyer des notifications', path: '/admin/notifications', color: 'var(--rose-500)' },
    { title: 'Statistiques', description: 'Voir les statistiques', path: '/admin/statistiques', color: 'var(--rose-600)' },
  ];

  if (loading) {
    return (
      <div className="page-container">
        <div className="loading-container">
          <div className="loading-spinner"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      {/* Header */}
      <div className="page-header anime-apparition-bas">
        <h1>Tableau de bord Administrateur</h1>
        <p className="subtitle">Bienvenue dans le panneau d'administration</p>
      </div>

      {error && (
        <div className="alert alert-danger" style={{ marginBottom: '1.5rem', maxWidth: '800px', margin: '0 auto 1.5rem' }}>
          {error}
        </div>
      )}

      {/* Stats Cards */}
      <div className="stats-grid anime-apparition-bas delai-1">
        {statsData.map((stat, index) => (
          <Link 
            to={stat.path} 
            key={index} 
            className="stat-card" 
            style={{ '--stat-accent': stat.color }}
          >
            <div className="stat-icon" style={{ background: 'var(--rose-100)', color: stat.color }}>
              {stat.icon}
            </div>
            <div>
              <div className="stat-value" style={{ color: stat.color }}>{stat.value}</div>
              <div className="stat-label">{stat.title}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--gris-500)', marginTop: '0.25rem' }}>
                {stat.description}
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Quick Links */}
      <h2 className="section-title anime-apparition-bas delai-2" style={{ marginTop: '2.5rem', marginBottom: '1rem' }}>
        Gestion rapide
      </h2>
      <div className="actions-grid anime-apparition-bas delai-2">
        {quickLinks.map((link, index) => (
          <Link 
            to={link.path} 
            key={index} 
            className="card action-card"
            style={{ '--action-color': link.color }}
          >
            <div style={{ 
              fontWeight: 600, 
              color: link.color,
              fontSize: '0.95rem'
            }}>
              {link.title}
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--gris-500)', marginTop: '0.25rem' }}>
              {link.description}
            </div>
          </Link>
        ))}
      </div>

      {/* Animations */}
      <style>{`
        .delai-1 { animation-delay: 0.1s; }
        .delai-2 { animation-delay: 0.2s; }
        .anime-apparition-bas {
          animation: apparitionBas 0.6s ease forwards;
          opacity: 0;
        }
        @keyframes apparitionBas {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .stat-card::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 3px;
          background: var(--stat-accent, var(--rose-500));
          transform: scaleX(0);
          transform-origin: left;
          transition: transform 0.3s ease;
        }
        .stat-card:hover::before {
          transform: scaleX(1);
        }
        .action-card {
          text-align: left;
        }
        .action-card:hover {
          border-color: var(--action-color, var(--rose-400));
        }
      `}</style>
    </div>
  );
};

export default DashboardAdmin;

