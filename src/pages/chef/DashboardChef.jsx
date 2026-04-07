import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import chefService from '../../services/chefService';
import { 
  People as PeopleIcon, 
  BeachAccess as BeachAccessIcon, 
  Home as HomeIcon, 
  HourglassEmpty as HourglassEmptyIcon,
  Business as BusinessIcon,
  LocationOn as LocationOnIcon,
  Visibility as VisibilityIcon,
  Check as CheckIcon,
  Close as CloseIcon,
  Event as EventIcon
} from '@mui/icons-material';

export const DashboardChef = () => {
  const { utilisateur: storeUtilisateur } = useAuthStore();
  const [utilisateur, setUtilisateur] = useState(null);
  const [stats, setStats] = useState({
    totalEmployes: 0,
    enConge: 0,
    enTeletravail: 0,
    enPresentiel: 0,
    demandesEnAttente: 0,
  });
  const [employesStatus, setEmployesStatus] = useState({ conge: [], teletravail: [], presentiel: [] });
  const [dernieresDemandes, setDernieresDemandes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (storeUtilisateur) {
      setUtilisateur(storeUtilisateur);
    }
  }, [storeUtilisateur]);

  useEffect(() => {
    if (utilisateur?.id) {
      fetchDashboardData();
    }
  }, [utilisateur]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      const chefId = utilisateur.id;
      const [todayStats, teamReqStats, pendingResp] = await Promise.all([
        chefService.getTodayStats(chefId).catch(() => ({})),
        chefService.getTeamRequestStats(chefId).catch(() => ({})),
        chefService.getPendingDemandes(chefId).catch(() => ({ all: [] }))
      ]);

      setStats({
        totalEmployes: todayStats.totalEmployes || 0,
        enConge: todayStats.enConge || 0,
        enTeletravail: todayStats.enTeletravail || 0,
        enPresentiel: todayStats.enPresentiel || 0,
        demandesEnAttente: teamReqStats.enAttente || 0,
      });

      setEmployesStatus({
        conge: todayStats.employesEnConge || [],
        teletravail: todayStats.employesEnTeletravail || [],
        presentiel: todayStats.employesEnPresentiel || []
      });

      const allDemandes = pendingResp?.all || [];
      setDernieresDemandes(allDemandes.slice(0, 5));
    } catch (err) {
      setError('Erreur lors du chargement des données de l\'équipe.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickAction = async (id, type, action) => {
    try {
      const isConge = type === 'CONGE';
      if (action === 'valider') {
        isConge ? await chefService.approveConge(id) : await chefService.approveTeletravail(id);
      } else {
        const motif = prompt('Motif du refus :');
        if (motif === null) return;
        isConge ? await chefService.rejectConge(id, motif || 'Refusé') : await chefService.rejectTeletravail(id, motif || 'Refusé');
      }
      await fetchDashboardData();
    } catch (err) {
      alert('Erreur lors de l\'action');
    }
  };

  const getStatusBadge = (statut) => {
    const s = statut?.toLowerCase();
    if (s === 'validee') return <span className="badge badge-success">Validée</span>;
    if (s === 'refusee') return <span className="badge badge-danger">Refusée</span>;
    return <span className="badge badge-warning">En attente</span>;
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="empty-state">
          <div className="spinner" style={{ margin: '0 auto 1rem' }} />
          <p>Chargement des données de votre équipe...</p>
        </div>
      </div>
    );
  }

  const statCards = [
    { title: 'Effectif Total', value: stats.totalEmployes, icon: <PeopleIcon />, color: 'var(--text-secondary)' },
    { title: 'En Congés', value: stats.enConge, icon: <BeachAccessIcon />, color: 'var(--color-primary)' },
    { title: 'Télétravail', value: stats.enTeletravail, icon: <HomeIcon />, color: 'var(--color-info)' },
    { title: 'À Valider', value: stats.demandesEnAttente, icon: <HourglassEmptyIcon />, color: 'var(--color-warning)' },
  ];

  return (
    <div className="page-container">
      <header className="page-header">
        <h1>Dashboard Manager</h1>
        <p className="subtitle">Supervisez la présence et validez les demandes de votre équipe en temps réel.</p>
      </header>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="stats-row">
        {statCards.map((s, i) => (
          <div key={i} className="stat-card">
            <div className="stat-icon" style={{ background: `${s.color}15`, color: s.color }}>{s.icon}</div>
            <div className="stat-value">{s.value}</div>
            <div className="stat-label">{s.title}</div>
          </div>
        ))}
      </div>

      <div className="dashboard-grid">
        <div className="flex flex-col gap-2">
          {/* Recent Requests Table */}
          <div className="card table-card">
            <div className="card-header">
              <h3 className="card-title">Demandes en attente</h3>
              <Link to="/chef/demandes-a-valider" className="btn btn-primary btn-sm">Gérer tout</Link>
            </div>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Employé</th>
                  <th>Type</th>
                  <th>Période</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {dernieresDemandes.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="text-center" style={{ padding: '2rem' }}>Aucune demande en attente de validation.</td>
                  </tr>
                ) : (
                  dernieresDemandes.map(d => (
                    <tr key={d.id}>
                      <td>
                        <div className="user-cell">
                          <div className="user-avatar">{d.user?.prenom?.charAt(0)}{d.user?.nom?.charAt(0)}</div>
                          <div>
                            <div className="user-name">{d.user?.prenom} {d.user?.nom}</div>
                            <div className="user-email">{d.user?.equipe}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className={`badge ${d.typeDemande === 'TELETRAVAIL' ? 'badge-sky' : 'badge-violet'}`} style={{ gap: '8px' }}>
                          {d.typeDemande === 'TELETRAVAIL' ? <HomeIcon sx={{ fontSize: 16 }} /> : <EventIcon sx={{ fontSize: 16 }} />}
                          {d.typeDemande === 'TELETRAVAIL' ? 'Télétravail' : 'Congé'}
                        </span>
                      </td>
                      <td>
                        <div style={{ fontSize: '0.8rem' }}>{d.dateDebut} <br/> <span style={{ color: 'var(--text-tertiary)' }}>au</span> {d.dateFin}</div>
                      </td>
                      <td>
                        <div className="flex gap-1">
                          <button 
                            className="btn btn-success btn-sm p-1" 
                            title="Valider"
                            onClick={() => handleQuickAction(d.id, d.typeDemande, 'valider')}
                          >
                            <CheckIcon sx={{ fontSize: 18 }} />
                          </button>
                          <button 
                            className="btn btn-danger btn-sm p-1" 
                            title="Refuser"
                            onClick={() => handleQuickAction(d.id, d.typeDemande, 'refuser')}
                          >
                            <CloseIcon sx={{ fontSize: 18 }} />
                          </button>
                          <Link to="/chef/demandes-a-valider" className="btn btn-ghost btn-sm p-1" title="Détails">
                            <VisibilityIcon sx={{ fontSize: 18 }} />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Sidebar: Attendance Today */}
        <div className="sidebar-widgets">
          <div className="card">
            <h3 className="card-title" style={{ marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <LocationOnIcon fontSize="small" sx={{ color: 'var(--color-primary)' }} />
              Présence Aujourd'hui
            </h3>
            
            <div className="attendance-section mb-4">
              <h4 style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-tertiary)', marginBottom: '0.75rem', display: 'flex', gap: '6px', alignItems: 'center' }}>
                <BeachAccessIcon sx={{ fontSize: 14 }} /> En Congés ({employesStatus.conge.length})
              </h4>
              <div className="flex flex-col gap-1">
                {employesStatus.conge.length === 0 && <p style={{ fontSize: '0.8rem', color: 'var(--text-disabled)' }}>Personne</p>}
                {employesStatus.conge.map((emp, i) => (
                  <div key={i} className="flex items-center gap-1">
                    <div className="user-avatar" style={{ width: '24px', height: '24px', fontSize: '0.65rem' }}>{emp.prenom?.charAt(0)}</div>
                    <span style={{ fontSize: '0.85rem' }}>{emp.prenom} {emp.nom}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="attendance-section mb-4">
              <h4 style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-tertiary)', marginBottom: '0.75rem', display: 'flex', gap: '6px', alignItems: 'center' }}>
                <HomeIcon sx={{ fontSize: 14 }} /> Télétravail ({employesStatus.teletravail.length})
              </h4>
              <div className="flex flex-col gap-1">
                {employesStatus.teletravail.length === 0 && <p style={{ fontSize: '0.8rem', color: 'var(--text-disabled)' }}>Personne</p>}
                {employesStatus.teletravail.map((emp, i) => (
                  <div key={i} className="flex items-center gap-1">
                    <div className="user-avatar" style={{ width: '24px', height: '24px', fontSize: '0.65rem' }}>{emp.prenom?.charAt(0)}</div>
                    <span style={{ fontSize: '0.85rem' }}>{emp.prenom} {emp.nom}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="attendance-section">
              <h4 style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-tertiary)', marginBottom: '0.75rem', display: 'flex', gap: '6px', alignItems: 'center' }}>
                <BusinessIcon sx={{ fontSize: 14 }} /> Au Bureau ({employesStatus.presentiel.length})
              </h4>
              <div className="flex flex-col gap-1">
                {employesStatus.presentiel.length === 0 && <p style={{ fontSize: '0.8rem', color: 'var(--text-disabled)' }}>Personne</p>}
                {employesStatus.presentiel.map((emp, i) => (
                  <div key={i} className="flex items-center gap-1">
                    <div className="user-avatar" style={{ width: '24px', height: '24px', fontSize: '0.65rem' }}>{emp.prenom?.charAt(0)}</div>
                    <span style={{ fontSize: '0.85rem' }}>{emp.prenom} {emp.nom}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="card" style={{ marginTop: '1.5rem' }}>
            <h3 className="card-title" style={{ marginBottom: '1rem' }}>Planning d'équipe</h3>
            <Link to="/chef/planning-equipe" className="btn btn-secondary w-full">Consulter le calendrier</Link>
          </div>
        </div>
      </div>

      <style>{`
        .dashboard-grid { display: grid; grid-template-columns: 1fr 300px; gap: 1.5rem; }
        .attendance-section { background: var(--bg-subtle); padding: 0.75rem; border-radius: var(--radius-md); }
        @media (max-width: 950px) {
          .dashboard-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
};

export default DashboardChef;
