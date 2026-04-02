import React, { useState, useEffect } from 'react';
import { useAuthStore } from '../../store/authStore';
import chefService from '../../services/chefService';

export const DemandesAValider = () => {
  const { utilisateur: storeUtilisateur } = useAuthStore();
  const [utilisateur, setUtilisateur] = useState(null);
  const [tabValue, setTabValue] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDemande, setSelectedDemande] = useState(null);
  const [openValidation, setOpenValidation] = useState(false);
  const [actionType, setActionType] = useState('');
  const [demandes, setDemandes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [commentaire, setCommentaire] = useState('');
  const [processing, setProcessing] = useState(false);

  // Initialize user from localStorage or Zustand store
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setUtilisateur(parsedUser);
      } catch (e) {
        console.error('Error parsing user from localStorage:', e);
      }
    } else if (storeUtilisateur) {
      setUtilisateur(storeUtilisateur);
    }
  }, [storeUtilisateur]);

  // Fetch data when user is loaded
  useEffect(() => {
    if (utilisateur && utilisateur.id) {
      fetchDemandes();
    }
  }, [utilisateur]);

  // Format date for display
  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('fr-FR');
  };

  // Map backend status to display status
  const mapStatut = (statut) => {
    if (!statut) return 'En attente';
    const statuts = {
      'EN_ATTENTE': 'En attente',
      'VALIDEE': 'Validé',
      'REFUSEE': 'Refusé',
      'ANNULEE': 'Annulé'
    };
    return statuts[statut] || statut;
  };

  // Fetch pending requests from backend - filtered by chef's team
  const fetchDemandes = async () => {
    if (!utilisateur || !utilisateur.id) return;
    
    try {
      setLoading(true);
      setError(null);
      
      const chefId = utilisateur.id;
      
      // Fetch pending requests from the chef's team
      const pendingResponse = await chefService.getPendingDemandes(chefId);
      const demandesConge = pendingResponse?.conge || [];
      const demandesTeletravail = pendingResponse?.teletravail || [];
      
      // Combine and format the requests
      const allDemandes = [
        ...demandesConge.map(d => ({
          id: d.id,
          typeId: d.id,
          type: 'CONGE',
          typeLabel: d.typeConge?.libelle || 'Congé',
          employe: d.user ? `${d.user.prenom || ''} ${d.user.nom || ''}`.trim() : 'Unknown',
          email: d.user?.email || '',
          dateDebut: d.dateDebut ? formatDate(d.dateDebut) : '',
          dateFin: d.dateFin ? formatDate(d.dateFin) : '',
          jours: d.nombreJours || 0,
          motif: d.motif || '',
          dateDemande: d.dateCreation ? formatDate(d.dateCreation) : '',
          statut: mapStatut(d.statut),
          urgent: d.urgent || false,
          justificatif: d.justificatif || null,
          originalData: d
        })),
        ...demandesTeletravail.map(d => ({
          id: d.id,
          typeId: d.id,
          type: 'TELETRAVAIL',
          typeLabel: 'Télétravail',
          employe: d.user ? `${d.user.prenom || ''} ${d.user.nom || ''}`.trim() : 'Unknown',
          email: d.user?.email || '',
          dateDebut: d.dateDebut ? formatDate(d.dateDebut) : '',
          dateFin: d.dateFin ? formatDate(d.dateFin) : '',
          jours: d.nombreJours || 0,
          motif: d.motif || '',
          dateDemande: d.dateCreation ? formatDate(d.dateCreation) : '',
          statut: mapStatut(d.statut),
          urgent: d.urgent || false,
          justificatif: null,
          originalData: d
        }))
      ];
      
      setDemandes(allDemandes);
    } catch (err) {
      console.error('Error fetching demandes:', err);
      setError('Erreur lors du chargement des demandes: ' + (err.message || 'Erreur inconnue'));
      setDemandes([]);
    } finally {
      setLoading(false);
    }
  };

  const filteredDemandes = demandes.filter((d) => {
    const matchesSearch = d.employe.toLowerCase().includes(searchTerm.toLowerCase()) || d.typeLabel.toLowerCase().includes(searchTerm.toLowerCase());
    if (tabValue === 0) return matchesSearch;
    if (tabValue === 1) return matchesSearch && d.statut === 'En attente';
    if (tabValue === 2) return matchesSearch && d.statut === 'Validé';
    if (tabValue === 3) return matchesSearch && d.statut === 'Refusé';
    return matchesSearch;
  });

  const stats = { 
    total: demandes.length, 
    enAttente: demandes.filter(d => d.statut === 'En attente').length, 
    urgent: demandes.filter(d => d.urgent && d.statut === 'En attente').length, 
    validees: demandes.filter(d => d.statut === 'Validé').length 
  };

  const getStatusClass = (statut) => {
    if (statut === 'Validé') return 'valide';
    if (statut === 'En attente') return 'attente';
    if (statut === 'Refusé') return 'refuse';
    return '';
  };

  const handleValidation = (action, demande) => {
    setActionType(action);
    setSelectedDemande(demande);
    setCommentaire('');
    setOpenValidation(true);
  };

  const submitValidation = async () => {
    if (!selectedDemande) return;

    setProcessing(true);
    try {
      const isConge = selectedDemande.type === 'CONGE';
      const service = isConge ? {
        approve: (id, comm) => chefService.approveConge(id, comm),
        reject: (id, comm) => chefService.rejectConge(id, comm),
        cancel: (id) => chefService.cancelConge(id)
      } : {
        approve: (id, comm) => chefService.approveTeletravail(id, comm),
        reject: (id, comm) => chefService.rejectTeletravail(id, comm),
        cancel: (id) => chefService.cancelTeletravail(id)
      };
      
      if (actionType === 'valider') {
        await service.approve(selectedDemande.id, commentaire || 'Validée');
      } else if (actionType === 'refuser') {
        if (!commentaire || commentaire.trim() === '') {
          setError('Veuillez fournir un motif de refus');
          setProcessing(false);
          return;
        }
        await service.reject(selectedDemande.id, commentaire);
      } else if (actionType === 'annuler') {
        await service.cancel(selectedDemande.id);
      }
      
      // Refresh the list
      await fetchDemandes();
      setOpenValidation(false);
      setSelectedDemande(null);
      setCommentaire('');
    } catch (err) {
      console.error('Error processing demande:', err);
      setError('Erreur lors du traitement de la demande: ' + (err.message || 'Erreur inconnue'));
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="table-page">
      <div className="page-header">
        <h1>Demandes à valider</h1>
        <p className="subtitle">Gérez les demandes de congés et télétravail de votre équipe</p>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="stats-row">
        <div className="stat-card" style={{ '--stat-color': '#f05b7f' }}><div className="stat-value">{stats.total}</div><div className="stat-label">Total</div></div>
        <div className="stat-card" style={{ '--stat-color': '#1f2a44' }}><div className="stat-value">{stats.enAttente}</div><div className="stat-label">En attente</div></div>
        <div className="stat-card" style={{ '--stat-color': '#ef4444' }}><div className="stat-value">{stats.urgent}</div><div className="stat-label">Urgents</div></div>
        <div className="stat-card" style={{ '--stat-color': '#10b981' }}><div className="stat-value">{stats.validees}</div><div className="stat-label">Validés</div></div>
      </div>

      {stats.urgent > 0 && <div className="alert alert-warning">Vous avez {stats.urgent} demande(s) urgente(s) à traiter rapidement</div>}

      <div className="card toolbar-card">
        <div className="tabs">
          {['Toutes', 'En attente', 'Validés', 'Refusées'].map((tab, index) => (
            <button key={tab} className={`tab ${tabValue === index ? 'active' : ''}`} onClick={() => setTabValue(index)}>{tab}</button>
          ))}
        </div>
        <div className="search-box">
          <input type="text" placeholder="Rechercher..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="search-input" />
        </div>
      </div>

      <div className="card table-card">
        {loading ? (
          <div style={{ padding: '2rem', textAlign: 'center' }}>Chargement des demandes...</div>
        ) : filteredDemandes.length === 0 ? (
          <div style={{ padding: '2rem', textAlign: 'center' }}>Aucune demande trouvée</div>
        ) : (
          <table className="data-table">
            <thead><tr><th>Employé</th><th>Type</th><th>Période</th><th>Jours</th><th>Date demande</th><th>Statut</th><th></th></tr></thead>
            <tbody>
              {filteredDemandes.map((demande) => (
                <tr key={demande.id}>
                  <td>
                    <div className="user-cell">
                      <div className="user-avatar">{demande.employe.charAt(0)}</div>
                      <div className="user-info">
                        <div className="user-name">{demande.employe} {demande.urgent && <span className="urgent-badge">URGENT</span>}</div>
                        <div className="user-email">{demande.email}</div>
                      </div>
                    </div>
                  </td>
                  <td><span className="type-badge">{demande.typeLabel}</span></td>
                  <td>{demande.dateDebut} → {demande.dateFin}</td>
                  <td><span className="jours-badge">{demande.jours}j</span></td>
                  <td>{demande.dateDemande}</td>
                  <td><span className={`statut-badge ${getStatusClass(demande.statut)}`}>{demande.statut}</span></td>
                  <td>
                    {demande.statut === 'En attente' && (
                      <div className="action-buttons">
                        <button className="action-btn success" onClick={() => handleValidation('valider', demande)}>Valider</button>
                        <button className="action-btn danger" onClick={() => handleValidation('refuser', demande)}>Refuser</button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {openValidation && (
        <div className="modal-overlay" onClick={() => !processing && setOpenValidation(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{actionType === 'valider' ? 'Valider la demande' : 'Refuser la demande'}</h3>
              <button className="close-btn" onClick={() => !processing && setOpenValidation(false)} disabled={processing}>X</button>
            </div>
            <div className="modal-body">
              <p>Êtes-vous sûr de vouloir {actionType === 'valider' ? 'valider' : 'refuser'} la demande de {selectedDemande?.employe} ?</p>
              <div className="form-group">
                <label>Commentaire {actionType === 'refuser' ? '(obligatoire)' : '(optionnel)'}</label>
                <textarea 
                  className="form-input" 
                  rows="3"
                  value={commentaire}
                  onChange={(e) => setCommentaire(e.target.value)}
                  disabled={processing}
                ></textarea>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-secondary" onClick={() => setOpenValidation(false)} disabled={processing}>Annuler</button>
              <button 
                className={actionType === 'valider' ? 'btn-success' : 'btn-danger'} 
                onClick={submitValidation}
                disabled={processing}
              >
                {processing ? 'Traitement...' : (actionType === 'valider' ? 'Valider' : 'Refuser')}
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .table-page { max-width: 1200px; margin: 0 auto; }
        .page-header { margin-bottom: 2rem; }
        .page-header h1 { font-size: 2rem; margin-bottom: 0.5rem; background: linear-gradient(135deg, #f05b7f, #f28c4b); -webkit-background-clip: text; background-clip: text; color: transparent; }
        .subtitle { color: #6b7280; }
        
        .alert { padding: 1rem 1.5rem; border-radius: 12px; margin-bottom: 1.5rem; }
        .alert-danger { background: rgba(239, 68, 68, 0.15); border: 1px solid #ef4444; color: #dc2626; }
        .alert-warning { background: rgba(239, 68, 68, 0.15); border: 1px solid #ef4444; color: #dc2626; }

        .stats-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1rem; margin-bottom: 1.5rem; }
        .stat-card { padding: 1.5rem; text-align: center; border-radius: 16px; background: white; border: 1px solid #e5e7eb; }
        .stat-value { font-size: 2rem; font-weight: 700; color: var(--stat-color); }
        .stat-label { font-size: 0.9rem; color: #6b7280; }

        .toolbar-card { display: flex; justify-content: space-between; align-items: center; padding: 1rem 1.5rem; margin-bottom: 1.5rem; flex-wrap: wrap; gap: 1rem; }
        .tabs { display: flex; gap: 0.5rem; }
        .tab { padding: 0.5rem 1rem; border: none; background: transparent; color: #6b7280; border-radius: 8px; cursor: pointer; font-weight: 500; }
        .tab:hover { background: #f3f4f6; }
        .tab.active { background: linear-gradient(135deg, #f05b7f, #f28c4b); color: white; }
        .search-box { padding: 0.5rem 1rem; background: white; border: 1px solid #e5e7eb; border-radius: 10px; }
        .search-input { border: none; background: transparent; color: #111827; outline: none; width: 200px; }

        .data-table { width: 100%; border-collapse: collapse; }
        .data-table th { text-align: left; padding: 1rem; font-weight: 600; color: #6b7280; border-bottom: 1px solid #e5e7eb; }
        .data-table td { padding: 1rem; border-bottom: 1px solid #e5e7eb; }
        .data-table tr:hover { background: #f9fafb; }

        .user-cell { display: flex; align-items: center; gap: 0.75rem; }
        .user-avatar { width: 40px; height: 40px; border-radius: 10px; background: linear-gradient(135deg, #f05b7f, #f28c4b); display: flex; align-items: center; justify-content: center; font-weight: 600; color: white; }
        .user-name { font-weight: 600; display: flex; align-items: center; gap: 0.5rem; }
        .user-email { font-size: 0.8rem; color: #6b7280; }
        .urgent-badge { font-size: 0.65rem; background: #ef4444; color: white; padding: 0.15rem 0.4rem; border-radius: 4px; font-weight: 600; }

        .type-badge { padding: 0.3rem 0.75rem; background: #f3f4f6; border-radius: 20px; font-size: 0.85rem; }
        .jours-badge { padding: 0.25rem 0.75rem; background: #f3f4f6; border: 1px solid #e5e7eb; border-radius: 20px; font-size: 0.85rem; }

        .statut-badge { padding: 0.35rem 0.75rem; border-radius: 20px; font-size: 0.85rem; font-weight: 500; }
        .statut-badge.valide { background: rgba(16, 185, 129, 0.15); color: #059669; }
        .statut-badge.attente { background: rgba(245, 158, 11, 0.15); color: #d97706; }
        .statut-badge.refuse { background: rgba(239, 68, 68, 0.15); color: #dc2626; }

        .action-buttons { display: flex; gap: 0.5rem; }
        .action-btn { padding: 0.4rem 0.75rem; border-radius: 8px; border: none; cursor: pointer; font-size: 0.85rem; font-weight: 500; }
        .action-btn.success { background: rgba(16, 185, 129, 0.15); color: #059669; }
        .action-btn.success:hover { background: #10b981; color: white; }
        .action-btn.danger { background: rgba(239, 68, 68, 0.15); color: #dc2626; }
        .action-btn.danger:hover { background: #ef4444; color: white; }

        .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.7); display: flex; align-items: center; justify-content: center; z-index: 1000; }
        .modal { background: white; border-radius: 16px; width: 90%; max-width: 450px; }
        .modal-header { display: flex; justify-content: space-between; align-items: center; padding: 1.5rem; border-bottom: 1px solid #e5e7eb; }
        .modal-header h3 { margin: 0; }
        .close-btn { background: none; border: none; font-size: 1.25rem; cursor: pointer; color: #6b7280; }
        .modal-body { padding: 1.5rem; }
        .modal-body p { margin-bottom: 1rem; }
        .modal-footer { display: flex; justify-content: flex-end; gap: 0.75rem; padding: 1.5rem; border-top: 1px solid #e5e7eb; }

        .form-group { margin-bottom: 1rem; }
        .form-group label { display: block; margin-bottom: 0.5rem; font-weight: 500; }
        .form-input { width: 100%; padding: 0.75rem; border-radius: 8px; border: 1px solid #e5e7eb; background: #f9fafb; color: #111827; box-sizing: border-box; }

        .btn-secondary { background: #f3f4f6; border: 1px solid #e5e7eb; color: #111827; padding: 0.6rem 1.25rem; border-radius: 8px; cursor: pointer; }
        .btn-success { background: #10b981; border: none; color: white; padding: 0.6rem 1.25rem; border-radius: 8px; cursor: pointer; }
        .btn-danger { background: #ef4444; border: none; color: white; padding: 0.6rem 1.25rem; border-radius: 8px; cursor: pointer; }
        .btn-secondary:disabled, .btn-success:disabled, .btn-danger:disabled { opacity: 0.6; cursor: not-allowed; }

        @media (max-width: 768px) {
          .stats-row { grid-template-columns: repeat(2, 1fr); }
          .toolbar-card { flex-direction: column; align-items: stretch; }
          .tabs { flex-wrap: wrap; }
        }
      `}</style>
    </div>
  );
};

export default DemandesAValider;
