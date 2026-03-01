import React, { useState, useEffect } from 'react';
import { useAuthStore } from '../../store/authStore';
import chefService from '../../services/chefService';

export const GestionPresence = () => {
  const [tabValue, setTabValue] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { utilisateur: storeUtilisateur } = useAuthStore();
  const [utilisateur, setUtilisateur] = useState(null);

  // Initialize user
  useEffect(() => {
    const initUser = () => {
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        try {
          const parsedUser = JSON.parse(storedUser);
          setUtilisateur(parsedUser);
          return;
        } catch (e) {
          console.error('Error parsing user:', e);
        }
      }
      if (storeUtilisateur) {
        setUtilisateur(storeUtilisateur);
      }
    };
    initUser();
  }, [storeUtilisateur]);

  // Fetch presence data
  useEffect(() => {
    if (utilisateur && utilisateur.id) {
      fetchPresenceData();
    }
  }, [utilisateur]);

  const fetchPresenceData = async () => {
    if (!utilisateur || !utilisateur.id) return;
    
    try {
      setLoading(true);
      setError(null);

      // Get today's stats from backend
      const todayStatsResponse = await chefService.getTodayStats(utilisateur.id);
      const todayStats = todayStatsResponse.data || todayStatsResponse;

      // Get all employees
      const employeesResponse = await chefService.getAllUsers();
      const allEmployees = employeesResponse.data || employeesResponse;

      // Get IDs of employees on leave or remote work today
      const employesEnCongeIds = (todayStats.employesEnConge || []).map(e => e.id);
      const employesEnTeletravailIds = (todayStats.employesEnTeletravail || []).map(e => e.id);

      // Build employee list with presence status
      const employeesWithPresence = allEmployees
        .filter(emp => emp.role !== 'CHEF_DE_PROJET') // Exclude chefs from the list
        .map(emp => {
          let statut = 'presentiel';
          let bureau = emp.bureau || '-';

          if (employesEnCongeIds.includes(emp.id)) {
            statut = 'conge';
            bureau = '-';
          } else if (employesEnTeletravailIds.includes(emp.id)) {
            statut = 'teletravail';
            bureau = '-';
          }

          return {
            id: emp.id,
            nom: `${emp.prenom || ''} ${emp.nom || ''}`.trim(),
            email: emp.email || '',
            equipe: emp.equipe || 'Sans équipe',
            statut: statut,
            bureau: bureau
          };
        });

      setEmployees(employeesWithPresence);
    } catch (err) {
      console.error('Error fetching presence data:', err);
      setError('Erreur lors du chargement des données de présence');
    } finally {
      setLoading(false);
    }
  };

  const filteredEmployees = employees.filter(emp => {
    const matchesSearch = emp.nom.toLowerCase().includes(searchTerm.toLowerCase()) || emp.equipe.toLowerCase().includes(searchTerm.toLowerCase());
    if (tabValue === 0) return matchesSearch;
    if (tabValue === 1) return matchesSearch && emp.statut === 'presentiel';
    if (tabValue === 2) return matchesSearch && emp.statut === 'teletravail';
    if (tabValue === 3) return matchesSearch && emp.statut === 'conge';
    return matchesSearch;
  });

  const stats = {
    total: employees.length,
    presentiel: employees.filter(e => e.statut === 'presentiel').length,
    teletravail: employees.filter(e => e.statut === 'teletravail').length,
    conge: employees.filter(e => e.statut === 'conge').length,
  };

  const getStatutInfo = (statut) => {
    const modes = {
      'presentiel': { label: 'Presentiel', color: '#4caf50', icon: '🏢' },
      'teletravail': { label: 'Telettravail', color: '#8b5cf6', icon: '🏠' },
      'conge': { label: 'En conge', color: '#f57c00', icon: '🏖️' }
    };
    return modes[statut] || modes['presentiel'];
  };

  return (
    <div className="presence-page">
      <div className="page-header">
        <h1>Gestion presence</h1>
        <p className="subtitle"> Consultez qui est present au bureau ou en telettravail</p>
      </div>

      <div className="stats-row">
        <div className="stat-card" style={{ '--stat-color': '#5f6cff' }}>
          <div className="stat-value">{stats.total}</div>
          <div className="stat-label">Total employes</div>
        </div>
        <div className="stat-card" style={{ '--stat-color': '#4caf50' }}>
          <div className="stat-value">{stats.presentiel}</div>
          <div className="stat-label">Presentiel</div>
        </div>
        <div className="stat-card" style={{ '--stat-color': '#8b5cf6' }}>
          <div className="stat-value">{stats.teletravail}</div>
          <div className="stat-label">Telettravail</div>
        </div>
        <div className="stat-card" style={{ '--stat-color': '#f57c00' }}>
          <div className="stat-value">{stats.conge}</div>
          <div className="stat-label">En conges</div>
        </div>
      </div>

      <div className="card toolbar-card">
        <div className="tabs">
          {['Tous', 'Presentiel', 'Telettravail', 'En conges'].map((tab, index) => (
            <button key={tab} className={`tab ${tabValue === index ? 'active' : ''}`} onClick={() => setTabValue(index)}>{tab}</button>
          ))}
        </div>
        <div className="search-box">
          <input type="text" placeholder="Rechercher..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="search-input" />
        </div>
      </div>

      <div className="card table-card">
        {loading ? (
          <div style={{ padding: '2rem', textAlign: 'center' }}>Chargement des données...</div>
        ) : error ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: '#ef4444' }}>{error}</div>
        ) : filteredEmployees.length === 0 ? (
          <div style={{ padding: '2rem', textAlign: 'center' }}>Aucun employé trouvé</div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Employe</th>
                <th>Equipe</th>
                <th>Statut</th>
                <th>Bureau</th>
              </tr>
            </thead>
            <tbody>
              {filteredEmployees.map((emp) => {
                const info = getStatutInfo(emp.statut);
                return (
                  <tr key={emp.id}>
                    <td>
                      <div className="user-cell">
                        <div className="user-avatar">{emp.nom.charAt(0)}</div>
                        <div className="user-info">
                          <div className="user-name">{emp.nom}</div>
                          <div className="user-email">{emp.email}</div>
                        </div>
                      </div>
                    </td>
                    <td>{emp.equipe}</td>
                    <td>
                      <span className="statut-badge" style={{ background: `${info.color}20`, color: info.color }}>
                        {info.icon} {info.label}
                      </span>
                    </td>
                    <td>
                      <span className="bureau-badge">📍 {emp.bureau}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      <style>{`
        .presence-page { max-width: 1200px; margin: 0 auto; }
        .page-header { margin-bottom: 2rem; }
        .page-header h1 { font-size: 2rem; margin-bottom: 0.5rem; background: linear-gradient(135deg, var(--accent-primary), var(--accent-secondary)); -webkit-background-clip: text; background-clip: text; color: transparent; }
        .subtitle { color: var(--text-secondary); }

        .stats-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1rem; margin-bottom: 1.5rem; }
        .stat-card { padding: 1.5rem; text-align: center; border-radius: 16px; background: var(--glass-bg); border: 1px solid var(--glass-border); }
        .stat-value { font-size: 2rem; font-weight: 700; color: var(--stat-color); }
        .stat-label { font-size: 0.9rem; color: var(--text-secondary); }

        .toolbar-card { display: flex; justify-content: space-between; align-items: center; padding: 1rem 1.5rem; margin-bottom: 1.5rem; flex-wrap: wrap; gap: 1rem; }
        .tabs { display: flex; gap: 0.5rem; }
        .tab { padding: 0.5rem 1rem; border: none; background: transparent; color: var(--text-secondary); border-radius: 8px; cursor: pointer; font-weight: 500; }
        .tab:hover { background: var(--glass-bg); }
        .tab.active { background: var(--accent-primary); color: white; }
        .search-box { padding: 0.5rem 1rem; background: var(--glass-bg); border: 1px solid var(--glass-border); border-radius: 10px; }
        .search-input { border: none; background: transparent; color: var(--text-primary); outline: none; width: 200px; }

        .data-table { width: 100%; border-collapse: collapse; }
        .data-table th { text-align: left; padding: 1rem; font-weight: 600; color: var(--text-secondary); border-bottom: 1px solid var(--glass-border); }
        .data-table td { padding: 1rem; border-bottom: 1px solid var(--glass-border); }
        .data-table tr:hover { background: var(--glass-bg); }

        .user-cell { display: flex; align-items: center; gap: 0.75rem; }
        .user-avatar { width: 40px; height: 40px; border-radius: 10px; background: linear-gradient(135deg, var(--accent-primary), var(--accent-secondary)); display: flex; align-items: center; justify-content: center; font-weight: 600; color: white; }
        .user-name { font-weight: 600; }
        .user-email { font-size: 0.8rem; color: var(--text-secondary); }

        .statut-badge { padding: 0.4rem 0.75rem; border-radius: 20px; font-size: 0.85rem; font-weight: 500; display: inline-flex; align-items: center; gap: 0.4rem; }
        .bureau-badge { color: var(--text-secondary); font-size: 0.9rem; }

        @media (max-width: 768px) {
          .stats-row { grid-template-columns: repeat(2, 1fr); }
        }
      `}</style>
    </div>
  );
};
