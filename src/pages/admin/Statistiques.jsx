import React from 'react';

export const Statistiques = () => {
  const stats = [
    { titre: 'Employés actifs', valeur: '124', label: 'Collaborateurs', trend: '+4%', up: true },
    { titre: 'Taux Présentiel', valeur: '68%', label: 'Semaine en cours', trend: '+2%', up: true },
    { titre: 'Demandes validées', valeur: '892', label: 'Depuis le début', trend: '+12%', up: true },
    { titre: 'Alertes quotas', valeur: '3', label: 'Dépassements détectés', trend: '-1', up: false },
  ];

  const repartition = [
    { name: '🏢 Présentiel', value: 65, color: 'var(--color-success)' },
    { name: '🏠 Télétravail', value: 25, color: 'var(--color-info)' },
    { name: '🏝️ Congés', value: 10, color: 'var(--color-danger)' },
  ];

  const equipeStats = [
    { equipe: 'Technique', score: 92 },
    { equipe: 'RH', score: 85 },
    { equipe: 'Marketing', score: 78 },
    { equipe: 'Finance', score: 64 },
  ];

  return (
    <div className="page-container">
      <header className="page-header">
        <h1>Analyses & Statistiques 📊</h1>
        <p className="subtitle">Vue d'ensemble de l'activité, de la présence et de l'utilisation des bureaux.</p>
      </header>

      <div className="dashboard-grid mb-6">
        {stats.map((s, i) => (
          <div className="card" key={i} style={{ padding: '1.5rem' }}>
            <div className="text-secondary mb-1" style={{ fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              {s.titre}
            </div>
            <div className="flex items-center justify-between">
              <div style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-primary)' }}>{s.valeur}</div>
              <div style={{ fontSize: '0.75rem', padding: '0.2rem 0.5rem', borderRadius: '20px', background: s.up ? 'var(--color-success-muted)' : 'var(--color-danger-muted)', color: s.up ? 'var(--color-success)' : 'var(--color-danger)', fontWeight: 700 }}>
                {s.trend}
              </div>
            </div>
            <div className="text-tertiary mt-2" style={{ fontSize: '0.75rem' }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid gap-2" style={{ gridTemplateColumns: '2fr 1fr' }}>
        <div className="card">
          <div className="card-header pb-4 mb-4" style={{ borderBottom: '1px solid var(--border-light)' }}>
            <h3 className="card-title">Présence par Équipe</h3>
          </div>
          <div className="flex flex-col gap-4">
            {equipeStats.map((eq, i) => (
              <div key={i}>
                <div className="flex justify-between mb-1" style={{ fontSize: '0.85rem' }}>
                  <span className="font-600">{eq.equipe}</span>
                  <span className="text-secondary">{eq.score}%</span>
                </div>
                <div style={{ height: '8px', background: 'var(--bg-muted)', borderRadius: '4px', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${eq.score}%`, background: 'var(--color-primary)', borderRadius: '4px' }}></div>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-8 pt-4" style={{ borderTop: '1px solid var(--border-light)', fontSize: '0.8rem', color: 'var(--text-tertiary)' }}>
            ℹ️ Données basées sur les demandes validées pour le mois de {new Date().toLocaleDateString('fr-FR', { month: 'long' })}.
          </div>
        </div>

        <div className="card">
          <div className="card-header pb-4 mb-4" style={{ borderBottom: '1px solid var(--border-light)' }}>
            <h3 className="card-title">Répartition Globale</h3>
          </div>
          <div className="flex flex-col gap-6">
            {repartition.map((r, i) => (
              <div key={i} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div style={{ width: '12px', height: '12px', borderRadius: '3px', background: r.color }}></div>
                  <span style={{ fontSize: '0.9rem' }}>{r.name}</span>
                </div>
                <span className="font-600">{r.value}%</span>
              </div>
            ))}
          </div>
          
          <div className="mt-10 p-4" style={{ background: 'var(--bg-muted)', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', marginBottom: '0.5rem' }}>Capacité Bureau</div>
            <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>6.5 / 10</div>
            <div style={{ fontSize: '0.7rem', color: 'var(--color-success)', fontWeight: 600 }}>DISPONIBLE</div>
          </div>
        </div>
      </div>

      <style>{`
        .dashboard-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1.5rem; }
        .grid { display: grid; gap: 1.5rem; }
        @media (max-width: 900px) { .grid { grid-template-columns: 1fr !important; } }
      `}</style>
    </div>
  );
};

export default Statistiques;
