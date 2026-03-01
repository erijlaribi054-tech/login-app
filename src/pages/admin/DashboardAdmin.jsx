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
    { title: 'Utilisateurs', value: stats.utilisateurs, path: '/admin/gestion-utilisateurs', description: 'Comptes actifs', color: '#f05b7f' },
    { title: 'Chefs de projet', value: stats.chefs, path: '/admin/gestion-chefs', description: 'Chefs d\'équipes', color: '#f28c4b' },
    { title: 'Équipes', value: stats.equipes, path: '/admin/gestion-equipes', description: 'Équipes actives', color: '#1f2a44' },
    { title: 'Salles', value: stats.salles, path: '/admin/gestion-salles', description: 'Salles disponibles', color: '#f05b7f' },
  ];

  const quickLinks = [
    { title: 'Gestion utilisateurs', description: 'Gérer les comptes utilisateurs', path: '/admin/gestion-utilisateurs', color: '#f05b7f' },
    { title: 'Gestion chefs', description: 'Gérer les chefs de projet', path: '/admin/gestion-chefs', color: '#f28c4b' },
    { title: 'Gestion équipes', description: 'Gérer les équipes', path: '/admin/gestion-equipes', color: '#1f2a44' },
    { title: 'Gestion salles', description: 'Gérer les salles de réunion', path: '/admin/gestion-salles', color: '#f05b7f' },
    { title: 'Notifications', description: 'Envoyer des notifications', path: '/admin/notifications', color: '#f28c4b' },
    { title: 'Statistiques', description: 'Voir les statistiques', path: '/admin/statistiques', color: '#1f2a44' },
  ];

  return (
    <div className="dashboard-page">
      <div className="page-header fade-in">
        <h1>Dashboard Administrateur</h1>
        <p className="subtitle">Bienvenue dans le panneau d'administration</p>
      </div>

      {error && (
        <div className="alert alert-danger" style={{ marginBottom: '1rem', padding: '1rem', background: '#fee2e2', borderRadius: '8px', color: '#dc2626' }}>
          {error}
        </div>
      )}

      {/* Stats Cards - Horizontal */}
      <div className="stats-section fade-in">
        <h2>Aperçu</h2>
        <div className="stats-horizontal">
          {loading ? (
            <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '2rem' }}>
              Chargement des statistiques...
            </div>
          ) : (
            statsData.map((stat, index) => (
              <Link to={stat.path} key={index} className="card stat-card" style={{ '--stat-color': stat.color }}>
                <div className="stat-content">
                  <div className="stat-value" style={{ color: stat.color }}>{stat.value}</div>
                  <div className="stat-title">{stat.title}</div>
                  <div className="stat-description">{stat.description}</div>
                </div>
              </Link>
            ))
          )}
        </div>
      </div>

      {/* Quick Links - Horizontal */}
      <div className="links-section fade-in">
        <h2>Gestion rapide</h2>
        <div className="quick-links-horizontal">
          {quickLinks.map((link, index) => (
            <Link to={link.path} key={index} className="card quick-link-card" style={{ '--link-color': link.color }}>
              <div className="quick-link-content">
                <div className="quick-link-title" style={{ color: link.color }}>{link.title}</div>
                <div className="quick-link-description">{link.description}</div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      <style>{`
        .dashboard-page {
          padding: 2rem;
          max-width: 1400px;
          margin: 0 auto;
          min-height: 100vh;
          background: #FFFFFF;
        }

        .page-header {
          text-align: center;
          margin-bottom: 3rem;
        }

        .page-header h1 {
          font-size: 2.5rem;
          margin-bottom: 0.5rem;
          background: linear-gradient(135deg, #f05b7f, #f28c4b);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
          font-weight: 700;
          letter-spacing: -0.03em;
        }

        .page-header .subtitle {
          color: #6B7280;
          font-size: 1.1rem;
        }

        h2 {
          font-size: 1.25rem;
          margin-bottom: 1rem;
          color: #1F2937;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .stats-section {
          margin-bottom: 3rem;
        }

        /* Stats Horizontal */
        .stats-horizontal {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 1.5rem;
        }

        .stat-card {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 1.5rem !important;
          cursor: pointer;
          text-decoration: none;
          color: #1F2937;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          border: 1px solid #E5E7EB;
          background: #FFFFFF;
        }

        .stat-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 12px 40px rgba(236, 72, 153, 0.15);
          border-color: var(--stat-color);
        }

        .stat-content {
          flex: 1;
          text-align: center;
        }

        .stat-value {
          font-size: 2.5rem;
          font-weight: 700;
          line-height: 1.2;
        }

        .stat-title {
          font-weight: 600;
          font-size: 0.95rem;
          margin-top: 0.25rem;
          color: #1F2937;
        }

        .stat-description {
          font-size: 0.8rem;
          color: #9CA3AF;
          margin-top: 0.25rem;
        }

        /* Quick Links Horizontal */
        .links-section {
          margin-bottom: 2rem;
        }

        .quick-links-horizontal {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1rem;
        }

        .quick-link-card {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 1.25rem !important;
          cursor: pointer;
          text-decoration: none;
          color: #1F2937;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          border: 1px solid #E5E7EB;
          background: #FFFFFF;
        }

        .quick-link-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 12px 40px rgba(236, 72, 153, 0.15);
          border-color: var(--link-color);
        }

        .quick-link-title {
          font-weight: 600;
          font-size: 0.95rem;
          white-space: nowrap;
        }

        .quick-link-description {
          font-size: 0.75rem;
          color: #9CA3AF;
        }

        @media (max-width: 1024px) {
          .stats-horizontal {
            grid-template-columns: repeat(2, 1fr);
          }
          
          .quick-links-horizontal {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (max-width: 768px) {
          .stats-horizontal {
            grid-template-columns: 1fr;
          }

          .quick-links-horizontal {
            grid-template-columns: 1fr;
          }

          .page-header h1 {
            font-size: 1.75rem;
          }
        }
      `}</style>
    </div>
  );
};

export default DashboardAdmin;
