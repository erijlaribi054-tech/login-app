import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { demandeTeletravailService } from '../../services/demandeService';
import { differenceInDays, startOfDay, parseISO } from 'date-fns';
import authService from '../../services/authService';
import configService from '../../services/configService';
import { 
  Home as HomeIcon, 
  Info as InfoIcon,
  CheckCircle as CheckCircleIcon 
} from '@mui/icons-material';

const steps = ['Dates & Motif', 'Informations', 'Confirmation'];

export const NouvelleDemandeTeletravail = () => {
  const navigate = useNavigate();
  const [activeStep, setActiveStep] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [config, setConfig] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const [form, setForm] = useState({
    dateDebut: '',
    dateFin: '',
    adresse: '',
    motif: '',
    materiel: 'Ordinateur portable, Casque',
    conditionsAcceptees: false,
  });

  useEffect(() => {
    const loadConfig = async () => {
      try {
        const data = await configService.getConfiguration().catch(() => ({ maxJoursTeletravailSemaine: 2 }));
        setConfig(data);
      } catch (err) {
        setError('Impossible de charger la configuration système.');
      } finally {
        setLoading(false);
      }
    };
    loadConfig();
  }, []);

  const handleNext = () => {
    if (activeStep === 0) {
      if (!form.dateDebut || !form.dateFin) {
        setError('Veuillez renseigner les dates.');
        return;
      }
    }
    if (activeStep === 1) {
      if (!form.adresse) {
        setError('Veuillez renseigner l\'adresse de télétravail.');
        return;
      }
      if (!form.conditionsAcceptees) {
        setError('Veuillez accepter les conditions de télétravail.');
        return;
      }
    }
    setError('');
    setActiveStep(prev => prev + 1);
  };

  const handleBack = () => {
    setError('');
    setActiveStep(prev => prev - 1);
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    setError('');
    const user = authService.getCurrentUser();

    try {
      const payload = {
        dateDebut: form.dateDebut,
        dateFin: form.dateFin,
        motif: form.motif || 'Télétravail occasionnel',
        commentaire: form.motif || '',
        adresseTeletravail: form.adresse,
        materielUtilise: form.materiel,
      };

      await demandeTeletravailService.create(user.id, payload);
      setSuccess('Demande de télétravail soumise avec succès !');
      setTimeout(() => navigate('/employe/mes-demandes'), 2000);
    } catch (err) {
      setError(err?.response?.data?.error || err?.message || 'Erreur lors de la soumission.');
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
    <div className="page-container" style={{ maxWidth: '800px' }}>
      <header className="page-header">
        <div className="flex items-center gap-3">
          <HomeIcon sx={{ color: 'var(--color-info)', fontSize: 32 }} />
          <h1>Demande de télétravail</h1>
        </div>
        <p className="subtitle">Configurez votre période de travail à distance.</p>
      </header>

      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {/* Stepper */}
      <div className="stepper mb-6">
        {steps.map((label, index) => (
          <div key={label} className={`step ${index === activeStep ? 'active' : ''} ${index < activeStep ? 'completed' : ''}`}>
            <div className="step-circle">{index < activeStep ? <CheckCircleIcon sx={{ fontSize: 20 }} /> : index + 1}</div>
            <div className="step-label">{label}</div>
          </div>
        ))}
      </div>

      <div className="dashboard-grid" style={{ gridTemplateColumns: '1fr 280px' }}>
        <div className="card" style={{ padding: '2rem' }}>
          {activeStep === 0 && (
            <div className="form-section">
              <h3 className="mb-4">Dates & Motif</h3>
              <div className="grid gap-1 mb-4" style={{ gridTemplateColumns: '1fr 1fr' }}>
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
              <div className="form-group">
                <label className="form-label">Motif (optionnel)</label>
                <textarea
                  className="form-input"
                  rows="3"
                  value={form.motif}
                  onChange={(e) => setForm({ ...form, motif: e.target.value })}
                  placeholder="Ex: Raisons personnelles, concentration sur un dossier..."
                />
              </div>
            </div>
          )}

          {activeStep === 1 && (
            <div className="form-section">
              <h3 className="mb-4">Informations logistiques</h3>
              <div className="form-group mb-4">
                <label className="form-label">Lieu de télétravail (Adresse complète)</label>
                <input
                  type="text"
                  className="form-input"
                  value={form.adresse}
                  onChange={(e) => setForm({ ...form, adresse: e.target.value })}
                  placeholder="Votre domicile ou espace de coworking..."
                  required
                />
              </div>
              <div className="form-group mb-4">
                <label className="form-label">Matériel utilisé</label>
                <input
                  type="text"
                  className="form-input"
                  value={form.materiel}
                  onChange={(e) => setForm({ ...form, materiel: e.target.value })}
                />
              </div>
              <div className="form-group" style={{ background: 'var(--bg-muted)', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
                <label className="flex items-center gap-1 cursor-pointer" style={{ fontSize: '0.85rem' }}>
                  <input 
                    type="checkbox" 
                    checked={form.conditionsAcceptees} 
                    onChange={(e) => setForm({ ...form, conditionsAcceptees: e.target.checked })}
                    style={{ width: '18px', height: '18px' }}
                  />
                  <span>Je certifie avoir une connexion internet stable et un environnement de travail adapté.</span>
                </label>
              </div>
            </div>
          )}

          {activeStep === 2 && (
            <div className="form-section">
              <h3 className="mb-4">Récapitulatif</h3>
              <div className="summary-list" style={{ background: 'var(--bg-muted)', padding: '1.25rem', borderRadius: 'var(--radius-md)' }}>
                <div className="flex justify-between mb-2">
                  <span className="text-secondary">Période :</span>
                  <span className="font-600">{form.dateDebut} au {form.dateFin}</span>
                </div>
                <div className="flex justify-between mb-2">
                  <span className="text-secondary">Lieu :</span>
                  <span className="font-600">{form.adresse}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-secondary">Matériel :</span>
                  <span className="font-600">{form.materiel}</span>
                </div>
              </div>
              <p className="mt-4 flex items-center gap-2" style={{ fontSize: '0.85rem', color: 'var(--text-tertiary)' }}>
                <InfoIcon sx={{ fontSize: 16, color: 'var(--color-info)' }} /> Cette demande sera soumise à la validation de votre manager. {config?.validationAutoTeletravail ? "Cependant, la validation automatique est activée pour le télétravail." : ""}
              </p>
            </div>
          )}

          <div className="flex justify-between mt-8 pt-4" style={{ borderTop: '1px solid var(--border-light)' }}>
            <button className="btn btn-ghost" onClick={handleBack} disabled={activeStep === 0 || submitting}>Précédent</button>
            {activeStep < steps.length - 1 ? (
              <button className="btn btn-primary" onClick={handleNext}>Continuer</button>
            ) : (
              <button className="btn btn-primary" onClick={handleSubmit} disabled={submitting}>
                {submitting ? 'Validation...' : 'Confirmer et envoyer'}
              </button>
            )}
          </div>
        </div>

        {/* Sidebar help */}
        <div className="sidebar-widgets">
          <div className="card">
            <h3 className="card-title mb-2">Règles en vigueur</h3>
            <ul className="text-secondary" style={{ fontSize: '0.8rem', paddingLeft: '1rem' }}>
              <li className="mb-2">Limite : <strong>{config?.maxJoursTeletravailSemaine} jours/semaine</strong></li>
              <li className="mb-2">Le bureau dispose de {config?.nbPlacesPresentiel} places max.</li>
              <li>Équipe A/B : Présence alternée requise.</li>
            </ul>
          </div>
          <div className="card mt-4" style={{ background: 'var(--color-info-muted)' }}>
             <p style={{ fontSize: '0.75rem', color: 'var(--color-info)', margin: 0 }}>
               Besoin d'aide ? Contactez le support RH ou consultez la charte de télétravail.
             </p>
          </div>
        </div>
      </div>

      <style>{`
        .stepper { display: flex; justify-content: space-between; position: relative; }
        .stepper::after { content: ''; position: absolute; top: 18px; left: 10%; right: 10%; height: 2px; background: var(--border-light); z-index: 1; }
        .step { position: relative; z-index: 2; background: var(--bg-app); padding: 0 10px; display: flex; flex-direction: column; align-items: center; gap: 0.5rem; }
        .step-circle { width: 36px; height: 36px; border-radius: 50%; border: 2px solid var(--border-light); display: flex; align-items: center; justify-content: center; font-weight: 600; color: var(--text-tertiary); background: var(--bg-app); transition: all 0.3s; }
        .step.active .step-circle { border-color: var(--color-primary); color: var(--color-primary); transform: scale(1.1); }
        .step.completed .step-circle { background: var(--color-primary); border-color: var(--color-primary); color: white; }
        .step-label { font-size: 0.75rem; font-weight: 500; color: var(--text-tertiary); }
        .step.active .step-label { color: var(--color-primary); }
        .dashboard-grid { display: grid; gap: 1.5rem; }
        @media (max-width: 800px) { .dashboard-grid { grid-template-columns: 1fr !important; } }
      `}</style>
    </div>
  );
};

export default NouvelleDemandeTeletravail;
