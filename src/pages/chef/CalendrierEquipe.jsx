import React, { useState, useEffect } from 'react';
import chefService from '../../services/chefService';

export const CalendrierEquipe = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadEmployees = async () => {
      try {
        setLoading(true);
        const data = await chefService.getAllUsers();
        // Attribuer des couleurs aux employés pour le calendrier
        const colors = ['#6366f1', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#ec4899'];
        const mappedEmployees = data.map((emp, idx) => ({
          id: emp.id,
          nom: `${emp.prenom} ${emp.nom}`,
          color: colors[idx % colors.length]
        }));
        setEmployees(mappedEmployees);
      } catch (err) {
        console.error('Erreur lors du chargement des employés:', err);
      } finally {
        setLoading(false);
      }
    };
    loadEmployees();
  }, []);

  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const days = [];
    
    let startDay = firstDay.getDay() - 1;
    if (startDay < 0) startDay = 6;
    
    for (let i = startDay - 1; i >= 0; i--) {
      days.push({ day: new Date(year, month, -i), currentMonth: false });
    }
    
    for (let i = 1; i <= lastDay.getDate(); i++) {
      days.push({ day: new Date(year, month, i), currentMonth: true });
    }
    
    const remaining = 42 - days.length;
    for (let i = 1; i <= remaining; i++) {
      days.push({ day: new Date(year, month + 1, i), currentMonth: false });
    }
    
    return days;
  };

  const days = getDaysInMonth(currentDate);

  const monthNames = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
  const dayNames = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

  const getPresenceForDay = (day) => {
    // Dans une version complète, on filtrerait les demandes VALIDEE pour ce jour
    const dayOfWeek = day.getDay();
    const dateNum = day.getDate();
    
    // Fallback visuel pour démonstration (sera remplacé par les données réelles de la DB)
    return employees.map((emp, index) => ({
      employeeId: emp.id,
      mode: dayOfWeek === 0 || dayOfWeek === 6 ? 'weekend' : (index % 2 === 0 ? 'presentiel' : 'teletravail')
    }));
  };

  const getModeStyle = (mode) => {
    const styles = {
      'presentiel': { bg: 'rgba(76, 175, 80, 0.3)', border: '#4caf50', icon: '🏢' },
      'teletravail': { bg: 'rgba(139, 92, 246, 0.3)', border: '#8b5cf6', icon: '🏠' },
      'conge': { bg: 'rgba(245, 124, 0, 0.3)', border: '#f57c00', icon: '🏖️' },
      'weekend': { bg: 'rgba(158, 158, 158, 0.2)', border: '#9e9e9e', icon: '•' },
    };
    return styles[mode] || styles['presentiel'];
  };

  const prevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
  const nextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));

  return (
    <div className="calendar-page">
      <div className="page-header">
        <h1>Calendrier equipe</h1>
        <p className="subtitle">Visualisez le calendrier de presence de votre equipe</p>
      </div>

      <div className="calendar-container">
        <div className="calendar-header">
          <button className="nav-btn" onClick={prevMonth}>←</button>
          <h2>{monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}</h2>
          <button className="nav-btn" onClick={nextMonth}>→</button>
        </div>

        <div className="employees-list">
          <div className="employee-header">Employes</div>
          {employees.map(emp => (
            <div key={emp.id} className="employee-row">
              <div className="employee-dot" style={{ background: emp.color }}></div>
              <span>{emp.nom}</span>
            </div>
          ))}
        </div>

        <div className="calendar-grid">
          <div className="day-headers">
            {dayNames.map(day => (
              <div key={day} className="day-header">{day}</div>
            ))}
          </div>

          <div className="days-grid">
            {days.map((item, index) => {
              const presence = getPresenceForDay(item.day);
              const isWeekend = item.day.getDay() === 0 || item.day.getDay() === 6;
              
              return (
                <div key={index} className={`day-cell ${!item.currentMonth ? 'other-month' : ''} ${isWeekend ? 'weekend' : ''}`}>
                  <div className="day-number">{item.day.getDate()}</div>
                  <div className="presence-indicators">
                    {presence.map((p, i) => {
                      const style = getModeStyle(p.mode);
                      return (
                        <div key={i} className="presence-dot" style={{ background: style.border }} title={p.mode}></div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="calendar-legend">
          <div className="legend-item"><span className="legend-color" style={{ background: '#4caf50' }}></span> Presentiel</div>
          <div className="legend-item"><span className="legend-color" style={{ background: '#8b5cf6' }}></span> Telettravail</div>
          <div className="legend-item"><span className="legend-color" style={{ background: '#f57c00' }}></span> Conge</div>
          <div className="legend-item"><span className="legend-color" style={{ background: '#9e9e9e' }}></span> Weekend</div>
        </div>
      </div>

      <style>{`
        .calendar-page { max-width: 1200px; margin: 0 auto; }
        .page-header { margin-bottom: 2rem; }
        .page-header h1 { font-size: 2rem; margin-bottom: 0.5rem; background: linear-gradient(135deg, var(--accent-primary), var(--accent-secondary)); -webkit-background-clip: text; background-clip: text; color: transparent; }
        .subtitle { color: var(--text-secondary); }

        .calendar-container { background: var(--glass-bg); border: 1px solid var(--glass-border); border-radius: 20px; padding: 1.5rem; }
        
        .calendar-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; }
        .calendar-header h2 { font-size: 1.5rem; margin: 0; }
        .nav-btn { width: 40px; height: 40px; border-radius: 10px; border: 1px solid var(--glass-border); background: var(--glass-bg); color: var(--text-primary); cursor: pointer; font-size: 1.25rem; }
        .nav-btn:hover { background: var(--accent-primary); color: white; }

        .employees-list { margin-bottom: 1rem; padding-bottom: 1rem; border-bottom: 1px solid var(--glass-border); }
        .employee-header { font-weight: 600; color: var(--text-secondary); margin-bottom: 0.5rem; font-size: 0.85rem; }
        .employee-row { display: flex; align-items: center; gap: 0.5rem; padding: 0.4rem 0; font-size: 0.9rem; }
        .employee-dot { width: 10px; height: 10px; border-radius: 50%; }

        .calendar-grid { display: flex; flex-direction: column; }
        .day-headers { display: grid; grid-template-columns: repeat(7, 1fr); gap: 0.5rem; margin-bottom: 0.5rem; }
        .day-header { text-align: center; font-weight: 600; color: var(--text-secondary); font-size: 0.85rem; padding: 0.5rem; }

        .days-grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 0.5rem; }
        .day-cell { background: var(--bg-secondary); border-radius: 10px; padding: 0.5rem; min-height: 60px; }
        .day-cell.other-month { opacity: 0.4; }
        .day-cell.weekend { background: rgba(158, 158, 158, 0.1); }
        
        .day-number { font-weight: 600; font-size: 0.9rem; margin-bottom: 0.25rem; }
        
        .presence-indicators { display: flex; flex-wrap: wrap; gap: 3px; }
        .presence-dot { width: 8px; height: 8px; border-radius: 50%; }

        .calendar-legend { display: flex; justify-content: center; gap: 2rem; margin-top: 1.5rem; padding-top: 1rem; border-top: 1px solid var(--glass-border); }
        .legend-item { display: flex; align-items: center; gap: 0.5rem; font-size: 0.85rem; }
        .legend-color { width: 12px; height: 12px; border-radius: 50%; }

        @media (max-width: 768px) {
          .calendar-container { overflow-x: auto; }
          .days-grid { min-width: 500px; }
        }
      `}</style>
    </div>
  );
};
