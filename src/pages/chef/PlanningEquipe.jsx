import React, { useState, useEffect } from 'react';
import adminService from '../../services/adminService';
import chefService from '../../services/chefService';

export const PlanningEquipe = () => {
  const [equipes, setEquipes] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);

  // Format date for display
  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('fr-FR');
  };

  // Fetch teams and users data
  const fetchPlanningData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch all users grouped by equipe from the API
      const usersByEquipeResponse = await chefService.getUsersByEquipe();
      const usersByEquipe = usersByEquipeResponse.data || usersByEquipeResponse;

      // If we have users grouped by equipe, use them
      if (usersByEquipe && Object.keys(usersByEquipe).length > 0) {
        setEquipes(usersByEquipe);
      } else {
        // Try to fetch all group them employees and manually
        try {
          const employeesResponse = await chefService.getEmployees();
          const employees = employeesResponse.data || employeesResponse;
          
          // Group employees by equipe
          const grouped = {};
          employees.forEach(emp => {
            const equipe = emp.equipe || 'Sans équipe';
            if (!grouped[equipe]) {
              grouped[equipe] = [];
            }
            grouped[equipe].push(emp);
          });
          setEquipes(grouped);
        } catch (empErr) {
          console.error('Error fetching employees:', empErr);
          setEquipes({});
        }
      }

    } catch (err) {
      console.error('Error fetching planning data:', err);
      setError('Erreur lors du chargement des données: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlanningData();
  }, []);

  const weekDays = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi'];
  
  // Generate current week dates
  const getWeekDates = () => {
    const dates = [];
    const today = new Date();
    const dayOfWeek = today.getDay();
    const monday = new Date(today);
    monday.setDate(today.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));
    
    for (let i = 0; i < 5; i++) {
      const date = new Date(monday);
      date.setDate(monday.getDate() + i);
      dates.push(date.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' }));
    }
    return dates;
  };
  
  const dates = getWeekDates();

  const getModeInfo = (mode) => {
    const modes = {
      'P': { label: 'Present', color: '#4caf50', icon: '🏢' },
      'T': { label: 'Telettravail', color: '#8b5cf6', icon: '🏠' },
      'A': { label: 'Absence', color: '#ef4444', icon: '❌' }
    };
    return modes[mode] || modes['P'];
  };

  // Get color for each equipe
  const getEquipeColor = (index) => {
    const colors = ['#5f6cff', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981'];
    return colors[index % colors.length];
  };

  return (
    <div className="planning-page">
      <div className="page-header">
        <h1>Planning equipe</h1>
        <p className="subtitle">Gerez le planning de telettravail et presentiel de vos equipes</p>
      </div>

      {error && (
        <div className="alert alert-danger" style={{ marginBottom: '1rem' }}>
          {error}
        </div>
      )}

      <div className="card legend-card">
        <span className="legend-title">Legende:</span>
        <div className="legend-items">
          <div className="legend-item"><span className="legend-dot" style={{ background: '#4caf50' }}></span> Presentiel</div>
          <div className="legend-item"><span className="legend-dot" style={{ background: '#8b5cf6' }}></span> Telettravail</div>
          <div className="legend-item"><span className="legend-dot" style={{ background: '#ef4444' }}></span> Absence</div>
        </div>
      </div>

      {loading ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          Chargement...
        </div>
      ) : Object.keys(equipes).length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <p>Aucune equipe trouvee</p>
          <p style={{ fontSize: '0.9rem', color: '#6b7280' }}>
            Veuillez creer des equipes dans la gestion des equipes
          </p>
        </div>
      ) : (
        Object.entries(equipes).map(([equipeName, members], index) => (
          <div className="card planning-card" key={equipeName}>
            <div className="equipe-header" style={{ background: getEquipeColor(index) }}>
              <div className="equipe-title">
                <span className="equipe-icon">👥</span>
                <h3>{equipeName}</h3>
              </div>
              <span className="equipe-badge">{members.length} employes</span>
            </div>

            <div className="planning-table">
              <div className="planning-row header">
                <div className="employee-cell header-cell">Employe</div>
                {weekDays.map((day, i) => (
                  <div key={i} className="day-cell header-cell">
                    <div className="day-name">{day}</div>
                    <div className="day-date">{dates[i]}</div>
                  </div>
                ))}
                <div className="action-cell header-cell">Actions</div>
              </div>

              {members && members.length > 0 ? (
                members.map((member) => (
                  <div key={member.id} className="planning-row">
                    <div className="employee-cell">
                      <div className="employee-avatar" style={{ background: getEquipeColor(index) }}>
                        {member.prenom ? member.prenom.charAt(0).toUpperCase() : '?'}
                        {member.nom ? member.nom.charAt(0).toUpperCase() : ''}
                      </div>
                      <div className="employee-info">
                        <span className="employee-name">{member.prenom} {member.nom}</span>
                      </div>
                    </div>
                    {weekDays.map((_, dayIndex) => {
                      const mode = member.presence ? member.presence[dayIndex] : 'P';
                      const modeInfo = getModeInfo(mode);
                      return (
                        <div key={dayIndex} className="mode-cell" style={{ background: modeInfo.color }}>
                          {modeInfo.icon}
                        </div>
                      );
                    })}
                    <div className="action-cell">
                      <button className="btn-small" onClick={() => setOpenDialog(true)}>
                        Modifier
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="planning-row empty-row">
                  <div className="empty-cell" style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '2rem', color: '#6b7280' }}>
                    Aucun employe dans cette equipe
                  </div>
                </div>
              )}
            </div>
          </div>
        ))
      )}

      {openDialog && (
        <div className="modal-overlay" onClick={() => setOpenDialog(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Modifier le mode de travail</h3>
              <button className="close-btn" onClick={() => setOpenDialog(false)}>×</button>
            </div>
            <div className="modal-body">
              <p>Selectionnez le mode de travail pour chaque jour:</p>
              <div className="mode-options">
                <label className="mode-option">
                  <input type="radio" name="mode" value="P" defaultChecked />
                  <div className="mode-icon" style={{ background: '#4caf50' }}>🏢</div>
                  <span>Presentiel</span>
                </label>
                <label className="mode-option">
                  <input type="radio" name="mode" value="T" />
                  <div className="mode-icon" style={{ background: '#8b5cf6' }}>🏠</div>
                  <span>Telettravail</span>
                </label>
                <label className="mode-option">
                  <input type="radio" name="mode" value="A" />
                  <div className="mode-icon" style={{ background: '#ef4444' }}>❌</div>
                  <span>Absence</span>
                </label>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-secondary" onClick={() => setOpenDialog(false)}>Annuler</button>
              <button className="btn-primary" onClick={() => setOpenDialog(false)}>Enregistrer</button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .planning-page {
          padding: 2rem;
        }

        .page-header {
          margin-bottom: 2rem;
        }

        .page-header h1 {
          font-size: 2rem;
          font-weight: 700;
          color: #1f2937;
          margin: 0 0 0.5rem 0;
        }

        .subtitle {
          color: #6b7280;
          font-size: 1rem;
          margin: 0;
        }

        .legend-card {
          display: flex;
          align-items: center;
          gap: 1rem;
          margin-bottom: 1.5rem;
        }

        .legend-title {
          font-weight: 600;
          color: #1f2937;
        }

        .legend-items {
          display: flex;
          gap: 1.5rem;
        }

        .legend-item {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.9rem;
          color: #6b7280;
        }

        .legend-dot {
          width: 12px;
          height: 12px;
          border-radius: 50%;
        }

        .planning-card {
          margin-bottom: 1.5rem;
          padding: 0;
          overflow: hidden;
        }

        .equipe-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1rem 1.5rem;
          color: white;
        }

        .equipe-title {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .equipe-icon {
          font-size: 1.5rem;
        }

        .equipe-title h3 {
          margin: 0;
          font-size: 1.25rem;
        }

        .equipe-badge {
          background: rgba(255, 255, 255, 0.2);
          padding: 0.25rem 0.75rem;
          border-radius: 12px;
          font-size: 0.875rem;
        }

        .planning-table {
          padding: 1rem;
        }

        .planning-row {
          display: grid;
          grid-template-columns: 2fr repeat(5, 1fr) 1fr;
          gap: 0.5rem;
          align-items: center;
          padding: 0.75rem 0;
          border-bottom: 1px solid #e5e7eb;
        }

        .planning-row:last-child {
          border-bottom: none;
        }

        .planning-row.header {
          font-weight: 600;
          color: #6b7280;
          font-size: 0.875rem;
        }

        .employee-cell {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .employee-avatar {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-weight: 600;
          font-size: 0.875rem;
        }

        .employee-info {
          display: flex;
          flex-direction: column;
        }

        .employee-name {
          font-weight: 500;
          color: #1f2937;
        }

        .day-cell {
          text-align: center;
        }

        .day-name {
          font-size: 0.75rem;
          color: #6b7280;
        }

        .day-date {
          font-size: 0.875rem;
          font-weight: 500;
          color: #1f2937;
        }

        .mode-cell {
          width: 40px;
          height: 40px;
          border-radius: 10px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto;
          cursor: pointer;
          font-size: 1.25rem;
          transition: transform 0.2s;
        }

        .mode-cell:hover {
          transform: scale(1.1);
        }

        .btn-small {
          padding: 0.4rem 0.75rem;
          background: #f3f4f6;
          border: 1px solid #e5e7eb;
          border-radius: 6px;
          color: #1f2937;
          cursor: pointer;
          font-size: 0.85rem;
        }

        .modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.7);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
        }

        .modal {
          background: white;
          border-radius: 16px;
          width: 90%;
          max-width: 400px;
        }

        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1.5rem;
          border-bottom: 1px solid #e5e7eb;
        }

        .modal-header h3 {
          margin: 0;
        }

        .close-btn {
          background: none;
          border: none;
          font-size: 1.25rem;
          cursor: pointer;
          color: #6b7280;
        }

        .modal-body {
          padding: 1.5rem;
        }

        .modal-body p {
          margin-bottom: 1rem;
          color: #6b7280;
        }

        .modal-footer {
          display: flex;
          justify-content: flex-end;
          gap: 0.75rem;
          padding: 1.5rem;
          border-top: 1px solid #e5e7eb;
        }

        .mode-options {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .mode-option {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 1rem;
          background: #f9fafb;
          border-radius: 10px;
          cursor: pointer;
          border: 1px solid transparent;
        }

        .mode-option:has(input:checked) {
          border-color: #667eea;
        }

        .mode-option input {
          display: none;
        }

        .mode-icon {
          width: 40px;
          height: 40px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.25rem;
        }

        .btn-secondary {
          background: #f3f4f6;
          border: 1px solid #e5e7eb;
          color: #1f2937;
          padding: 0.6rem 1.25rem;
          border-radius: 8px;
          cursor: pointer;
        }

        .btn-primary {
          background: #667eea;
          border: none;
          color: white;
          padding: 0.6rem 1.25rem;
          border-radius: 8px;
          cursor: pointer;
        }
      `}</style>
    </div>
  );
};
