import React, { useEffect, useMemo, useState } from 'react';
import { demandeService } from '../../services/demandeService';
import authService from '../../services/authService';

const mapStatusLabel = (statut) => {
  switch (statut) {
    case 'En_ATTENTE':
      return 'En attente';
    case 'VALIDEE':
      return 'Validee';
    case 'REFUSEE':
      return 'Refusee';
    case 'ANNULEE':
      return 'Annulee';
    default:
      return statut || 'Inconnu';
  }
};

const getStatusClass = (statut) => {
  switch (statut) {
    case 'VALIDEE':
      return 'status-valide';
    case 'En_ATTENTE':
      return 'status-attente';
    case 'REFUSEE':
      return 'status-refuse';
    case 'ANNULEE':
      return 'status-annulee';
    default:
      return '';
  }
};

const computeDays = (start, end) => {
  if (!start || !end) return 0;
  const startDate = new Date(start);
  const endDate = new Date(end);
  const diffMs = endDate.getTime() - startDate.getTime();
  return Math.max(1, Math.floor(diffMs / (1000 * 60 * 60 * 24)) + 1);
};

const mapTypeLabel = (demande) => {
  if (demande.typeDemande === 'TELETRAVAIL') return 'Teletravail';
  if (demande.typeConge?.libelle) return demande.typeConge.libelle;
  return 'Conge';
};

