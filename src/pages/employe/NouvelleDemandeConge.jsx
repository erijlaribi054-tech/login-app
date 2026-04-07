import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { demandeCongeService, typeCongeService } from '../../services/demandeService';
import { differenceInDays, startOfDay, parseISO } from 'date-fns';
import authService from '../../services/authService';
import soldeService from '../../services/soldeService';
import { 
  BeachAccess as BeachAccessIcon, 
  Warning as WarningIcon 
} from '@mui/icons-material';

export const NouvelleDemandeConge = () => {
  const navigate = useNavigate();
  const [typesConge, setTypesConge] = useState([]);
  const [soldes, setSoldes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [form, setForm] = useState({
    typeCongeId: '',
    dateDebut: '',
    dateFin: '',
    motif: '',
  });

  useEffect(() => {
    const user = authService.getCurrentUser();
    if (!user?.id) return;

    const loadData = async () => {
      try {
        setLoading(true);
        const [typesResp, soldesData] = await Promise.all([
          typeCongeService.getActive().catch(() => ({ data: [] })),
          soldeService.getMesSoldes(user.id).catch(() => [])
        ]);
        
        setTypesConge(Array.isArray(typesResp?.data) ? typesResp.data : []);
        setSoldes(soldesData);
      } catch (err) {
        setError('Impossible de charger les données du formulaire.');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const selectedType = useMemo(
    () => typesConge.find((t) => String(t.id) === String(form.typeCongeId)),
    [typesConge, form.typeCongeId]
  );

  const currentSolde = useMemo(() => {
    if (!form.typeCongeId) return null;
    return soldes.find(s => String(s.typeConge?.id) === String(form.typeCongeId));
  }, [soldes, form.typeCongeId]);

  const requestedDays = useMemo(() => {
    if (!form.dateDebut || !form.dateFin) return 0;
    try {
      const start = startOfDay(parseISO(form.dateDebut));
      const end = startOfDay(parseISO(form.dateFin));
      
      if (end < start) return 0;
      
      // differenceInDays(end, start) donne la différence brute. 
      // Pour un compte inclusif (ex: Lundi à Lundi = 1 jour, mais ici on veut 1), 
      // on ajoute 1 pour inclure le jour de fin.
      return differenceInDays(end, start) + 1;
    } catch (e) {
      return 0;
    }
  }, [form.dateDebut, form.dateFin]);

  const canSubmit = useMemo(() => {
    if (!form.typeCongeId || !form.dateDebut || !form.dateFin) return false;
    if (requestedDays <= 0) return false;
    if (currentSolde && requestedDays > currentSolde.soldeRestant) return false;
    return true;
  }, [form, requestedDays, currentSolde]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!canSubmit) return;

    setSubmitting(true);
    setError('');
    const user = authService.getCurrentUser();

    try {
      const payload = {
        typeCongeId: Number(form.typeCongeId),
        dateDebut: form.dateDebut,
        dateFin: form.dateFin,
        commentaire: form.motif || '',
      };

      await demandeCongeService.create(user.id, payload);
      setSuccess('Votre demande de congé a été soumise avec succès !');
      setTimeout(() => navigate('/employe/mes-demandes'), 2000);
    } catch (err) {
      setError(err?.response?.data?.error || err?.message || 'Une erreur est survenue.');
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="empty-state"><div className="spinner" /></div>
      </div>
    );
  }

  return (
    <div className="page-container" style={{ maxWidth: '700px' }}>
      <header className="page-header">
        <div className="flex items-center gap-3">
          <BeachAccessIcon sx={{ color: 'var(--color-primary)', fontSize: 32 }} />
          <h1>Nouvelle demande de congé</h1>
        </div>
        <p className="subtitle">Planifiez vos absences en quelques clics.</p>
      </header>

      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="card" style={{ padding: '2rem' }}>
        <form onSubmit={handleSubmit}>
          <div className="form-group mb-4">
            <label className="form-label">Type de congé</label>
            <select
              className="form-select"
              value={form.typeCongeId}
              onChange={(e) => setForm({ ...form, typeCongeId: e.target.value })}
              required
            >
              <option value="">Sélectionnez un motif...</option>
              {typesConge.map((t) => (
                <option key={t.id} value={t.id}>{t.libelle} ({t.code})</option>
              ))}
            </select>
          </div>

          {currentSolde && (
            <div className={`solde-alert mb-4 ${requestedDays > currentSolde.soldeRestant ? 'error' : ''}`}>
              <div className="flex justify-between items-center">
                <span>Solde disponible pour <strong>{currentType?.libelle}</strong> :</span>
                <span className="badge badge-primary">{currentSolde.soldeRestant.toFixed(1)} jours</span>
              </div>
              {requestedDays > 0 && (
                <div className="flex justify-between items-center mt-2" style={{ borderTop: '1px solid rgba(0,0,0,0.05)', paddingTop: '0.5rem' }}>
                  <span>Durée demandée :</span>
                  <span className={`font-600 ${requestedDays > currentSolde.soldeRestant ? 'text-danger' : 'text-primary'}`}>
                    {requestedDays} jour(s)
                  </span>
                </div>
              )}
              {requestedDays > currentSolde.soldeRestant && (
                <p className="text-danger mt-2 flex items-center gap-1" style={{ fontSize: '0.8rem', fontWeight: 600 }}>
                  <WarningIcon sx={{ fontSize: 16 }} /> Solde insuffisant pour cette période.
                </p>
              )}
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }} className="mb-4">
            <div className="form-group">
              <label className="form-label">Date de début</label>
              <input
                type="date"
                className="form-input"
                value={form.dateDebut}
                onChange={(e) => setForm({ ...form, dateDebut: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Date de fin</label>
              <input
                type="date"
                className="form-input"
                value={form.dateFin}
                onChange={(e) => setForm({ ...form, dateFin: e.target.value })}
                min={form.dateDebut}
                required
              />
            </div>
          </div>

          <div className="form-group mb-4">
            <label className="form-label">Commentaire / Justification (optionnel)</label>
            <textarea
              className="form-input"
              rows="3"
              value={form.motif}
              onChange={(e) => setForm({ ...form, motif: e.target.value })}
              placeholder="Précisez le motif de votre absence si nécessaire..."
            ></textarea>
          </div>

          <div className="flex justify-end gap-2 mt-6">
            <button type="button" className="btn btn-secondary" onClick={() => navigate(-1)}>Annuler</button>
            <button 
              type="submit" 
              className="btn btn-primary" 
              disabled={!canSubmit || submitting}
            >
              {submitting ? 'Soumission...' : 'Soumettre ma demande'}
            </button>
          </div>
        </form>
      </div>

      <style>{`
        .solde-alert { 
          padding: 1rem; 
          background: var(--bg-muted); 
          border-radius: var(--radius-md);
          border-left: 4px solid var(--color-primary);
          font-size: 0.9rem;
        }
        .solde-alert.error {
          background: var(--color-danger-muted);
          border-left-color: var(--color-danger);
        }
        .text-danger { color: var(--color-danger); }
        .text-primary { color: var(--color-primary); }
        .font-600 { font-weight: 600; }
        .mb-4 { margin-bottom: 1.25rem; }
      `}</style>
    </div>
  );
};

export default NouvelleDemandeConge;
