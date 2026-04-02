import React, { useState, useEffect } from 'react';
import { useAuthStore } from '../../store/authStore';
import planningService from '../../services/planningService';

const MonPlanning = () => {
  const user = useAuthStore((state) => state.utilisateur);
  const [planning, setPlanning] = useState([]);
  const [statistiques, setStatistiques] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentDate, setCurrentDate] = useState(new Date());

  const annee = currentDate.getFullYear();
  const mois = currentDate.getMonth() + 1;

  const nomMois = [
    'Janvier', 'Fevrier', 'Mars', 'Avril', 'Mai', 'Juin',
    'Juillet', 'Aout', 'Septembre', 'Octobre', 'Novembre', 'Decembre'
  ];

  const joursSemaine = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

  useEffect(() => {
    if (user && user.id) {
      chargerPlanning();
    }
  }, [user, annee, mois]);

  const chargerPlanning = async () => {
    try {
      setLoading(true);
      const [planningRes, statsRes] = await Promise.all([
        planningService.getPlanningUtilisateur(user.id, annee, mois),
        planningService.getStatistiques(user.id, annee, mois)
      ]);
      setPlanning(planningRes.data);
      setStatistiques(statsRes.data);
    } catch (error) {
      console.error('Erreur lors du chargement du planning:', error);
    } finally {
      setLoading(false);
    }
  };

  const genererPlanning = async () => {
    try {
      await planningService.generatePlanningForMonth(annee, mois);
      chargerPlanning();
      alert('Planning genere avec succes!');
    } catch (error) {
      console.error('Erreur lors de la generation du planning:', error);
      alert('Erreur lors de la generation du planning');
    }
  };

  const getTypeJourColor = (typeJour) => {
    switch (typeJour) {
      case 'TELETRAVAIL':
        return 'var(--rose-500)';
      case 'PRESENTIEL':
        return 'var(--rose-700)';
      case 'CONGE':
        return 'var(--rose-400)';
      case 'WEEKEND':
        return 'var(--gris-400)';
      default:
        return 'var(--gris-200)';
    }
  };

  const getTypeJourLabel = (typeJour) => {
    switch (typeJour) {
      case 'TELETRAVAIL':
        return 'Telétrava';
      case 'PRESENTIEL':
        return 'Présentiel';
      case 'CONGE':
        return 'Congé';
      case 'WEEKEND':
        return 'Weekend';
      default:
        return '';
    }
  };

  const getJoursMois = () => {
    const premierJour = new Date(annee, mois - 1, 1);
    const dernierJour = new Date(annee, mois, 0);
    const joursMois = [];

    let jourDebut = premierJour.getDay() - 1;
    if (jourDebut < 0) jourDebut = 6;

    for (let i = jourDebut - 1; i >= 0; i--) {
      const date = new Date(annee, mois - 1, -i);
      joursMois.push({ date, autreMois: true });
    }

    for (let i = 1; i <= dernierJour.getDate(); i++) {
      const date = new Date(annee, mois - 1, i);
      joursMois.push({ date, autreMois: false });
    }

    const reste = 42 - joursMois.length;
    for (let i = 1; i <= reste; i++) {
      const date = new Date(annee, mois, i);
      joursMois.push({ date, autreMois: true });
    }

    return joursMois;
  };

  const getPlanningJour = (date) => {
    const dateStr = date.toISOString().split('T')[0];
    return planning.find(p => p.dateJour === dateStr);
  };

  const prevMonth = () => {
    setCurrentDate(new Date(annee, mois - 2, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(annee, mois, 1));
  };

  const isToday = (date) => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center" style={{ height: '400px' }}>
        <div className="animation-rotating" style={{
          width: '40px',
          height: '40px',
          border: '3px solid var(--rose-200)',
          borderTopColor: 'var(--rose-500)',
          borderRadius: '50%'
        }}></div>
      </div>
    );
  }

  return (
    <div className="planning-page" style={{ padding: '2rem' }}>
      {/* Header */}
      <div className="planning-header" style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: '2rem'
      }}>
        <div className="anime-apparition-bas">
          <h1 style={{
            fontFamily: 'var(--font-display)',
            fontSize: '2rem',
            fontWeight: 700,
            color: 'var(--noir-900)',
            marginBottom: '0.5rem'
          }}>
            Mon Planning
          </h1>
          <p style={{ color: 'var(--gris-500)', fontSize: '0.9375rem' }}>
            {nomMois[mois - 1]} {annee}
            {user?.equipe && <span style={{ marginLeft: '1rem' }}>• Equipe: {user.equipe}</span>}
          </p>
        </div>
        <button
          onClick={genererPlanning}
          className="btn btn-primary btn-sm"
          style={{ boxShadow: 'var(--ombre-rose-sm)' }}
        >
          <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Générer
        </button>
      </div>

      {/* Statistics Cards */}
      {statistiques && (
        <div className="grille grille-4 mb-4 anime-apparition-bas delai-1" style={{ marginBottom: '2rem' }}>
          <div className="stat-card" style={{ position: 'relative', overflow: 'hidden' }}>
            <div style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: '4px',
              background: 'var(--rose-500)'
            }}></div>
            <div className="stat-icon" style={{
              background: 'var(--rose-100)',
              color: 'var(--rose-500)'
            }}>
              <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </div>
            <div>
              <div className="stat-value" style={{ color: 'var(--rose-600)' }}>
                {statistiques.joursTeletravail}
              </div>
              <div className="stat-label">Télétravail</div>
            </div>
          </div>

          <div className="stat-card" style={{ position: 'relative', overflow: 'hidden' }}>
            <div style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: '4px',
              background: 'var(--rose-700)'
            }}></div>
            <div className="stat-icon" style={{
              background: 'var(--rose-200)',
              color: 'var(--rose-700)'
            }}>
              <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
            <div>
              <div className="stat-value" style={{ color: 'var(--rose-800)' }}>
                {statistiques.joursPresentiel}
              </div>
              <div className="stat-label">Présentiel</div>
            </div>
          </div>

          <div className="stat-card" style={{ position: 'relative', overflow: 'hidden' }}>
            <div style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: '4px',
              background: 'var(--rose-400)'
            }}></div>
            <div className="stat-icon" style={{
              background: 'var(--rose-50)',
              color: 'var(--rose-400)'
            }}>
              <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
              </svg>
            </div>
            <div>
              <div className="stat-value" style={{ color: 'var(--rose-500)' }}>
                {statistiques.joursConge}
              </div>
              <div className="stat-label">Congés</div>
            </div>
          </div>

          <div className="stat-card" style={{ position: 'relative', overflow: 'hidden' }}>
            <div style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: '4px',
              background: 'var(--gris-500)'
            }}></div>
            <div className="stat-icon" style={{
              background: 'var(--gris-100)',
              color: 'var(--gris-500)'
            }}>
              <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            </div>
            <div>
              <div className="stat-value" style={{ color: 'var(--gris-600)' }}>
                {statistiques.joursWeekend}
              </div>
              <div className="stat-label">Weekends</div>
            </div>
          </div>
        </div>
      )}

      {/* Legend */}
      <div className="legend" style={{
        display: 'flex',
        gap: '1.5rem',
        marginBottom: '1.5rem',
        flexWrap: 'wrap'
      }}>
        <div className="legend-item" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{
            width: '12px',
            height: '12px',
            borderRadius: '3px',
            background: 'var(--rose-500)'
          }}></span>
          <span style={{ fontSize: '0.8125rem', color: 'var(--gris-600)' }}>Télétravail</span>
        </div>
        <div className="legend-item" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{
            width: '12px',
            height: '12px',
            borderRadius: '3px',
            background: 'var(--rose-700)'
          }}></span>
          <span style={{ fontSize: '0.8125rem', color: 'var(--gris-600)' }}>Présentiel</span>
        </div>
        <div className="legend-item" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{
            width: '12px',
            height: '12px',
            borderRadius: '3px',
            background: 'var(--rose-400)'
          }}></span>
          <span style={{ fontSize: '0.8125rem', color: 'var(--gris-600)' }}>Congé</span>
        </div>
        <div className="legend-item" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{
            width: '12px',
            height: '12px',
            borderRadius: '3px',
            background: 'var(--gris-400)'
          }}></span>
          <span style={{ fontSize: '0.8125rem', color: 'var(--gris-600)' }}>Weekend</span>
        </div>
      </div>

      {/* Calendar Card */}
      <div className="card anime-apparition-bas delai-2" style={{
        overflow: 'hidden',
        borderRadius: 'var(--radius-xl)'
      }}>
        {/* Month Navigation */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '1.25rem 1.5rem',
          borderBottom: '1px solid var(--gris-100)',
          background: 'var(--gris-50)'
        }}>
          <button
            onClick={prevMonth}
            className="btn btn-ghost btn-sm"
            style={{ padding: '0.5rem', borderRadius: 'var(--radius-md)' }}
          >
            <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h2 style={{
            fontFamily: 'var(--font-display)',
            fontSize: '1.25rem',
            fontWeight: 600,
            color: 'var(--noir-900)',
            margin: 0
          }}>
            {nomMois[mois - 1]} {annee}
          </h2>
          <button
            onClick={nextMonth}
            className="btn btn-ghost btn-sm"
            style={{ padding: '0.5rem', borderRadius: 'var(--radius-md)' }}
          >
            <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>

        {/* Calendar Grid */}
        <div style={{ padding: '1rem' }}>
          {/* Week Days Header */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(7, 1fr)',
            gap: '0.5rem',
            marginBottom: '0.5rem'
          }}>
            {joursSemaine.map((jour) => (
              <div key={jour} style={{
                textAlign: 'center',
                padding: '0.75rem 0.5rem',
                fontSize: '0.75rem',
                fontWeight: 600,
                color: 'var(--gris-500)',
                textTransform: 'uppercase',
                letterSpacing: '0.05em'
              }}>
                {jour}
              </div>
            ))}
          </div>

          {/* Days Grid */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(7, 1fr)',
            gap: '0.5rem'
          }}>
            {getJoursMois().map((jour, index) => {
              const planningJour = getPlanningJour(jour.date);
              const typeJour = planningJour?.typeJour || (jour.autreMois ? 'AUTRE_MOIS' : 'PRESENTIEL');
              const color = getTypeJourColor(typeJour);
              const isAutreMois = jour.autreMois;
              const isTodayDate = isToday(jour.date);
              const isWeekend = typeJour === 'WEEKEND';

              return (
                <div
                  key={index}
                  style={{
                    minHeight: '70px',
                    padding: '0.5rem',
                    borderRadius: 'var(--radius-md)',
                    background: isTodayDate ? 'var(--rose-50)' : 'var(--blanc)',
                    border: isTodayDate ? '2px solid var(--rose-400)' : '1px solid var(--gris-100)',
                    transition: 'all var(--transition-normale)',
                    cursor: 'pointer'
                  }}
                  className="calendar-day"
                  onMouseOver={(e) => {
                    if (!isTodayDate) {
                      e.currentTarget.style.borderColor = 'var(--rose-300)';
                      e.currentTarget.style.transform = 'translateY(-2px)';
                      e.currentTarget.style.boxShadow = 'var(--ombre-sm)';
                    }
                  }}
                  onMouseOut={(e) => {
                    if (!isTodayDate) {
                      e.currentTarget.style.borderColor = 'var(--gris-100)';
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = 'none';
                    }
                  }}
                >
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    marginBottom: '0.25rem'
                  }}>
                    <span style={{
                      fontSize: '0.875rem',
                      fontWeight: 600,
                      color: isAutreMois ? 'var(--gris-300)' : (isTodayDate ? 'var(--rose-600)' : 'var(--noir-900)')
                    }}>
                      {jour.date.getDate()}
                    </span>
                    {isTodayDate && (
                      <span style={{
                        fontSize: '0.625rem',
                        fontWeight: 700,
                        color: 'var(--rose-500)',
                        textTransform: 'uppercase'
                      }}>
                        Aujourd'hui
                      </span>
                    )}
                  </div>
                  {typeJour !== 'AUTRE_MOIS' && (
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginTop: '0.25rem'
                    }}>
                      <span style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        padding: '0.25rem 0.5rem',
                        borderRadius: 'var(--radius-sm)',
                        fontSize: '0.6875rem',
                        fontWeight: 600,
                        color: 'var(--blanc)',
                        backgroundColor: color,
                        textTransform: 'uppercase',
                        letterSpacing: '0.03em'
                      }}>
                        {getTypeJourLabel(typeJour)}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Styles for animations */}
      <style>{`
        @keyframes rotating {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animation-rotating {
          animation: rotating 1s linear infinite;
        }
        .planning-page {
          max-width: 1200px;
          margin: 0 auto;
        }
        .calendar-day:hover {
          z-index: 1;
        }
      `}</style>
    </div>
  );
};

export default MonPlanning;

