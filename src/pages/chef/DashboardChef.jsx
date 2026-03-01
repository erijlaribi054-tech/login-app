import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import chefService from '../../services/chefService';

export const DashboardChef = () => {
  // Try to get user from localStorage first, then from Zustand store
  const { utilisateur: storeUtilisateur, setAuth } = useAuthStore();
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
    // Initialize user from localStorage or Zustand store
    const initUser = () => {
      // First check localStorage
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        try {
          const parsedUser = JSON.parse(storedUser);
          setUtilisateur(parsedUser);
          return;
        } catch (e) {
          console.error('Error parsing user from localStorage:', e);
        }
      }
      
      // Then check Zustand store
      if (storeUtilisateur) {
        setUtilisateur(storeUtilisateur);
      }
    };
    
    initUser();
  }, [storeUtilisateur]);

  useEffect(() => {
    if (utilisateur && utilisateur.id) {
      fetchDashboardData();
    } else if (utilisateur === null) {
      // Still loading user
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

      // Get today's stats for the team
      const todayStatsResponse = await chefService.getTodayStats(chefId);
      const todayStats = todayStatsResponse || {};

      // Get team request statistics (pending, validated, rejected)
      const teamStatsResponse = await chefService.getTeamRequestStats(chefId);
      const teamStats = teamStatsResponse || { enAttente: 0, validees: 0, refusees: 0 };

      // Get pending requests from the team
      const pendingResponse = await chefService.getPendingDemandes(chefId);
      const allDemandes = pendingResponse?.all || [];
      
      // Format the requests for display
      const formattedDemandes = allDemandes.map(d => ({
        id: d.id,
        typeId: d.id,
        type: d.typeDemande || 'CONGE',
        typeLabel: d.typeConge?.libelle || (d.typeDemande === 'TELETRAVAIL' ? 'Télétravail' : 'Congé'),
        employe: d.user ? `${d.user.prenom || ''} ${d.user.nom || ''}`.trim() : 'Unknown',
        dateDebut: d.dateDebut ? formatDate(d.dateDebut) : '',
        dateFin: d.dateFin ? formatDate(d.dateFin) : '',
        jours: d.nombreJours || 0,
        motif: d.motif || '',
        dateDemande: d.dateCreation ? formatDate(d.dateCreation) : '',
        statut: mapStatut(d.statut),
        urgent: d.urgent || false,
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
      // Show more details for debugging
      const errorMessage = err.response?.data?.message || err.message || 'Erreur lors du chargement des données';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const getInitials = (prenom, nom) => {
    const p = prenom ? prenom.charAt(0).toUpperCase() : '?';
    const n = nom ? nom.charAt(0).toUpperCase() : '';
    return p + n;
  };

  return (
    <div className="dashboard-chef">
      <div className="dashboard-content">
        <div className="page-header">
          <h1>Dashboard Chef de Projet</h1>
          <p className="subtitle">Bienvenue dans votre espace de gestion d'équipe</p>
        </div>

        {error && (
          <div className="alert alert-danger" style={{marginBottom: '1rem'}}>
            {error}
          </div>
        )}

        <div className="stats-grid">
          <div className="stat-card extraordinary">
            <div className="stat-info">
              <div className="stat-value">{loading ? '...' : stats.totalEmployes}</div>
              <div className="stat-label">Employés</div>
            </div>
          </div>

          <div className="stat-card extraordinary pink">
            <div className="stat-info">
              <div className="stat-value">{loading ? '...' : stats.enConge}</div>
              <div className="stat-label">En congés</div>
            </div>
          </div>

          <div className="stat-card extraordinary purple">
            <div className="stat-info">
              <div className="stat-value">{loading ? '...' : stats.enTeletravail}</div>
              <div className="stat-label">Télétravail</div>
            </div>
          </div>

          <div className="stat-card extraordinary green">
            <div className="stat-info">
              <div className="stat-value">{loading ? '...' : stats.enPresentiel}</div>
              <div className="stat-label">Présentiel</div>
            </div>
          </div>

          <div className="stat-card extraordinary orange">
            <div className="stat-info">
              <div className="stat-value">{loading ? '...' : stats.demandesEnAttente}</div>
              <div className="stat-label">En attente</div>
            </div>
          </div>

          <div className="stat-card extraordinary teal">
            <div className="stat-info">
              <div className="stat-value">{loading ? '...' : stats.demandesValidees}</div>
              <div className="stat-label">Validées</div>
            </div>
          </div>
        </div>

        <div className="dashboard-grid">
          <div className="card">
            <div className="card-header">
              <h3>Employés en congés</h3>
              <span className="badge">{employesEnConge.length}</span>
            </div>
            <div className="card-body">
              {loading ? (
                <div className="loading">Chargement...</div>
              ) : employesEnConge.length > 0 ? (
                <div className="employee-list">
                  {employesEnConge.map((emp, index) => (
                    <div key={index} className="employee-item">
                      <div className="employee-avatar pink">
                        {getInitials(emp.prenom, emp.nom)}
                      </div>
                      <div className="employee-info">
                        <div className="employee-name">{emp.prenom} {emp.nom}</div>
                        <div className="employee-team">{emp.typeConge || 'Congé'}</div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="empty-state">Aucun employé en congé</div>
              )}
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h3>Employés en télétravail</h3>
              <span className="badge">{employesTeletravail.length}</span>
            </div>
            <div className="card-body">
              {loading ? (
                <div className="loading">Chargement...</div>
              ) : employesTeletravail.length > 0 ? (
                <div className="employee-list">
                  {employesTeletravail.map((emp, index) => (
                    <div key={index} className="employee-item">
                      <div className="employee-avatar purple">
                        {getInitials(emp.prenom, emp.nom)}
                      </div>
                      <div className="employee-info">
                        <div className="employee-name">{emp.prenom} {emp.nom}</div>
                        <div className="employee-team">Télétravail</div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="empty-state">Aucun employé en télétravail</div>
              )}
            </div>
          </div>

          <div className="card card-wide">
            <div className="card-header">
              <h3>Demandes recents</h3>
              <Link to="/chef/demandes-a-valider" className="see-all-link">Voir tout</Link>
            </div>
            <div className="card-body">
              {loading ? (
                <div className="loading">Chargement...</div>
              ) : dernieresDemandes.length > 0 ? (
                <div className="demandes-list">
                  {dernieresDemandes.map((demande) => (
                    <div key={demande.id} className="demande-item">
                      <div className="demande-info">
                        <div className="demande-employee">{demande.employe}</div>
                        <div className="demande-details">{demande.typeLabel} - {demande.dateDebut} - {demande.dateFin}</div>
                      </div>
                      <span className={"demande-status " + (demande.statut === 'Validée' ? 'validee' : 'attente')}>
                        {demande.statut}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="empty-state">Aucune demande en attente</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardChef;
