import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import chefService from '../../services/chefService';

export const DashboardChef = () => {
  const { utilisateur: storeUtilisateur } = useAuthStore();
  const [utilisateur, setUtilisateur] = useState(null);
  const [stats, setStats] = useState({
    totalEmployes: 0,
    enConge: 0,
    enTeletravail: 0,
    enPresentiel: 0,
    demandesEnAttente: 0,
    demandesValidees: 0,
    demandesRefusees: 0
  });
  const [employesEnConge, setEmployesEnConge] = useState([]);
  const [employesTeletravail, setEmployesTeletravail] = useState([]);
  const [dernieresDemandes, setDernieresDemandes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setUtilisateur(parsedUser);
      } catch (e) {
        if (storeUtilisateur) setUtilisateur(storeUtilisateur);
      }
    } else if (storeUtilisateur) {
      setUtilisateur(storeUtilisateur);
    }
  }, [storeUtilisateur]);

  useEffect(() => {
    if (utilisateur && utilisateur.id) {
      fetchDashboardData();
    } else if (utilisateur === null) {
      setLoading(false);
      setError('Utilisateur non connecté');
    }
  }, [utilisateur]);

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('fr-FR');
  };

  const mapStatut = (statut) => {
    if (!statut) return 'En attente';
    const statuts = {
      'EN_ATTENTE': 'En attente',
      'VALIDEE': 'Validée',
      'REFUSEE': 'Refusée',
      'ANNULEE': 'Annulée'
    };
    return statuts[statut] || statut;
  };

  const fetchDashboardData = async () => {
    if (!utilisateur || !utilisateur.id) {
      setError('Utilisateur non connecté');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const chefId = utilisateur.id;
      const todayStatsResponse = await chefService.getTodayStats(chefId);
      const todayStats = todayStatsResponse || {};
      const teamStatsResponse = await chefService.getTeamRequestStats(chefId);
      const teamStats = teamStatsResponse || { enAttente: 0, validees: 0, refusees: 0 };
      const pendingResponse = await chefService.getPendingDemandes(chefId);
      const allDemandes = pendingResponse?.all || [];
      
      const formattedDemandes = allDemandes.map(d => ({
        id: d.id,
        type: d.typeDemande || 'CONGE',
        typeLabel: d.typeConge?.libelle || (d.typeDemande === 'TELETRAVAIL' ? 'Télétravail' : 'Congé'),
        employe: d.user ? `${d.user.prenom || ''} ${d.user.nom || ''}`.trim() : 'Unknown',
        dateDebut: d.dateDebut ? formatDate(d.dateDebut) : '',
        dateFin: d.dateFin ? formatDate(d.dateFin) : '',
        jours: d.nombreJours || 0,
        motif: d.motif || '',
        statut: mapStatut(d.statut),
        originalData: d
      }));

      setStats({
        totalEmployes: todayStats.totalEmployes || 0,
        enConge: todayStats.enConge || 0,
        enTeletravail: todayStats.enTeletravail || 0,
        enPresentiel: todayStats.enPresentiel || 0,
        demandesEnAttente: teamStats.enAttente || 0,
        demandesValidees: teamStats.validees || 0,
        demandesRefusees: teamStats.refusees || 0
      });

      setEmployesEnConge(todayStats.employesEnConge || []);
      setEmployesTeletravail(todayStats.employesEnTeletravail || []);
      setDernieresDemandes(formattedDemandes.slice(0, 3));

    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setError(err.response?.data?.message || err.message || 'Erreur lors du chargement des données');
    } finally {
      setLoading(false);
    }
  };

  const getInitials = (prenom, nom) => {
    const p = prenom ? prenom.charAt(0).toUpperCase() : '?';
    const n = nom ? nom.charAt(0).toUpperCase() : '';
    return p + n;
  };

  const getStatusBadge = (statut) => {
    if (statut === 'Validée') return 'badge-success';
    if (statut === 'Refusée') return 'badge-danger';
    return 'badge-warning';
  };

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
        <h1>Tableau de bord Chef de Projet</h1>
        <p className="subtitle">Bienvenue dans votre espace de gestion d'équipe</p>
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
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
          </div>
          <div>
            <div className="stat-value" style={{ color: 'var(--rose-600)' }}>{stats.totalEmployes}</div>
            <div className="stat-label">Employés</div>
          </div>
        </div>

        <div className="stat-card" style={{ '--stat-accent': 'var(--rose-600)' }}>
          <div className="stat-icon" style={{ background: 'var(--rose-200)', color: 'var(--rose-700)' }}>
            <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <div>
            <div className="stat-value" style={{ color: 'var(--rose-700)' }}>{stats.enConge}</div>
            <div className="stat-label">En congés</div>
          </div>
        </div>

        <div className="stat-card" style={{ '--stat-accent': 'var(--rose-400)' }}>
          <div className="stat-icon" style={{ background: 'var(--rose-50)', color: 'var(--rose-400)' }}>
            <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
          </div>
          <div>
            <div className="stat-value" style={{ color: 'var(--rose-500)' }}>{stats.enTeletravail}</div>
            <div className="stat-label">Télétravail</div>
          </div>
        </div>

        <div className="stat-card" style={{ '--stat-accent': 'var(--rose-700)' }}>
          <div className="stat-icon" style={{ background: 'var(--rose-100)', color: 'var(--rose-800)' }}>
            <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </div>
          <div>
            <div className="stat-value" style={{ color: 'var(--rose-800)' }}>{stats.enPresentiel}</div>
            <div className="stat-label">Présentiel</div>
          </div>
        </div>

        <div className="stat-card" style={{ '--stat-accent': '#f59e0b' }}>
          <div className="stat-icon" style={{ background: '#fef3c7', color: '#d97706' }}>
            <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div>
            <div className="stat-value" style={{ color: '#d97706' }}>{stats.demandesEnAttente}</div>
            <div className="stat-label">En attente</div>
          </div>
        </div>

        <div className="stat-card" style={{ '--stat-accent': '#10b981' }}>
          <div className="stat-icon" style={{ background: '#d1fae5', color: '#059669' }}>
            <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div>
            <div className="stat-value" style={{ color: '#059669' }}>{stats.demandesValidees}</div>
            <div className="stat-label">Validées</div>
          </div>
        </div>
      </div>

      {/* Team Status Cards */}
      <div className="grid grid-cols-2 gap-4" style={{ marginTop: '2rem' }}>
        {/* Employees on Leave */}
        <div className="card anime-apparition-bas delai-2">
          <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem 1.5rem', borderBottom: '1px solid var(--gris-100)' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 600, margin: 0 }}>Employés en congés</h3>
            <span className="badge badge-rose">{employesEnConge.length}</span>
          </div>
          <div style={{ padding: '1rem' }}>
            {employesEnConge.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {employesEnConge.map((emp, index) => (
                  <div key={index} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.5rem', borderRadius: 'var(--radius-md)', background: 'var(--rose-50)' }}>
                    <div className="avatar avatar-sm" style={{ background: 'var(--rose-400)', color: 'white' }}>
                      {getInitials(emp.prenom, emp.nom)}
                    </div>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{emp.prenom} {emp.nom}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--gris-500)' }}>{emp.typeConge || 'Congé'}</div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ textAlign: 'center', color: 'var(--gris-500)', padding: '1rem' }}>Aucun employé en congé</p>
            )}
          </div>
        </div>

        {/* Employees on Telework */}
        <div className="card anime-apparition-bas delai-2">
          <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem 1.5rem', borderBottom: '1px solid var(--gris-100)' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 600, margin: 0 }}>Employés en télétravail</h3>
            <span className="badge badge-rose">{employesTeletravail.length}</span>
          </div>
          <div style={{ padding: '1rem' }}>
            {employesTeletravail.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {employesTeletravail.map((emp, index) => (
                  <div key={index} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.5rem', borderRadius: 'var(--radius-md)', background: 'var(--rose-50)' }}>
                    <div className="avatar avatar-sm" style={{ background: 'var(--rose-500)', color: 'white' }}>
                      {getInitials(emp.prenom, emp.nom)}
                    </div>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{emp.prenom} {emp.nom}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--gris-500)' }}>Télétravail</div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ textAlign: 'center', color: 'var(--gris-500)', padding: '1rem' }}>Aucun employé en télétravail</p>
            )}
          </div>
        </div>
      </div>

      {/* Recent Requests */}
      <div className="card anime-apparition-bas delai-3" style={{ marginTop: '1.5rem', padding: 0 }}>
        <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem 1.5rem', borderBottom: '1px solid var(--gris-100)' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 600, margin: 0 }}>Demandes récentes</h3>
          <Link to="/chef/demandes-a-valider" className="see-all-link">Voir tout</Link>
        </div>
        <div className="demandes-list">
          {dernieresDemandes.length > 0 ? (
            dernieresDemandes.map((demande) => (
              <div key={demande.id} className="demande-item">
                <div className="demande-info">
                  <div className="demande-type">{demande.employe}</div>
                  <div className="demande-dates">{demande.typeLabel} - {demande.dateDebut} - {demande.dateFin}</div>
                </div>
                <span className={`badge ${getStatusBadge(demande.statut)}`}>
                  {demande.statut}
                </span>
              </div>
            ))
          ) : (
            <div className="demande-item">
              <div className="demande-info">
                <div className="demande-type">Aucune demande en attente</div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Animations */}
      <style>{`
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

export default DashboardChef;

