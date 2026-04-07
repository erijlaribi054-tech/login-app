import React, { useState, useEffect, useMemo } from 'react';
import planningService from '../../services/planningService';
import authService from '../../services/authService';

const DAYS_OF_WEEK = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

export const MonPlanning = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [planningData, setPlanningData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth() + 1;

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const user = authService.getCurrentUser();
        const data = await planningService.getMonthlyPlanning(year, month);
        // Filtrer uniquement pour l'utilisateur actuel
        setPlanningData(data.filter(item => item.userId === user.id));
      } catch (err) {
        setError('Erreur lors du chargement de votre planning.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [year, month]);

  const calendarDays = useMemo(() => {
    const firstDayOfMonth = new Date(year, month - 1, 1);
    const lastDayOfMonth = new Date(year, month, 0);
    
    // Ajustement pour que Lundi soit le 1er jour (0=Lun, 6=Dim)
    let startDay = firstDayOfMonth.getDay() - 1;
    if (startDay < 0) startDay = 6;

    const days = [];
    // Jours du mois précédent
    for (let i = startDay; i > 0; i--) {
      days.push({ date: new Date(year, month - 1, 1 - i), currentMonth: false });
    }
    // Jours du mois actuel
    for (let i = 1; i <= lastDayOfMonth.getDate(); i++) {
      days.push({ date: new Date(year, month - 1, i), currentMonth: true });
    }
    // Compléter la grille (42 cases)
    const remaining = 42 - days.length;
    for (let i = 1; i <= remaining; i++) {
      days.push({ date: new Date(year, month, i), currentMonth: false });
    }
    return days;
  }, [year, month]);

  const getDayStatus = (date) => {
    if (date.getMonth() + 1 !== month) return null;
    const day = date.getDate();
    return planningData.find(item => item.jour === day)?.typeJour;
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case 'CONGE': return { background: 'var(--color-danger-muted)', color: 'var(--color-danger)', label: 'Congé' };
      case 'TELETRAVAIL': return { background: 'var(--color-info-muted)', color: 'var(--color-info)', label: 'Télétravail' };
      case 'PRESENTIEL': return { background: 'var(--color-success-muted)', color: 'var(--color-success)', label: 'Bureau' };
      default: return null;
    }
  };

  const changeMonth = (offset) => {
    const newDate = new Date(currentDate.setMonth(currentDate.getMonth() + offset));
    setCurrentDate(new Date(newDate));
  };

  if (loading && planningData.length === 0) return <div className="page-container"><div className="empty-state"><div className="spinner" /></div></div>;

  return (
    <div className="page-container" style={{ maxWidth: '900px' }}>
      <header className="page-header">
        <h1>Mon Planning Personnel 📅</h1>
        <p className="subtitle">Visualisez vos jours de présence et d'absence pour ce mois.</p>
      </header>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="card planning-card">
        <div className="planning-header-bar">
          <h2 className="card-title">
            {currentDate.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}
          </h2>
          <div className="flex gap-2">
            <button className="btn btn-ghost btn-sm" onClick={() => changeMonth(-1)}>◀</button>
            <button className="btn btn-ghost btn-sm" onClick={() => setCurrentDate(new Date())}>Aujourd'hui</button>
            <button className="btn btn-ghost btn-sm" onClick={() => changeMonth(1)}>▶</button>
          </div>
        </div>

        <div className="calendar-grid">
          {DAYS_OF_WEEK.map(d => <div key={d} className="calendar-weekday">{d}</div>)}
          {calendarDays.map((day, i) => {
            const status = getDayStatus(day.date);
            const style = getStatusStyle(status);
            const isToday = day.date.toDateString() === new Date().toDateString();
            
            return (
              <div key={i} className={`calendar-day-box ${!day.currentMonth ? 'off-month' : ''} ${isToday ? 'today' : ''}`}>
                <span className="day-number">{day.date.getDate()}</span>
                {style && (
                  <div className="day-status-pill" style={{ background: style.background, color: style.color }}>
                    {style.label}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex gap-4 mt-6">
        <div className="flex items-center gap-2 text-sm">
          <div className="badge badge-success" style={{ width: '12px', height: '12px', padding: 0 }}></div> 
          <span className="text-secondary">Bureau</span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <div className="badge badge-info" style={{ width: '12px', height: '12px', padding: 0 }}></div> 
          <span className="text-secondary">Télétravail</span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <div className="badge badge-danger" style={{ width: '12px', height: '12px', padding: 0 }}></div> 
          <span className="text-secondary">Congé</span>
        </div>
      </div>
    </div>
  );
};

export default MonPlanning;
