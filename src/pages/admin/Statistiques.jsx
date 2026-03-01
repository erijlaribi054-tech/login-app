import React from 'react';

export const Statistiques = () => {
  const stats = [
    { titre: 'Total Employés', valeur: '205', couleur: '#f05b7f', evolution: '+5%', up: true },
    { titre: 'Congés ce mois', valeur: '145', couleur: '#f28c4b', evolution: '-12%', up: false },
    { titre: 'Télétravailleurs', valeur: '45', couleur: '#1f2a44', evolution: '+8%', up: true },
    { titre: 'Taux validation', valeur: '82%', couleur: '#10b981', evolution: '+3%', up: true },
  ];

  const congesParMois = [
    { name: 'Jan', cong: 45, rtt: 20 },
    { name: 'Fev', cong: 52, rtt: 25 },
    { name: 'Mar', cong: 38, rtt: 18 },
    { name: 'Avr', cong: 65, rtt: 30 },
    { name: 'Mai', cong: 48, rtt: 22 },
    { name: 'Juin', cong: 70, rtt: 35 },
  ];

  const repartition = [
    { name: 'Présent', value: 120, color: '#f05b7f' },
    { name: 'Télétravail', value: 45, color: '#f28c4b' },
    { name: 'Congés', value: 25, color: '#1f2a44' },
    { name: 'RTT', value: 15, color: '#10b981' },
  ];

  const equipeStats = [
    { equipe: 'Alpha', demandes: 85 },
    { equipe: 'Beta', demandes: 72 },
    { equipe: 'Gamma', demandes: 95 },
    { equipe: 'Delta', demandes: 60 },
  ];

  const maxValue = Math.max(...congesParMois.map(d => d.cong));

  return (
    <div className="stats-page">
      <div className="page-header">
        <h1>Statistiques</h1>
        <p className="subtitle">Analysez les données de votre entreprise</p>
      </div>

      <div className="card filter-card">
        <select className="form-input" style={{ width: 'auto' }}>
          <option>Année 2026</option>
          <option>Année 2025</option>
          <option>Année 2024</option>
          <option>Année 2023</option>
          <option>Année 2022</option>
        </select>
        <select className="form-input" style={{ width: 'auto' }}>
          <option>Tous les départements</option>
          <option>Technique</option>
          <option>RH</option>
        </select>
      </div>

      <div className="stats-grid">
        {stats.map((stat, index) => (
          <div className="card stat-card" key={index}>
            <div className="stat-header">
              <div>
                <div className="stat-title">{stat.titre}</div>
                <div className="stat-value" style={{ color: stat.couleur }}>{stat.valeur}</div>
                <div className={`stat-evolution ${stat.up ? 'up' : 'down'}`}>
                  {stat.up ? '+' : ''} {stat.evolution} vs mois dernier
                </div>
              </div>
              <div className="stat-icon" style={{ background: stat.couleur }}></div>
            </div>
          </div>
        ))}
      </div>

      <div className="charts-grid">
        <div className="card chart-card">
          <h3>Evolution des demandes</h3>
          <div className="bar-chart">
            {congesParMois.map((month, index) => (
              <div key={index} className="bar-group">
                <div className="bar-container">
                  <div className="bar" style={{ height: `${(month.cong / maxValue) * 100}%`, background: '#f05b7f' }}></div>
                </div>
                <div className="bar-label">{month.name}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="card chart-card">
          <h3>Répartition présents</h3>
          <div className="pie-container">
            {repartition.map((item, index) => (
              <div key={index} className="pie-item">
                <div className="pie-color" style={{ background: item.color }}></div>
                <span className="pie-label">{item.name}</span>
                <span className="pie-value">{item.value}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card chart-card">
          <h3>Performance des équipes</h3>
          <div className="team-list">
            {equipeStats.map((eq, index) => (
              <div key={index} className="team-item">
                <span className="team-name">{eq.equipe}</span>
                <div className="team-bar">
                  <div className="team-fill" style={{ width: `${(eq.demandes / 100) * 100}%` }}></div>
                </div>
                <span className="team-value">{eq.demandes}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <style>{`
        .stats-page { max-width: 1400px; margin: 0 auto; }
        .page-header { margin-bottom: 2rem; }
        .page-header h1 { font-size: 2rem; margin-bottom: 0.5rem; background: linear-gradient(135deg, #f05b7f, #f28c4b); -webkit-background-clip: text; background-clip: text; color: transparent; }
        .subtitle { color: #6b7280; }

        .filter-card { display: flex; gap: 1rem; padding: 1rem; margin-bottom: 1.5rem; }
        .form-input { padding: 0.75rem; border-radius: 8px; border: 1px solid #e5e7eb; background: white; color: #111827; }

        .stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1.5rem; margin-bottom: 1.5rem; }
        .stat-card { padding: 1.5rem; }
        .stat-header { display: flex; justify-content: space-between; align-items: flex-start; }
        .stat-title { font-size: 0.9rem; color: #6b7280; margin-bottom: 0.5rem; }
        .stat-value { font-size: 2rem; font-weight: 700; }
        .stat-evolution { font-size: 0.85rem; margin-top: 0.5rem; }
        .stat-evolution.up { color: #10b981; }
        .stat-evolution.down { color: #ef4444; }
        .stat-icon { width: 50px; height: 50px; border-radius: 12px; }

        .charts-grid { display: grid; grid-template-columns: 2fr 1fr; gap: 1.5rem; }
        .chart-card { padding: 1.5rem; }
        .chart-card h3 { margin-bottom: 1.5rem; font-size: 1.1rem; }

        .bar-chart { display: flex; justify-content: space-around; align-items: flex-end; height: 200px; }
        .bar-group { display: flex; flex-direction: column; align-items: center; gap: 0.5rem; }
        .bar-container { width: 40px; height: 150px; background: #f3f4f6; border-radius: 8px; display: flex; align-items: flex-end; overflow: hidden; }
        .bar { width: 100%; border-radius: 8px; transition: height 0.3s ease; }
        .bar-label { font-size: 0.85rem; color: #6b7280; }

        .pie-container { display: flex; flex-direction: column; gap: 1rem; }
        .pie-item { display: flex; align-items: center; gap: 0.75rem; }
        .pie-color { width: 16px; height: 16px; border-radius: 4px; }
        .pie-label { flex: 1; font-size: 0.9rem; }
        .pie-value { font-weight: 600; }

        .team-list { display: flex; flex-direction: column; gap: 1rem; }
        .team-item { display: flex; align-items: center; gap: 1rem; }
        .team-name { width: 60px; font-size: 0.9rem; }
        .team-bar { flex: 1; height: 24px; background: #f3f4f6; border-radius: 6px; overflow: hidden; }
        .team-fill { height: 100%; background: linear-gradient(135deg, #f05b7f, #f28c4b); border-radius: 6px; }
        .team-value { width: 40px; text-align: right; font-weight: 600; }

        @media (max-width: 1024px) {
          .stats-grid { grid-template-columns: repeat(2, 1fr); }
          .charts-grid { grid-template-columns: 1fr; }
        }
        @media (max-width: 600px) {
          .stats-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
};


