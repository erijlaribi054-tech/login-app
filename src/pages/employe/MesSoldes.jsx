import React, { useState } from 'react';

export const MesSoldes = () => {
  const [soldes] = useState({
    conges: {
      actuel: 18,
      total: 25,
      pris: 7,
      prevus: 3,
      historique: [
        { annee: 2024, attribue: 25, pris: 7, restant: 18 },
        { annee: 2023, attribue: 25, pris: 23, restant: 2 },
        { annee: 2022, attribue: 25, pris: 25, restant: 0 },
      ]
    },
    rtt: {
      actuel: 5,
      total: 8,
      pris: 3,
      prevus: 1,
      historique: [
        { annee: 2024, attribue: 8, pris: 3, restant: 5 },
        { annee: 2023, attribue: 8, pris: 7, restant: 1 },
        { annee: 2022, attribue: 8, pris: 8, restant: 0 },
      ]
    },
    teletravail: {
      actuel: 8,
      total: 20,
      effectue: 12,
      prevus: 2,
      historique: [
        { annee: 2024, maximum: 20, effectue: 12, restant: 8 },
        { annee: 2023, maximum: 20, effectue: 18, restant: 2 },
        { annee: 2022, maximum: 15, effectue: 15, restant: 0 },
      ]
    }
  });

  const [prochainesExpirations] = useState([
    { type: 'RTT', jours: 2, dateExpiration: '31/12/2024' },
    { type: 'Congés', jours: 5, dateExpiration: '31/05/2025' },
  ]);

  return (
    <div className="soldes-page">
      <div className="page-header">
        <h1>Mes soldes</h1>
        <p className="subtitle">Consultez vos soldes de congés, RTT et télétravail</p>
      </div>

      {prochainesExpirations.length > 0 && (
        <div className="alert alert-warning">
          <div className="alert-title">Jours bientôt expirés</div>
          {prochainesExpirations.map((item, index) => (
            <p key={index}>{item.jours} jours de {item.type} expireront le {item.dateExpiration}</p>
          ))}
        </div>
      )}

      <h2 className="section-title">Soldes actuels</h2>
      
      <div className="soldes-grid">
        <div className="card solde-card">
          <div className="solde-header">
            <div className="solde-icon" style={{ background: 'rgba(236, 72, 153, 0.2)' }}></div>
            <div className="solde-info">
              <div className="solde-value" style={{ color: '#f05b7f' }}>{soldes.conges.actuel}</div>
              <div className="solde-label">Jours de congés</div>
            </div>
          </div>
          
          <div className="progress-section">
            <div className="progress-item">
              <div className="progress-header">
                <span>Utilisé</span>
                <span>{soldes.conges.pris} jours</span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${(soldes.conges.pris / soldes.conges.total) * 100}%`, background: '#f05b7f' }}></div>
              </div>
            </div>
            <div className="progress-item">
              <div className="progress-header">
                <span>Prévu</span>
                <span>{soldes.conges.prevus} jours</span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${(soldes.conges.prevus / soldes.conges.total) * 100}%`, background: '#1f2a44' }}></div>
              </div>
            </div>
            <div className="progress-item">
              <div className="progress-header">
                <span>Restant</span>
                <span>{soldes.conges.actuel} jours</span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${(soldes.conges.actuel / soldes.conges.total) * 100}%`, background: '#10b981' }}></div>
              </div>
            </div>
          </div>
          <div className="solde-total">Total annuel : {soldes.conges.total} jours</div>
        </div>

        <div className="card solde-card">
          <div className="solde-header">
            <div className="solde-icon" style={{ background: 'rgba(217, 70, 239, 0.2)' }}></div>
            <div className="solde-info">
              <div className="solde-value" style={{ color: '#f28c4b' }}>{soldes.rtt.actuel}</div>
              <div className="solde-label">Jours de RTT</div>
            </div>
          </div>
          
          <div className="progress-section">
            <div className="progress-item">
              <div className="progress-header">
                <span>Utilisé</span>
                <span>{soldes.rtt.pris} jours</span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${(soldes.rtt.pris / soldes.rtt.total) * 100}%`, background: '#f28c4b' }}></div>
              </div>
            </div>
            <div className="progress-item">
              <div className="progress-header">
                <span>Prévu</span>
                <span>{soldes.rtt.prevus} jours</span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${(soldes.rtt.prevus / soldes.rtt.total) * 100}%`, background: '#1f2a44' }}></div>
              </div>
            </div>
            <div className="progress-item">
              <div className="progress-header">
                <span>Restant</span>
                <span>{soldes.rtt.actuel} jours</span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${(soldes.rtt.actuel / soldes.rtt.total) * 100}%`, background: '#10b981' }}></div>
              </div>
            </div>
          </div>
          <div className="solde-total">Total annuel : {soldes.rtt.total} jours</div>
        </div>

        <div className="card solde-card">
          <div className="solde-header">
            <div className="solde-icon" style={{ background: 'rgba(244, 63, 94, 0.2)' }}></div>
            <div className="solde-info">
              <div className="solde-value" style={{ color: '#1f2a44' }}>{soldes.teletravail.actuel}</div>
              <div className="solde-label">Jours de télétravail</div>
            </div>
          </div>
          
          <div className="progress-section">
            <div className="progress-item">
              <div className="progress-header">
                <span>Effectué</span>
                <span>{soldes.teletravail.effectue} jours</span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${(soldes.teletravail.effectue / soldes.teletravail.total) * 100}%`, background: '#1f2a44' }}></div>
              </div>
            </div>
            <div className="progress-item">
              <div className="progress-header">
                <span>Prévu</span>
                <span>{soldes.teletravail.prevus} jours</span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${(soldes.teletravail.prevus / soldes.teletravail.total) * 100}%`, background: '#1f2a44' }}></div>
              </div>
            </div>
            <div className="progress-item">
              <div className="progress-header">
                <span>Restant</span>
                <span>{soldes.teletravail.actuel} jours</span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${(soldes.teletravail.actuel / soldes.teletravail.total) * 100}%`, background: '#10b981' }}></div>
              </div>
            </div>
          </div>
          <div className="solde-total">Maximum annuel : {soldes.teletravail.total} jours</div>
        </div>
      </div>

      <h2 className="section-title">Historique annuel</h2>
      
      <div className="soldes-grid">
        <div className="card">
          <h3>Congés</h3>
          <table className="history-table">
            <thead>
              <tr>
                <th>Année</th>
                <th>Attribués</th>
                <th>Pris</th>
                <th>Restants</th>
              </tr>
            </thead>
            <tbody>
              {soldes.conges.historique.map((row) => (
                <tr key={row.annee}>
                  <td>{row.annee}</td>
                  <td>{row.attribue}</td>
                  <td>{row.pris}</td>
                  <td className="bold">{row.restant}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="card">
          <h3>RTT</h3>
          <table className="history-table">
            <thead>
              <tr>
                <th>Année</th>
                <th>Attribués</th>
                <th>Pris</th>
                <th>Restants</th>
              </tr>
            </thead>
            <tbody>
              {soldes.rtt.historique.map((row) => (
                <tr key={row.annee}>
                  <td>{row.annee}</td>
                  <td>{row.attribue}</td>
                  <td>{row.pris}</td>
                  <td className="bold">{row.restant}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="card">
          <h3>Télétravail</h3>
          <table className="history-table">
            <thead>
              <tr>
                <th>Année</th>
                <th>Maximum</th>
                <th>Effectué</th>
                <th>Restants</th>
              </tr>
            </thead>
            <tbody>
              {soldes.teletravail.historique.map((row) => (
                <tr key={row.annee}>
                  <td>{row.annee}</td>
                  <td>{row.maximum}</td>
                  <td>{row.effectue}</td>
                  <td className="bold">{row.restant}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="alert alert-info">
        <p>Les soldes sont mis à jour quotidiennement. Les congés et RTT non pris avant la date d'expiration seront perdus.</p>
      </div>

      <style>{`
        .soldes-page { max-width: 1200px; margin: 0 auto; }
        .page-header { margin-bottom: 2rem; }
        .page-header h1 { font-size: 2rem; margin-bottom: 0.5rem; background: linear-gradient(135deg, #f05b7f, #f28c4b); -webkit-background-clip: text; background-clip: text; color: transparent; }
        .subtitle { color: #6b7280; }
        .section-title { font-size: 1.5rem; margin: 2rem 0 1.5rem; color: #111827; }
        
        .alert { padding: 1rem 1.5rem; border-radius: 12px; margin-bottom: 1.5rem; }
        .alert-warning { background: rgba(245, 158, 11, 0.15); border: 1px solid #1f2a44; color: #b45309; }
        .alert-info { background: rgba(236, 72, 153, 0.1); border: 1px solid #f05b7f; color: #c94460; }
        .alert-title { font-weight: 600; margin-bottom: 0.5rem; }
        .alert p { margin: 0; font-size: 0.9rem; }

        .soldes-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 1.5rem; }
        
        .solde-card { padding: 1.5rem; }
        .solde-header { display: flex; align-items: center; gap: 1rem; margin-bottom: 1.5rem; }
        .solde-icon { width: 56px; height: 56px; border-radius: 16px; }
        .solde-value { font-size: 2.5rem; font-weight: 700; }
        .solde-label { color: #6b7280; font-size: 0.9rem; }
        
        .progress-section { margin-bottom: 1rem; }
        .progress-item { margin-bottom: 1rem; }
        .progress-header { display: flex; justify-content: space-between; font-size: 0.85rem; margin-bottom: 0.5rem; }
        .progress-bar { height: 8px; background: #f3f4f6; border-radius: 4px; overflow: hidden; }
        .progress-fill { height: 100%; border-radius: 4px; transition: width 0.3s ease; }
        .solde-total { text-align: center; color: #6b7280; font-size: 0.85rem; padding-top: 1rem; border-top: 1px solid #e5e7eb; }

        .card h3 { font-size: 1.1rem; margin-bottom: 1rem; color: #111827; }
        .history-table { width: 100%; border-collapse: collapse; }
        .history-table th { text-align: left; padding: 0.75rem; color: #6b7280; font-weight: 500; font-size: 0.85rem; border-bottom: 1px solid #e5e7eb; }
        .history-table td { padding: 0.75rem; border-bottom: 1px solid #e5e7eb; font-size: 0.9rem; }
        .history-table tr:last-child td { border-bottom: none; }
        .history-table .bold { font-weight: 600; color: #f05b7f; }

        @media (max-width: 768px) {
          .soldes-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
};


