import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import adminService from '../../services/adminService';
import configService from '../../services/configService';
import chefService from '../../services/chefService';
import { 
  People as PeopleIcon, 
  SupervisorAccount as SupervisorAccountIcon, 
  Groups as GroupsIcon, 
  MeetingRoom as MeetingRoomIcon,
  Settings as SettingsIcon,
  Check as CheckIcon,
  Close as CloseIcon,
  Security as SecurityIcon,
  Assessment as AssessmentIcon,
  Notifications as NotificationsIcon,
  Info as InfoIcon
} from '@mui/icons-material';

export const DashboardAdmin = () => {
  const [stats, setStats] = useState({
    utilisateurs: 0,
    chefs: 0,
    equipes: 0,
    salles: 0
  });
  const [config, setConfig] = useState(null);
  const [demandesChefs, setDemandesChefs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [statsData, currentConfig, pendingResp] = await Promise.all([
        adminService.getStats().catch(() => ({})),
        configService.getConfiguration().catch(() => ({})),
        chefService.getPendingDemandes(null).catch(() => ({ all: [] }))
      ]);

      setStats({
        utilisateurs: statsData.utilisateurs || 0,
        chefs: statsData.chefs || 0,
        equipes: statsData.equipes || 0,
        salles: statsData.salles || 0
      });
      setConfig(currentConfig);
      
      // Filter only Chef requests for admin dashboard
      const chefsOnly = (pendingResp?.all || []).filter(d => d.user?.role?.nom === 'CHEF' || d.user?.role === 'CHEF');
      setDemandesChefs(chefsOnly.slice(0, 5));
    } catch (err) {
      setError('Erreur lors du chargement des données administrative');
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
      await fetchData();
    } catch (err) {
      alert('Erreur lors de l\'action');
    }
  };

  const statCards = [
    { title: 'Utilisateurs', value: stats.utilisateurs, icon: <PeopleIcon />, color: 'var(--color-primary)', path: '/admin/gestion-utilisateurs' },
    { title: 'Chefs de projet', value: stats.chefs, icon: <SupervisorAccountIcon />, color: 'var(--color-secondary)', path: '/admin/gestion-chefs' },
    { title: 'Équipes', value: stats.equipes, icon: <GroupsIcon />, color: 'var(--color-info)', path: '/admin/gestion-equipes' },
    { title: 'Salles', value: stats.salles, icon: <MeetingRoomIcon />, color: 'var(--color-warning)', path: '/admin/gestion-salles' },
  ];

  if (loading) {
    return (
      <div className="page-container">
        <div className="empty-state">
          <div className="spinner" style={{ margin: '0 auto 1rem' }} />
          <p>Chargement du panneau d'administration...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <header className="page-header">
        <h1>Console d'administration</h1>
        <p className="subtitle">Supervision globale de l'organisation et configuration du système.</p>
      </header>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="stats-row">
        {statCards.map((s, i) => (
          <Link to={s.path} key={i} className="stat-card" style={{ textDecoration: 'none' }}>
            <div className="stat-icon" style={{ background: `${s.color}15`, color: s.color }}>{s.icon}</div>
            <div className="stat-value">{s.value}</div>
            <div className="stat-label">{s.title}</div>
          </Link>
        ))}
      </div>

      <div className="dashboard-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '1.5rem', marginTop: '1rem' }}>
        <div className="flex flex-col gap-2">
          {/* Main management links */}
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Gestion de l'organisation</h3>
            </div>
            <div className="grid-links" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem', padding: '0.5rem 0' }}>
              <Link to="/admin/gestion-utilisateurs" className="card action-link-card">
                <h4>Comptes Employés</h4>
                <p>Création, édition et rôles</p>
              </Link>
              <Link to="/admin/gestion-equipes" className="card action-link-card">
                <h4>Structure Équipes</h4>
                <p>Affectations et départements</p>
              </Link>
              <Link to="/admin/statistiques" className="card action-link-card">
                <h4>Analyses RH</h4>
                <p>Congés et absentéisme</p>
              </Link>
              <Link to="/admin/notifications" className="card action-link-card">
                <h4>Communication</h4>
                <p>Alertes et annonces système</p>
              </Link>
            </div>
          </div>

          {/* Quick Chef Demands Table */}
          <div className="card table-card">
             <div className="card-header">
               <h3 className="card-title">Demandes des Chefs à valider</h3>
               <Link to="/admin/demandes-a-valider" className="btn btn-primary btn-sm">Gérer tout</Link>
             </div>
             <table className="data-table">
               <thead>
                 <tr>
                   <th>Chef de projet</th>
                   <th>Type</th>
                   <th>Actions</th>
                 </tr>
               </thead>
               <tbody>
                 {demandesChefs.length === 0 ? (
                   <tr><td colSpan="3" style={{ textAlign: 'center', padding: '1.5rem' }}>Aucune demande de chef en attente.</td></tr>
                 ) : (
                   demandesChefs.map(d => (
                     <tr key={d.id}>
                       <td>
                         <div className="user-cell">
                           <div className="user-avatar" style={{ background: '#ec4899', color: 'white' }}>{d.user?.prenom?.charAt(0)}</div>
                           <div><strong>{d.user?.prenom} {d.user?.nom}</strong><br/><small>{d.user?.equipe}</small></div>
                         </div>
                       </td>
                       <td><span className="badge badge-sky">{d.typeDemande || 'CONGE'}</span></td>
                        <td>
                          <div className="flex gap-1">
                            <button className="btn btn-success btn-sm p-1" onClick={() => handleQuickAction(d.id, d.typeDemande, 'valider')}>
                              <CheckIcon sx={{ fontSize: 18 }} />
                            </button>
                            <button className="btn btn-danger btn-sm p-1" onClick={() => handleQuickAction(d.id, d.typeDemande, 'refuser')}>
                              <CloseIcon sx={{ fontSize: 18 }} />
                            </button>
                          </div>
                        </td>
                     </tr>
                   ))
                 )}
               </tbody>
             </table>
          </div>

          <div className="card">
             <div className="card-header">
              <h3 className="card-title">État du système</h3>
            </div>
            <div className="system-status-list">
              <div className="status-item flex items-center justify-between" style={{ padding: '0.75rem 0', borderBottom: '1px solid var(--border-light)' }}>
                <span>Base de données (MySQL)</span>
                <span className="badge badge-success">Connecté</span>
              </div>
              <div className="status-item flex items-center justify-between" style={{ padding: '0.75rem 0', borderBottom: '1px solid var(--border-light)' }}>
                <span>Module Télétravail</span>
                <span className={`badge ${config?.teletravailActif ? 'badge-success' : 'badge-danger'}`}>
                  {config?.teletravailActif ? 'Actif' : 'Désactivé'}
                </span>
              </div>
              <div className="status-item flex items-center justify-between" style={{ padding: '0.75rem 0' }}>
                <span>Calcul automatique des soldes</span>
                <span className="badge badge-primary">Activé (Cron 06:00)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar: App Settings Summary */}
        <div className="sidebar-widgets">
          <div className="card" style={{ border: '1px solid var(--color-primary-muted)', background: 'var(--color-primary-muted)' }}>
            <div className="flex items-center justify-between" style={{ marginBottom: '1rem' }}>
              <h3 className="card-title">Configuration</h3>
              <Link to="/admin/configuration" className="btn btn-primary btn-sm" style={{ padding: '0 0.5rem', height: '28px' }}>Gérer</Link>
            </div>
            <div className="config-summary" style={{ fontSize: '0.85rem' }}>
              <div className="flex justify-between mb-2">
                <span className="text-secondary">Quota télétravail :</span>
                <span className="font-600"> {config?.maxJoursTeletravailSemaine || 2} j / sem</span>
              </div>
              <div className="flex justify-between mb-2">
                <span className="text-secondary">Places Bureau :</span>
                <span className="font-600"> {config?.nbPlacesPresentiel || 10} places</span>
              </div>
              <div className="flex justify-between mb-2">
                <span className="text-secondary">Acquisition CP :</span>
                <span className="font-600"> {config?.joursAcquisParMoisCP || 1.67} j / mois</span>
              </div>
              <div className="flex justify-between">
                <span className="text-secondary">Auto-validation :</span>
                <span className="font-600"> {config?.validationAutoTeletravail ? 'OUI' : 'NON'}</span>
              </div>
            </div>
          </div>
          
          <div className="card" style={{ marginTop: '1.5rem' }}>
            <h3 className="card-title" style={{ marginBottom: '1rem' }}>Support & Maintenance</h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
              Vérifiez les logs du serveur en cas de problème de synchronisation des soldes.
            </p>
            <button className="btn btn-secondary w-full btn-sm">Exporter les logs</button>
          </div>
        </div>
      </div>

      <style>{`
        .action-link-card {
          padding: 1rem;
          transition: all 0.2s;
          border: 1px solid var(--border-light);
          cursor: pointer;
          text-decoration: none;
        }
        .action-link-card:hover {
          border-color: var(--color-primary);
          box-shadow: var(--shadow-md);
          transform: translateY(-2px);
        }
        .action-link-card h4 { font-size: 0.9rem; margin-bottom: 0.25rem; }
        .action-link-card p { font-size: 0.75rem; margin: 0; }
        .font-600 { font-weight: 600; color: var(--text-primary); }
        .mb-2 { margin-bottom: 0.75rem; }
        @media (max-width: 1100px) {
          .dashboard-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
};

export default DashboardAdmin;
