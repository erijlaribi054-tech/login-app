import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { demandeTeletravailService } from '../../services/demandeService';
import authService from '../../services/authService';

const steps = ['Type de télétravail', 'Dates', 'Infos', 'Confirmation'];

export const NouvelleDemandeTeletravail = () => {
  const navigate = useNavigate();
  const [activeStep, setActiveStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    typeTeletravail: 'occasionnel',
    dateDebut: '',
    dateFin: '',
    adresse: '',
    motif: '',
    conditionsAcceptees: false,
  });
  const [errors, setErrors] = useState({});
  const [disponibilite] = useState({
    restant: 8,
    total: 20,
    effectue: 12,
  });

  const handleNext = () => {
    if (validateStep(activeStep)) {
      setActiveStep((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    setActiveStep((prev) => prev - 1);
  };

  const validateStep = (step) => {
    const newErrors = {};

    if (step === 1) {
      if (!formData.dateDebut) {
        newErrors.dateDebut = 'Date de début requise';
      }
      if (!formData.dateFin) {
        newErrors.dateFin = 'Date de fin requise';
      }
    }

    if (step === 2) {
      if (!formData.adresse) {
        newErrors.adresse = 'Adresse de télétravail requise';
      }
      if (!formData.conditionsAcceptees) {
        newErrors.conditions = 'Vous devez accepter les conditions';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const user = authService.getCurrentUser();
      if (!user?.id) {
        throw new Error('Utilisateur non connecte');
      }

      const demandeData = {
        dateDebut: formData.dateDebut,
        dateFin: formData.dateFin,
        motif: formData.motif || formData.typeTeletravail,
        commentaire: formData.motif || '',
        adresseTeletravail: formData.adresse,
        materielUtilise: 'Ordinateur portable, Casque audio',
      };

      await demandeTeletravailService.create(user.id, demandeData);
      alert('Demande de teletravail soumise avec succes.');
      navigate('/employe/mes-demandes');
    } catch (error) {
      const message =
        error?.response?.data?.error ||
        error?.message ||
        'Erreur lors de la soumission de la demande de teletravail.';
      alert(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-page">
      <div className="page-header">
        <h1>Demande de télétravail</h1>
        <p className="subtitle">Soumettez votre demande de travail à distance</p>
      </div>

      {/* Stepper */}
      <div className="stepper">
        {steps.map((label, index) => (
          <div 
            key={label} 
            className={`step ${index <= activeStep ? 'active' : ''} ${index < activeStep ? 'completed' : ''}`}
          >
            <div className="step-number">{index < activeStep ? '✓' : index + 1}</div>
            <div className="step-label">{label}</div>
          </div>
        ))}
      </div>

      <div className="form-container">
        {/* Form */}
        <div className="card form-card">
          {activeStep === 0 && (
            <div className="form-section">
              <h3>Type de télétravail</h3>
              
              <div className="type-grid">
                <div 
                  className={`type-card ${formData.typeTeletravail === 'occasionnel' ? 'selected' : ''}`}
                  style={{ '--type-color': '#8b5cf6' }}
                  onClick={() => setFormData({ ...formData, typeTeletravail: 'occasionnel' })}
                >
                  <div className="type-icon">🏠</div>
                  <div className="type-info">
                    <div className="type-name">Occasionnel</div>
                    <div className="type-desc">Quelques jours par mois</div>
                    <div className="type-code">Jusqu'à 2 jours/semaine</div>
                  </div>
                </div>

                <div 
                  className={`type-card ${formData.typeTeletravail === 'regulier' ? 'selected' : ''}`}
                  style={{ '--type-color': '#8b5cf6' }}
                  onClick={() => setFormData({ ...formData, typeTeletravail: 'regulier' })}
                >
                  <div className="type-icon">📅</div>
                  <div className="type-info">
                    <div className="type-name">Régulier</div>
                    <div className="type-desc">Jours fixes chaque semaine</div>
                    <div className="type-code">Planning hebdomadaire</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeStep === 1 && (
            <div className="form-section">
              <h3>Sélectionnez les dates</h3>
              
              <div className="form-row">
                <div className="form-group">
                  <label>Date de début</label>
                  <input
                    type="date"
                    className="form-input"
                    value={formData.dateDebut}
                    onChange={(e) => setFormData({ ...formData, dateDebut: e.target.value })}
                    min={new Date().toISOString().split('T')[0]}
                  />
                  {errors.dateDebut && <div className="error-text">{errors.dateDebut}</div>}
                </div>

                <div className="form-group">
                  <label>Date de fin</label>
                  <input
                    type="date"
                    className="form-input"
                    value={formData.dateFin}
                    onChange={(e) => setFormData({ ...formData, dateFin: e.target.value })}
                    min={formData.dateDebut}
                  />
                  {errors.dateFin && <div className="error-text">{errors.dateFin}</div>}
                </div>
              </div>

              <div className="form-group">
                <label>Motif (optionnel)</label>
                <textarea
                  className="form-input"
                  rows="3"
                  value={formData.motif}
                  onChange={(e) => setFormData({ ...formData, motif: e.target.value })}
                  placeholder="Expliquez votre demande..."
                ></textarea>
              </div>
            </div>
          )}

          {activeStep === 2 && (
            <div className="form-section">
              <h3>Informations complémentaires</h3>
              
              <div className="form-group">
                <label>Adresse de télétravail</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.adresse}
                  onChange={(e) => setFormData({ ...formData, adresse: e.target.value })}
                  placeholder="Votre adresse de télétravail"
                />
                {errors.adresse && <div className="error-text">{errors.adresse}</div>}
              </div>

              <div className="form-group">
                <label>Équipement disponible</label>
                <div className="checkbox-group">
                  <label className="checkbox-label">
                    <input type="checkbox" defaultChecked /> Ordinateur portable
                  </label>
                  <label className="checkbox-label">
                    <input type="checkbox" /> Téléphone pro
                  </label>
                  <label className="checkbox-label">
                    <input type="checkbox" defaultChecked /> Casque audio
                  </label>
                  <label className="checkbox-label">
                    <input type="checkbox" /> Imprimante
                  </label>
                </div>
              </div>

              <div className="form-group">
                <label className="checkbox-label main-checkbox">
                  <input 
                    type="checkbox"
                    checked={formData.conditionsAcceptees}
                    onChange={(e) => setFormData({ ...formData, conditionsAcceptees: e.target.checked })}
                  />
                  J'accepte les conditions du télétravail
                </label>
                {errors.conditions && <div className="error-text">{errors.conditions}</div>}
              </div>
            </div>
          )}

          {activeStep === 3 && (
            <div className="form-section">
              <h3>✓ Récapitulatif de votre demande</h3>
              
              <div className="summary-card">
                <div className="summary-row">
                  <span className="summary-label">Type</span>
                  <span className="summary-value">
                    <span className="type-chip">🏠 {formData.typeTeletravail === 'occasionnel' ? 'Occasionnel' : 'Régulier'}</span>
                  </span>
                </div>
                <div className="summary-row">
                  <span className="summary-label">Période</span>
                  <span className="summary-value">{formData.dateDebut} au {formData.dateFin}</span>
                </div>
                {formData.adresse && (
                  <div className="summary-row">
                    <span className="summary-label">Adresse</span>
                    <span className="summary-value">{formData.adresse}</span>
                  </div>
                )}
              </div>

              <div className="info-message">
                ℹ️ Votre demande sera transmise à votre responsable pour validation.
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="form-actions">
            <button 
              className="btn-secondary"
              onClick={handleBack}
              disabled={activeStep === 0}
            >
              Retour
            </button>
            
            {activeStep < steps.length - 1 ? (
              <button className="btn-primary" onClick={handleNext} style={{ background: '#8b5cf6' }}>
                Suivant
              </button>
            ) : (
              <button className="btn-success" onClick={handleSubmit} disabled={loading}>
                {loading ? 'Envoi en cours...' : 'Confirmer la demande'}
              </button>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="form-sidebar">
          <div className="card">
            <h3>Informations</h3>
            
            <div className="solde-info">
              <div className="solde-label">Jours disponibles</div>
              <div className="solde-value" style={{ color: '#8b5cf6' }}>{disponibilite.restant} jours</div>
              <div className="solde-detail">sur {disponibilite.total} jours maximum</div>
            </div>

            <div className="solde-info">
              <div className="solde-label">Déjà effectué cette année</div>
              <div className="solde-value-small">{disponibilite.effectue} jours</div>
            </div>

            <div className="info-section">
              <h4>Conditions à respecter</h4>
              <ul className="conditions-list">
                <li>📶 Connexion internet stable</li>
                <li>💻 Environnement calme</li>
                <li>☕ Pauses aux heures habituelles</li>
                <li>🕐 Disponible pendant les heures de bureau</li>
              </ul>
            </div>

            <div className="info-text">
              <p>⏰ Les demandes doivent être soumises au moins 48h à l'avance</p>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .form-page { max-width: 1100px; margin: 0 auto; }
        .page-header { margin-bottom: 2rem; }
        .page-header h1 { font-size: 2rem; margin-bottom: 0.5rem; background: linear-gradient(135deg, var(--accent-primary), var(--accent-secondary)); -webkit-background-clip: text; background-clip: text; color: transparent; }
        .subtitle { color: var(--text-secondary); }

        .stepper { display: flex; justify-content: space-between; margin-bottom: 2rem; position: relative; }
        .stepper::before { content: ''; position: absolute; top: 20px; left: 40px; right: 40px; height: 2px; background: var(--glass-border); }
        .step { display: flex; flex-direction: column; align-items: center; gap: 0.5rem; position: relative; z-index: 1; }
        .step-number { width: 40px; height: 40px; border-radius: 50%; background: var(--bg-secondary); border: 2px solid var(--glass-border); display: flex; align-items: center; justify-content: center; font-weight: 600; color: var(--text-secondary); }
        .step.active .step-number { background: #8b5cf6; border-color: #8b5cf6; color: white; }
        .step.completed .step-number { background: #4caf50; border-color: #4caf50; color: white; }
        .step-label { font-size: 0.85rem; color: var(--text-secondary); }
        .step.active .step-label { color: #8b5cf6; font-weight: 500; }

        .form-container { display: grid; grid-template-columns: 1fr 300px; gap: 1.5rem; }
        .form-card { padding: 2rem; }
        .form-section h3 { margin-bottom: 1.5rem; color: var(--text-primary); }

        .type-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem; }
        .type-card { display: flex; flex-direction: column; align-items: center; gap: 0.75rem; padding: 1.5rem; background: var(--glass-bg); border: 2px solid var(--glass-border); border-radius: 16px; cursor: pointer; transition: all 0.3s ease; text-align: center; }
        .type-card:hover { transform: translateY(-3px); border-color: var(--type-color); }
        .type-card.selected { border-color: var(--type-color); background: rgba(139, 92, 246, 0.1); }
        .type-icon { font-size: 2.5rem; }
        .type-name { font-weight: 600; color: var(--type-color); }
        .type-desc { font-size: 0.85rem; color: var(--text-secondary); }
        .type-code { font-size: 0.8rem; color: var(--accent-primary); }

        .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
        .form-group { margin-bottom: 1.5rem; }
        .form-group label { display: block; margin-bottom: 0.5rem; font-weight: 500; color: var(--text-primary); }
        .form-input { width: 100%; padding: 1rem; border-radius: 12px; border: 1px solid var(--glass-border); background: var(--glass-bg); color: var(--text-primary); font-size: 1rem; box-sizing: border-box; }
        .form-input:focus { outline: none; border-color: #8b5cf6; }
        textarea.form-input { resize: vertical; }
        .error-text { color: #ef4444; font-size: 0.85rem; margin-top: 0.5rem; }

        .checkbox-group { display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem; }
        .checkbox-label { display: flex; align-items: center; gap: 0.5rem; cursor: pointer; color: var(--text-secondary); }
        .checkbox-label input[type="checkbox"] { width: 18px; height: 18px; accent-color: #8b5cf6; }
        .main-checkbox { font-weight: 500; color: var(--text-primary); grid-column: 1 / -1; }

        .summary-card { background: var(--glass-bg); border: 1px solid var(--glass-border); border-radius: 16px; padding: 1.5rem; margin-bottom: 1.5rem; }
        .summary-row { display: flex; justify-content: space-between; padding: 0.75rem 0; border-bottom: 1px solid var(--glass-border); }
        .summary-row:last-child { border-bottom: none; }
        .summary-label { color: var(--text-secondary); }
        .summary-value { font-weight: 600; color: var(--text-primary); }
        .type-chip { padding: 0.35rem 0.75rem; background: #8b5cf6; color: white; border-radius: 20px; font-size: 0.85rem; }

        .info-message { background: rgba(139, 92, 246, 0.2); border: 1px solid #8b5cf6; color: #a5b4fc; padding: 1rem; border-radius: 12px; }

        .form-actions { display: flex; justify-content: space-between; margin-top: 2rem; padding-top: 1.5rem; border-top: 1px solid var(--glass-border); }
        .btn-secondary { background: var(--glass-bg); border: 1px solid var(--glass-border); color: var(--text-primary); padding: 0.75rem 1.5rem; border-radius: 10px; cursor: pointer; }
        .btn-secondary:disabled { opacity: 0.5; cursor: not-allowed; }
        .btn-primary { background: var(--accent-primary); color: white; border: none; padding: 0.75rem 1.5rem; border-radius: 10px; cursor: pointer; }
        .btn-success { background: #4caf50; color: white; border: none; padding: 0.75rem 1.5rem; border-radius: 10px; cursor: pointer; }

        .form-sidebar .card { position: sticky; top: 100px; }
        .form-sidebar h3 { margin-bottom: 1.5rem; color: var(--text-primary); }
        .solde-info { margin-bottom: 1.5rem; padding-bottom: 1.5rem; border-bottom: 1px solid var(--glass-border); }
        .solde-label { font-size: 0.9rem; color: var(--text-secondary); margin-bottom: 0.25rem; }
        .solde-value { font-size: 2rem; font-weight: 700; }
        .solde-value-small { font-size: 1.25rem; font-weight: 600; color: var(--text-primary); }
        .solde-detail { font-size: 0.85rem; color: var(--text-secondary); }
        
        .info-section { margin-bottom: 1.5rem; }
        .info-section h4 { font-size: 0.9rem; color: var(--text-primary); margin-bottom: 0.75rem; }
        .conditions-list { list-style: none; padding: 0; margin: 0; }
        .conditions-list li { font-size: 0.85rem; color: var(--text-secondary); padding: 0.5rem 0; display: flex; align-items: center; gap: 0.5rem; }
        .info-text { color: var(--text-secondary); font-size: 0.9rem; }

        @media (max-width: 768px) {
          .form-container { grid-template-columns: 1fr; }
          .form-row { grid-template-columns: 1fr; }
          .stepper::before { display: none; }
          .checkbox-group { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
};
