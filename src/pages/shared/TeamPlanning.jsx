import React, { useState, useEffect, useMemo } from 'react';
import planningService from '../../services/planningService';
import authService from '../../services/authService';
import { 
  BeachAccess as BeachAccessIcon, 
  Home as HomeIcon, 
  Business as BusinessIcon,
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon
} from '@mui/icons-material';

export const TeamPlanning = ({ initialTeam = null }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [planningData, setPlanningData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth() + 1; // 1-indexed

  // Calculer les jours du mois
  const daysInMonth = useMemo(() => {
    return new Date(year, month, 0).getDate();
  }, [year, month]);

  const daysArray = useMemo(() => {
    return Array.from({ length: daysInMonth }, (_, i) => i + 1);
  }, [daysInMonth]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const data = await planningService.getMonthlyPlanning(year, month);
        setPlanningData(data);
      } catch (err) {
        setError('Erreur lors de la récupération du planning.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [year, month]);

  // Grouper les données par utilisateur
  const usersPlanning = useMemo(() => {
    const map = new Map();
    planningData.forEach(item => {
      if (!map.has(item.userId)) {
        map.set(item.userId, { 
          userId: item.userId, 
          equipe: item.equipe,
          days: {} 
        });
      }
      map.get(item.userId).days[item.jour] = item.typeJour;
    });

    // Optionnel : Récupérer les noms des utilisateurs si possible, 
    // sinon on affiche juste l'ID ou on attend une jointure backend.
    // Pour l'instant, on affiche par userId.
    return Array.from(map.values());
  }, [planningData]);

  const changeMonth = (offset) => {
    const newDate = new Date(currentDate.setMonth(currentDate.getMonth() + offset));
    setCurrentDate(new Date(newDate));
  };

  const getStatusIcon = (type) => {
    switch (type) {
      case 'CONGE': return <div className="status-indicator status-leave" title="Congé"><BeachAccessIcon sx={{ fontSize: 16 }} /></div>;
      case 'TELETRAVAIL': return <div className="status-indicator status-remote" title="Télétravail"><HomeIcon sx={{ fontSize: 16 }} /></div>;
      case 'PRESENTIEL': return <div className="status-indicator status-office" title="Bureau"><BusinessIcon sx={{ fontSize: 16 }} /></div>;
      default: return null;
    }
  };

  const isWeekend = (day) => {
    const d = new Date(year, month - 1, day).getDay();
    return d === 0 || d === 6;
  };

  const getDayName = (day) => {
    const date = new Date(year, month - 1, day);
    return date.toLocaleDateString('fr-FR', { weekday: 'short' }).toUpperCase();
  };

  if (loading && planningData.length === 0) {
    return <div className="empty-state"><div className="spinner" />Chargement du planning...</div>;
  }

  return (
    <div className="planning-container">
      <div className="planning-header-bar">
        <div className="flex items-center gap-2">
          <h2 style={{ margin: 0, fontSize: '1.1rem' }}>
            {currentDate.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }).toUpperCase()}
          </h2>
          <div className="flex gap-1">
            <button className="btn btn-ghost btn-sm" onClick={() => changeMonth(-1)}><ChevronLeftIcon sx={{ fontSize: 20 }} /></button>
            <button className="btn btn-ghost btn-sm" onClick={() => setCurrentDate(new Date())}>Aujourd'hui</button>
            <button className="btn btn-ghost btn-sm" onClick={() => changeMonth(1)}><ChevronRightIcon sx={{ fontSize: 20 }} /></button>
          </div>
        </div>
        <div className="flex gap-1">
           {/* Filtres par équipe ici si besoin */}
        </div>
      </div>

      <div className="planning-scroll-area">
        <div className="planning-grid" style={{ '--days-count': daysInMonth }}>
          {/* En-tête des jours */}
          <div className="planning-cell user-header day-header">Collaborateurs</div>
          {daysArray.map(day => (
            <div key={day} className={`planning-cell day-header ${isWeekend(day) ? 'weekend' : ''}`}>
              <span style={{ fontSize: '0.65rem', opacity: 0.7 }}>{getDayName(day)}</span>
              <span>{day}</span>
            </div>
          ))}

          {/* Lignes par utilisateur */}
          {usersPlanning.map(user => (
            <React.Fragment key={user.userId}>
              <div className="planning-row" style={{ display: 'contents' }}>
                <div className="planning-cell user-header">
                   <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '0.85rem' }}>Utilisateur #{user.userId}</span>
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-tertiary)' }}>{user.equipe}</span>
                   </div>
                </div>
                {daysArray.map(day => (
                  <div key={day} className={`planning-cell ${isWeekend(day) ? 'weekend' : ''}`}>
                    {getStatusIcon(user.days[day])}
                  </div>
                ))}
              </div>
            </React.Fragment>
          ))}
        </div>
      </div>

      <div className="planning-legend">
        <div className="legend-item"><div className="legend-box status-office"><BusinessIcon sx={{ fontSize: 14 }} /></div> Bureau</div>
        <div className="legend-item"><div className="legend-box status-remote"><HomeIcon sx={{ fontSize: 14 }} /></div> Télétravail</div>
        <div className="legend-item"><div className="legend-box status-leave"><BeachAccessIcon sx={{ fontSize: 14 }} /></div> Congés / Absence</div>
        <div className="legend-item"><div className="legend-box" style={{ background: 'var(--bg-muted)', border: '1px solid var(--border-light)' }}></div> Weekend</div>
      </div>
    </div>
  );
};

export default TeamPlanning;
