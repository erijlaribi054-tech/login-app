import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import authService from '../../services/authService';
import employeService from '../../services/employeService';
import { demandeService } from '../../services/demandeService';

const EMPTY_STATS = {
  conges: { disponible: 0, pris: 0, prevus: 0, total: 0 },
  rtt: { disponible: 0, pris: 0, prevus: 0, total: 0 },
  teletravail: { disponible: 0, effectue: 0, prevus: 0, total: 0 },
};

const statusLabel = (statut) => {
  if (statut === 'VALIDEE') return 'Validée';
  if (statut === 'REFUSEE') return 'Refusée';
  if (statut === 'ANNULEE') return 'Annulée';
  return 'En attente';
};

const statusClass = (statut) => {
  if (statut === 'VALIDEE') return 'badge-success';
  if (statut === 'REFUSEE') return 'badge-danger';
  if (statut === 'ANNULEE') return 'badge-gris';
  return 'badge-warning';
};

const demandeTypeLabel = (demande) => {
  if (demande.typeDemande === 'TELETRAVAIL') return 'Télétravail';
  if (demande.typeConge?.libelle) return demande.typeConge.libelle;
  return 'Congé';
};

const formatPeriod = (dateDebut, dateFin) => {
  if (!dateDebut && !dateFin) return '-';
  if (dateDebut && dateFin && dateDebut !== dateFin) {
    return `${dateDebut} → ${dateFin}`;
  }
  return dateDebut || dateFin || '-';
};

