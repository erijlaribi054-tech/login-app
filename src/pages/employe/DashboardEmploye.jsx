import React from 'react';
import { Link } from 'react-router-dom';

export const DashboardEmploye = () => {
  const stats = {
    conges: { disponible: 18, pris: 7, total: 25 },
    rtt: { disponible: 5, pris: 3, total: 8 },
    teletravail: { disponible: 8, effectue: 12, total: 20 }
  };

  const dernieresDemandes = [
    { id: 1, type: 'Congé payé', dates: '15-20 Mars', statut: 'En attente' },
    { id: 2, type: 'Télétravail', dates: '19 Mars', statut: 'Validé' },
  ];

  const quickActions = [
    { text: 'Nouvelle demande congé', path: '/employe/nouvelle-demande-conge', color: '#f05b7f' },
    { text: 'Nouvelle demande télétravail', path: '/employe/nouvelle-demande-teletravail', color: '#f28c4b' },
    { text: 'Mes demandes', path: '/employe/mes-demandes', color: '#1f2a44' },
    { text: 'Mes soldes', path: '/employe/mes-soldes', color: '#f05b7f' },
  ];

  return (
    <div className="dashboard-page">
      <div className="page-header">
        <h1>Dashboard Employé</h1>
        <p className="subtitle">Bienvenue dans votre espace personnel</p>
      </div>

      {/* Cartes de soldes */}
      <div className="stats-grid">
        <div className="card stat-card" style={{ '--accent-color': '#f05b7f' }}>
          <div className="stat-icon"></div>
          <div className="stat-content">
            <div className="stat-number">{stats.conges.disponible}</div>
            <div className="stat-label">Jours de congés</div>
            <div className="stat-detail">{stats.conges.pris} utilisés sur {stats.conges.total}</div>
          </div>
        </div>

        <div className="card stat-card" style={{ '--accent-color': '#f28c4b' }}>
          <div className="stat-icon"></div>
          <div className="stat-content">
            <div className="stat-number">{stats.rtt.disponible}</div>
            <div className="stat-label">Jours de RTT</div>
            <div className="stat-detail">{stats.rtt.pris} utilisés sur {stats.rtt.total}</div>
          </div>
        </div>

        <div className="card stat-card" style={{ '--accent-color': '#1f2a44' }}>
          <div className="stat-icon"></div>
          <div className="stat-content">
            <div className="stat-number">{stats.teletravail.disponible}</div>
            <div className="stat-label">Jours de télétravail</div>
            <div className="stat-detail">{stats.teletravail.effectue} effectués sur {stats.teletravail.total}</div>
        </div>
          </div>
      </div>

      {/* Actions rapides */}
      <h2 className="section-title">Actions rapides</h2>
      <div className="actions-grid">
        {quickActions.map((action, index) => (
          <Link to={action.path} key={index} className="card action-card" style={{ '--action-color': action.color }}>
            <div className="action-text">{action.text}</div>
          </Link>
        ))}
      </div>

      {/* Dernières demandes */}
      <h2 className="section-title">Dernières demandes</h2>
      <div className="card">
        <div className="demandes-list">
          {dernieresDemandes.map((demande) => (
            <div key={demande.id} className="demande-item">
              <div className="demande-info">
                <div className="demande-type">{demande.type}</div>
                <div className="demande-dates">{demande.dates}</div>
              </div>
              <div className={`demande-status ${demande.statut === 'Validé' ? 'status-validé' : 'status-attente'}`}>
                {demande.statut}
              </div>
            </div>
          ))}
        </div>
        <div className="demandes-footer">
          <Link to="/employe/mes-demandes" className="see-all-link">
            Voir toutes mes demandes
          </Link>
        </div>
      </div>

      <style>{`
        .dashboard-page {
          padding: 2rem;
          max-width: 1200px;
          margin: 0 auto;
        }

        .page-header {
          margin-bottom: 2rem;
        }

        .page-header h1 {
          font-size: 2.5rem;
          margin-bottom: 0.5rem;
          background: linear-gradient(135deg, #f05b7f, #f28c4b);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
        }

        .page-header .subtitle {
          color: #6b7280;
          font-size: 1.1rem;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 1.5rem;
          margin-bottom: 2rem;
        }

        .stat-card {
          display: flex;
          align-items: center;
          gap: 1.5rem;
          padding: 1.5rem;
        }

        .stat-icon {
          width: 80px;
          height: 80px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: linear-gradient(135deg, #fff7f2, #fff0e8);
          border-radius: 20px;
          border: 1px solid #fde1e7;
        }

        .stat-number {
          font-size: 2.5rem;
          font-weight: 700;
          color: var(--accent-color, #f05b7f);
        }

        .stat-label {
          font-weight: 600;
          color: #111827;
        }

        .stat-detail {
          font-size: 0.9rem;
          color: #6b7280;
        }

        .section-title {
          font-size: 1.5rem;
          margin-bottom: 1rem;
          color: #111827;
        }

        .actions-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 1rem;
          margin-bottom: 2rem;
        }

        .action-card {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 2rem;
          text-align: center;
          cursor: pointer;
          text-decoration: none;
          color: #111827;
          transition: all 0.3s ease;
        }

        .action-card:hover {
          transform: translateY(-5px);
          border-color: var(--action-color);
          box-shadow: 0 10px 30px -10px var(--action-color);
        }

        .action-text {
          font-weight: 500;
        }

        .demandes-list {
          display: flex;
          flex-direction: column;
        }

        .demande-item {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 1rem;
          border-bottom: 1px solid #e5e7eb;
        }

        .demande-item:last-child {
          border-bottom: none;
        }

        .demande-info {
          flex: 1;
        }

        .demande-type {
          font-weight: 600;
          color: #111827;
        }

        .demande-dates {
          font-size: 0.9rem;
          color: #6b7280;
        }

        .demande-status {
          padding: 0.4rem 1rem;
          border-radius: 20px;
          font-size: 0.85rem;
          font-weight: 500;
        }

        .status-validé {
          background: rgba(16, 185, 129, 0.2);
          color: #059669;
        }

        .status-attente {
          background: rgba(245, 158, 11, 0.2);
          color: #d97706;
        }

        .demandes-footer {
          padding: 1rem;
          text-align: center;
          border-top: 1px solid #e5e7eb;
        }

        .see-all-link {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          color: #f05b7f;
          font-weight: 500;
          text-decoration: none;
        }

        .see-all-link:hover {
          color: #d94c6b;
        }
      `}</style>
    </div>
  );
};


