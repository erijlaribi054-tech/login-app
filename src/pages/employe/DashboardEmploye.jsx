import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import employeService from '../../services/employeService';
import { demandeService } from '../../services/demandeService';
import soldeService from '../../services/soldeService';
import { 
  BeachAccess as BeachAccessIcon, 
  FlashOn as FlashOnIcon, 
  Home as HomeIcon, 
  Assignment as AssignmentIcon,
  Event as EventIcon,
  Visibility as VisibilityIcon,
  Groups as GroupsIcon
} from '@mui/icons-material';
import { useAuthStore } from '../../store/authStore';

const EMPTY_STATS = {
  conges: { disponible: 0, pris: 0, prevus: 0, total: 0 },
  rtt: { disponible: 0, pris: 0, prevus: 0, total: 0 },
  teletravail: { disponible: 0, effectue: 0, prevus: 0, total: 0 },
};

export const DashboardEmploye = () => {
  const { utilisateur: currentUser } = useAuthStore();
  const [stats, setStats] = useState(EMPTY_STATS);
  const [soldes, setSoldes] = useState([]);
  const [dernieresDemandes, setDernieresDemandes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;

    const loadDashboard = async () => {
      if (!currentUser?.id) return;

      setLoading(true);
      setError('');

      try {
        const [dashboardStats, demandesResponse, userSoldes] = await Promise.all([
          employeService.getDashboardStats(currentUser.id).catch(() => EMPTY_STATS),
          demandeService.getByUser(currentUser.id).catch(() => ({ data: [] })),
          soldeService.getMesSoldes(currentUser.id).catch(() => [])
        ]);

        if (!mounted) return;

        setStats(dashboardStats || EMPTY_STATS);
        setSoldes(userSoldes);

        const demandes = Array.isArray(demandesResponse?.data) ? demandesResponse.data : [];
        const latestDemandes = demandes
          .sort((a, b) => new Date(b.dateCreation) - new Date(a.dateCreation))
          .slice(0, 5);

        setDernieresDemandes(latestDemandes);
      } catch (err) {
        if (!mounted) return;
        setError('Erreur lors du chargement des données. Veuillez réessayer.');
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadDashboard();
    return () => { mounted = false; };
  }, [currentUser]);

  const getStatusBadge = (statut) => {
    const s = statut?.toLowerCase();
    if (s === 'validee') return <span className="badge badge-success">Validée</span>;
    if (s === 'refusee') return <span className="badge badge-danger">Refusée</span>;
    if (s === 'annulee') return <span className="badge">Annulée</span>;
    return <span className="badge badge-warning">En attente</span>;
  };

  const getSoldeRestant = (code) => {
    const s = soldes.find(s => s.typeConge?.code === code);
    if (!s) return 0;
    return s.soldeRestant ?? (s.soldeAcquis - s.soldeUtilise);
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="empty-state">
          <div className="spinner" style={{ margin: '0 auto 1rem' }} />
          <p>Préparation de votre espace...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <header className="page-header">
        <h1>Bonjour, {currentUser?.prenom || 'Employé'}</h1>
        <p className="subtitle">Voici un aperçu de vos absences et plannings pour cette semaine.</p>
      </header>

      {error && <div className="alert alert-danger">{error}</div>}

      {/* Stats Cards Row */}
      <div className="stats-row">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(227, 0, 102, 0.1)', color: 'var(--color-primary)' }}>
            <BeachAccessIcon />
          </div>
          <div className="stat-value">{getSoldeRestant('CP').toFixed(1)}</div>
          <div className="stat-label">Congés Payés</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'var(--color-secondary-muted)', color: 'var(--color-secondary)' }}>
            <FlashOnIcon />
          </div>
          <div className="stat-value">{getSoldeRestant('RTT').toFixed(0)}</div>
          <div className="stat-label">Jours RTT</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'var(--color-info-muted)', color: 'var(--color-info)' }}>
            <HomeIcon />
          </div>
          <div className="stat-value">{stats.teletravail.disponible}</div>
          <div className="stat-label">Télétravail dispo.</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'var(--color-warning-muted)', color: 'var(--color-warning)' }}>
            <AssignmentIcon />
          </div>
          <div className="stat-value">{dernieresDemandes.filter(d => d.statut === 'En_ATTENTE').length}</div>
          <div className="stat-label">Soumissions en cours</div>
        </div>
      </div>

      <div className="dashboard-grid">
        {/* Main Content: Recent Requests */}
        <div className="card table-card">
          <div className="card-header">
            <h3 className="card-title">Dernières activités</h3>
            <Link to="/employe/mes-demandes" className="btn btn-ghost btn-sm">Voir tout</Link>
          </div>
          <table className="data-table">
            <thead>
              <tr>
                <th>Type</th>
                <th>Période</th>
                <th>Statut</th>
              </tr>
            </thead>
            <tbody>
              {dernieresDemandes.length === 0 ? (
                <tr>
                  <td colSpan="3" className="text-center" style={{ padding: '3rem' }}>
                    <p className="text-tertiary">Aucune demande récente.</p>
                  </td>
                </tr>
              ) : (
                dernieresDemandes.map(d => (
                  <tr key={d.id}>
                    <td>
                      <span className={`badge ${d.typeDemande === 'TELETRAVAIL' ? 'badge-sky' : 'badge-violet'}`} style={{ gap: '8px' }}>
                        {d.typeDemande === 'TELETRAVAIL' ? <HomeIcon sx={{ fontSize: 16 }} /> : <EventIcon sx={{ fontSize: 16 }} />}
                        {d.typeDemande === 'TELETRAVAIL' ? 'Télétravail' : (d.typeConge?.libelle || 'Congé')}
                      </span>
                    </td>
                    <td>
                      <div className="text-sm">
                        {d.dateDebut} <span className="text-tertiary">→</span> {d.dateFin}
                      </div>
                    </td>
                    <td>{getStatusBadge(d.statut)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Sidebar: Quick Actions */}
        <div className="flex flex-col gap-6">
          <div className="card">
            <h3 className="card-title mb-4">Actions rapides</h3>
            <div className="flex flex-col gap-2">
              <Link to="/employe/nouvelle-demande-conge" className="btn btn-secondary justify-between w-full">
                <span>Demander un congé</span>
                <EventIcon sx={{ fontSize: 18, opacity: 0.6 }} />
              </Link>
              <Link to="/employe/nouvelle-demande-teletravail" className="btn btn-secondary justify-between w-full">
                <span>Demander du télétravail</span>
                <HomeIcon sx={{ fontSize: 18, opacity: 0.6 }} />
              </Link>
              <Link to="/employe/mon-planning" className="btn btn-secondary justify-between w-full">
                <span>Consulter mon planning</span>
                <VisibilityIcon sx={{ fontSize: 18, opacity: 0.6 }} />
              </Link>
            </div>
          </div>

          <div className="card">
            <h3 className="card-title mb-2">Mon équipe</h3>
            <p className="text-sm text-tertiary mb-4">Retrouvez la présence de vos collègues aujourd'hui.</p>
            <div className="flex items-center gap-3">
              <div className="stat-icon" style={{ marginBottom: 0, background: 'var(--bg-muted)', width: '32px', height: '32px' }}>
                <GroupsIcon sx={{ fontSize: 18 }} />
              </div>
              <Link to="/employe/planning-equipe" className="btn btn-ghost btn-sm" style={{ paddingLeft: 0 }}>Calendrier d'équipe</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardEmploye;