export const DashboardEmploye = () => {
  const [stats, setStats] = useState(EMPTY_STATS);
  const [dernieresDemandes, setDernieresDemandes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;

    const loadDashboard = async () => {
      setLoading(true);
      setError('');

      try {
        const currentUser = authService.getCurrentUser();
        if (!currentUser?.id) {
          throw new Error('Utilisateur non connecté');
        }

        const [dashboardStats, demandesResponse] = await Promise.all([
          employeService.getDashboardStats(currentUser.id),
          demandeService.getByUser(currentUser.id),
        ]);

        if (!mounted) return;

        setStats({
          conges: dashboardStats?.conges || EMPTY_STATS.conges,
          rtt: dashboardStats?.rtt || EMPTY_STATS.rtt,
          teletravail: dashboardStats?.teletravail || EMPTY_STATS.teletravail,
        });

        const demandes = Array.isArray(demandesResponse?.data) ? demandesResponse.data : [];
        const latestDemandes = demandes
          .sort((a, b) => (a.dateCreation < b.dateCreation ? 1 : -1))
          .slice(0, 5)
          .map((demande) => ({
            id: demande.id,
            type: demandeTypeLabel(demande),
            dates: formatPeriod(demande.dateDebut, demande.dateFin),
            statut: statusLabel(demande.statut),
            statutRaw: demande.statut,
          }));

        setDernieresDemandes(latestDemandes);
      } catch (err) {
        if (!mounted) return;
        const message =
          err?.response?.data?.error ||
          err?.message ||
          'Erreur lors du chargement des données du dashboard';
        setError(message);
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    loadDashboard();

    return () => {
      mounted = false;
    };
  }, []);

  const quickActions = [
    { text: 'Nouvelle demande congé', path: '/employe/nouvelle-demande-conge', icon: '📅' },
    { text: 'Nouvelle demande télétravail', path: '/employe/nouvelle-demande-teletravail', icon: '🏠' },
    { text: 'Mes demandes', path: '/employe/mes-demandes', icon: '📋' },
    { text: 'Mes soldes', path: '/employe/mes-soldes', icon: '💰' },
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
        <h1>Tableau de bord</h1>
        <p className="subtitle">Bienvenue dans votre espace personnel</p>
      </div>

      {error && (
        <div className="alert alert-danger" style={{ marginBottom: '1.5rem', maxWidth: '800px', margin: '0 auto 1.5rem' }}>
          {error}
        </div>
      )}

      {/* Stats Cards */}
      <div className="stats-grid anime-apparition-bas delai-1">
        <div className="stat-card" style={{ '--stat-accent': 'var(--rose-500)' }}>
          <div className="stat-icon" style={{ background: 'var(--rose-100)', color: 'var(--rose-500)' }}>
            <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <div>
            <div className="stat-value" style={{ color: 'var(--rose-600)' }}>{stats.conges.disponible}</div>
            <div className="stat-label">Jours de congés</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--gris-500)', marginTop: '0.25rem' }}>
              {stats.conges.pris} utilisés sur {stats.conges.total}
            </div>
          </div>
        </div>

        <div className="stat-card" style={{ '--stat-accent': 'var(--rose-600)' }}>
          <div className="stat-icon" style={{ background: 'var(--rose-200)', color: 'var(--rose-700)' }}>
            <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div>
            <div className="stat-value" style={{ color: 'var(--rose-700)' }}>{stats.rtt.disponible}</div>
            <div className="stat-label">Jours de RTT</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--gris-500)', marginTop: '0.25rem' }}>
              {stats.rtt.pris} utilisés sur {stats.rtt.total}
            </div>
          </div>
        </div>

        <div className="stat-card" style={{ '--stat-accent': 'var(--rose-400)' }}>
          <div className="stat-icon" style={{ background: 'var(--rose-50)', color: 'var(--rose-400)' }}>
            <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
          </div>
          <div>
            <div className="stat-value" style={{ color: 'var(--rose-500)' }}>{stats.teletravail.disponible}</div>
            <div className="stat-label">Jours de télétravail</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--gris-500)', marginTop: '0.25rem' }}>
              {stats.teletravail.effectue} effectués sur {stats.teletravail.total}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <h2 className="section-title anime-apparition-bas delai-2" style={{ marginTop: '2rem', marginBottom: '1rem' }}>
        Actions rapides
      </h2>
      <div className="actions-grid anime-apparition-bas delai-2">
        {quickActions.map((action, index) => (
          <Link to={action.path} key={index} className="card action-card">
            <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>{action.icon}</div>
            <div style={{ fontWeight: 600, color: 'var(--noir-900)' }}>{action.text}</div>
          </Link>
        ))}
      </div>

      {/* Recent Requests */}
      <h2 className="section-title anime-apparition-bas delai-3" style={{ marginTop: '2rem', marginBottom: '1rem' }}>
        Dernières demandes
      </h2>
      <div className="card anime-apparition-bas delai-3" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="demandes-list">
          {dernieresDemandes.length === 0 && (
            <div className="demande-item">
              <div className="demande-info">
                <div className="demande-type">Aucune demande récente</div>
              </div>
            </div>
          )}

          {dernieresDemandes.map((demande) => (
            <div key={demande.id} className="demande-item">
              <div className="demande-info">
                <div className="demande-type">{demande.type}</div>
                <div className="demande-dates">{demande.dates}</div>
              </div>
              <span className={`badge ${statusClass(demande.statutRaw)}`}>
                {demande.statut}
              </span>
            </div>
          ))}
        </div>

        <div className="demandes-footer">
          <Link to="/employe/mes-demandes" className="see-all-link">
            Voir toutes mes demandes
            <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        </div>
      </div>

      {/* Animations */}
      <style>{`
        @keyframes rotation {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .loading-spinner {
          width: 40px;
          height: 40px;
          border: 3px solid var(--rose-200);
          border-top-color: var(--rose-500);
          border-radius: 50%;
          animation: rotation 1s linear infinite;
        }
        .loading-container {
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 400px;
        }
        .delai-1 { animation-delay: 0.1s; }
        .delai-2 { animation-delay: 0.2s; }
        .delai-3 { animation-delay: 0.3s; }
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
      `}</style>
    </div>
  );
};

export default DashboardEmploye;