export const MesDemandes = () => {
  const [tabValue, setTabValue] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [demandes, setDemandes] = useState([]);

  useEffect(() => {
    const loadDemandes = async () => {
      setLoading(true);
      setError('');
      try {
        const user = authService.getCurrentUser();
        if (!user?.id) {
          throw new Error('Utilisateur non connecte');
        }

        const response = await demandeService.getByUser(user.id);
        const data = Array.isArray(response?.data) ? response.data : [];
        const mapped = data
          .map((d) => ({
            id: d.id,
            type: mapTypeLabel(d),
            dateDebut: d.dateDebut || '-',
            dateFin: d.dateFin || '-',
            statutRaw: d.statut,
            statut: mapStatusLabel(d.statut),
            jours: computeDays(d.dateDebut, d.dateFin),
            motif: d.motif || d.commentaire || '',
            dateDemande: d.dateCreation || '-',
            validateur: d.validateur || 'En attente',
          }))
          .sort((a, b) => (a.dateDemande < b.dateDemande ? 1 : -1));

        setDemandes(mapped);
      } catch (err) {
        const message =
          err?.response?.data?.error ||
          err?.message ||
          'Erreur lors du chargement des demandes';
        setError(message);
      } finally {
        setLoading(false);
      }
    };

    loadDemandes();
  }, []);

  const filteredDemandes = useMemo(() => {
    return demandes.filter((demande) => {
      const matchesSearch =
        demande.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
        demande.motif.toLowerCase().includes(searchTerm.toLowerCase());

      if (tabValue === 0) return matchesSearch;
      if (tabValue === 1) return matchesSearch && demande.statutRaw === 'En_ATTENTE';
      if (tabValue === 2) return matchesSearch && demande.statutRaw === 'VALIDEE';
      if (tabValue === 3) return matchesSearch && demande.statutRaw === 'REFUSEE';
      return matchesSearch;
    });
  }, [demandes, searchTerm, tabValue]);

  const stats = useMemo(
    () => ({
      total: demandes.length,
      enAttente: demandes.filter((d) => d.statutRaw === 'En_ATTENTE').length,
      validees: demandes.filter((d) => d.statutRaw === 'VALIDEE').length,
      refusees: demandes.filter((d) => d.statutRaw === 'REFUSEE').length,
    }),
    [demandes]
  );

  return (
    <div className="table-page">
      <div className="page-header">
        <h1>Mes demandes</h1>
        <p className="subtitle">Consultez et suivez toutes vos demandes</p>
      </div>

      {loading && <div className="empty-state">Chargement des demandes...</div>}
      {error && <div className="empty-state" style={{ color: '#dc2626' }}>{error}</div>}

      {!loading && !error && (
        <>
          <div className="stats-row">
            <div className="stat-card" style={{ '--stat-color': '#f05b7f' }}>
              <div className="stat-value">{stats.total}</div>
              <div className="stat-label">Total</div>
            </div>
            <div className="stat-card" style={{ '--stat-color': '#1f2a44' }}>
              <div className="stat-value">{stats.enAttente}</div>
              <div className="stat-label">En attente</div>
            </div>
            <div className="stat-card" style={{ '--stat-color': '#10b981' }}>
              <div className="stat-value">{stats.validees}</div>
              <div className="stat-label">Validees</div>
            </div>
            <div className="stat-card" style={{ '--stat-color': '#ef4444' }}>
              <div className="stat-value">{stats.refusees}</div>
              <div className="stat-label">Refusees</div>
            </div>
          </div>

          <div className="card filter-card">
            <div className="tabs">
              {['Toutes', 'En attente', 'Validees', 'Refusees'].map((tab, index) => (
                <button
                  key={tab}
                  className={`tab ${tabValue === index ? 'active' : ''}`}
                  onClick={() => setTabValue(index)}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="search-box">
              <input
                type="text"
                placeholder="Rechercher..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
              />
            </div>
          </div>

          <div className="card table-card">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Periode</th>
                  <th>Jours</th>
                  <th>Date demande</th>
                  <th>Statut</th>
                  <th>Validateur</th>
                </tr>
              </thead>
              <tbody>
                {filteredDemandes.map((demande) => (
                  <tr key={demande.id}>
                    <td><span className="type-name">{demande.type}</span></td>
                    <td>
                      <div className="date-cell">
                        <span>{demande.dateDebut}</span>
                        <span className="date-separator">{'->'}</span>
                        <span>{demande.dateFin}</span>
                      </div>
                    </td>
                    <td><span className="jours-badge">{demande.jours}j</span></td>
                    <td>{demande.dateDemande}</td>
                    <td>
                      <span className={`statut-badge ${getStatusClass(demande.statutRaw)}`}>
                        {demande.statut}
                      </span>
                    </td>
                    <td>{demande.validateur}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filteredDemandes.length === 0 && (
              <div className="empty-state">
                <p>Aucune demande trouvee</p>
              </div>
            )}
          </div>
        </>
      )}

      <style>{`
        .table-page { max-width: 1200px; margin: 0 auto; }
        .page-header { margin-bottom: 2rem; }
        .page-header h1 { font-size: 2rem; margin-bottom: 0.5rem; background: linear-gradient(135deg, #f05b7f, #f28c4b); -webkit-background-clip: text; background-clip: text; color: transparent; }
        .subtitle { color: #6b7280; }
        .stats-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1rem; margin-bottom: 1.5rem; }
        .stat-card { padding: 1.5rem; text-align: center; border-radius: 16px; background: white; border: 1px solid #e5e7eb; }
        .stat-value { font-size: 2rem; font-weight: 700; color: var(--stat-color); }
        .stat-label { font-size: 0.9rem; color: #6b7280; }
        .filter-card { display: flex; justify-content: space-between; align-items: center; padding: 1rem 1.5rem; margin-bottom: 1.5rem; }
        .tabs { display: flex; gap: 0.5rem; }
        .tab { padding: 0.5rem 1rem; border: none; background: transparent; color: #6b7280; border-radius: 8px; cursor: pointer; font-weight: 500; transition: all 0.2s ease; }
        .tab:hover { background: #f3f4f6; }
        .tab.active { background: linear-gradient(135deg, #f05b7f, #f28c4b); color: white; }
        .search-box { display: flex; align-items: center; padding: 0.5rem 1rem; background: white; border: 1px solid #e5e7eb; border-radius: 10px; }
        .search-input { border: none; background: transparent; color: #111827; outline: none; width: 200px; }
        .table-card { overflow-x: auto; }
        .data-table { width: 100%; border-collapse: collapse; }
        .data-table th { text-align: left; padding: 1rem; font-weight: 600; color: #6b7280; border-bottom: 1px solid #e5e7eb; }
        .data-table td { padding: 1rem; border-bottom: 1px solid #e5e7eb; }
        .data-table tr:hover { background: #f9fafb; }
        .type-name { font-weight: 500; }
        .date-cell { display: flex; align-items: center; gap: 0.5rem; font-size: 0.9rem; }
        .date-separator { color: #9ca3af; }
        .jours-badge { padding: 0.25rem 0.75rem; background: #f3f4f6; border: 1px solid #e5e7eb; border-radius: 20px; font-size: 0.85rem; font-weight: 500; }
        .statut-badge { padding: 0.35rem 0.75rem; border-radius: 20px; font-size: 0.85rem; font-weight: 500; }
        .status-valide { background: rgba(16, 185, 129, 0.15); color: #059669; }
        .status-attente { background: rgba(245, 158, 11, 0.15); color: #d97706; }
        .status-refuse { background: rgba(239, 68, 68, 0.15); color: #dc2626; }
        .status-annulee { background: rgba(107, 114, 128, 0.15); color: #374151; }
        .empty-state { text-align: center; padding: 2rem; color: #6b7280; }
        @media (max-width: 768px) {
          .stats-row { grid-template-columns: repeat(2, 1fr); }
          .filter-card { flex-direction: column; gap: 1rem; }
          .tabs { flex-wrap: wrap; }
          .search-box { width: 100%; }
          .search-input { width: 100%; }
        }
      `}</style>
    </div>
  );
};
