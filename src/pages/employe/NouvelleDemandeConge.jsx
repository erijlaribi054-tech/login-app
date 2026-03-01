import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { demandeCongeService, typeCongeService } from '../../services/demandeService';
import authService from '../../services/authService';

const typeColorByCode = {
  CP: '#5f6cff',
  RTT: '#f57c00',
  MAL: '#ef4444',
  EXC: '#4caf50',
};

export const NouvelleDemandeConge = () => {
  const navigate = useNavigate();
  const [typesConge, setTypesConge] = useState([]);
  const [loadingTypes, setLoadingTypes] = useState(true);
  const [loadingSubmit, setLoadingSubmit] = useState(false);

  const [formData, setFormData] = useState({
    typeCongeId: '',
    dateDebut: '',
    dateFin: '',
    motif: '',
  });

  useEffect(() => {
    const loadTypes = async () => {
      try {
        setLoadingTypes(true);
        const response = await typeCongeService.getActive();
        const data = Array.isArray(response?.data) ? response.data : [];
        setTypesConge(data);
      } catch (error) {
        console.error('Erreur chargement types conge:', error);
        alert('Impossible de charger les types de conge depuis la base de donnees.');
      } finally {
        setLoadingTypes(false);
      }
    };

    loadTypes();
  }, []);

  const selectedType = useMemo(
    () => typesConge.find((t) => String(t.id) === String(formData.typeCongeId)),
    [typesConge, formData.typeCongeId]
  );

  const validate = () => {
    if (!formData.typeCongeId) {
      alert('Veuillez selectionner un type de conge.');
      return false;
    }
    if (!formData.dateDebut || !formData.dateFin) {
      alert('Veuillez saisir les dates de debut et de fin.');
      return false;
    }
    if (formData.dateFin < formData.dateDebut) {
      alert('La date de fin doit etre superieure ou egale a la date de debut.');
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    const user = authService.getCurrentUser();
    if (!user?.id) {
      alert('Utilisateur non connecte.');
      return;
    }

    setLoadingSubmit(true);
    try {
      const payload = {
        typeCongeId: Number(formData.typeCongeId),
        dateDebut: formData.dateDebut,
        dateFin: formData.dateFin,
        commentaire: formData.motif || '',
      };

      await demandeCongeService.create(user.id, payload);
      alert('Demande de conge soumise avec succes.');
      navigate('/employe/mes-demandes');
    } catch (error) {
      console.error('Erreur soumission demande conge:', error);
      const message =
        error?.response?.data?.error ||
        error?.message ||
        'Erreur lors de la soumission de la demande.';
      alert(message);
    } finally {
      setLoadingSubmit(false);
    }
  };

  return (
    <div className="form-page" style={{ maxWidth: 900, margin: '0 auto' }}>
      <div className="page-header" style={{ marginBottom: '1.5rem' }}>
        <h1>Nouvelle demande de conge</h1>
        <p className="subtitle">Formulaire connecte a la base de donnees</p>
      </div>

      <div className="card" style={{ padding: '1.25rem' }}>
        <div className="form-group" style={{ marginBottom: '1rem' }}>
          <label>Type de conge</label>
          {loadingTypes ? (
            <div>Chargement des types...</div>
          ) : (
            <select
              className="form-input"
              value={formData.typeCongeId}
              onChange={(e) => setFormData({ ...formData, typeCongeId: e.target.value })}
            >
              <option value="">Selectionner</option>
              {typesConge.map((type) => (
                <option key={type.id} value={type.id}>
                  {type.libelle} ({type.code})
                </option>
              ))}
            </select>
          )}
        </div>

        {selectedType && (
          <div
            style={{
              marginBottom: '1rem',
              padding: '0.75rem',
              borderRadius: 10,
              background: `${typeColorByCode[selectedType.code] || '#6b7280'}20`,
              border: `1px solid ${typeColorByCode[selectedType.code] || '#6b7280'}`,
            }}
          >
            Duree maximale: {selectedType.dureeMax} jour(s)
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
          <div className="form-group">
            <label>Date de debut</label>
            <input
              type="date"
              className="form-input"
              value={formData.dateDebut}
              onChange={(e) => setFormData({ ...formData, dateDebut: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Date de fin</label>
            <input
              type="date"
              className="form-input"
              value={formData.dateFin}
              onChange={(e) => setFormData({ ...formData, dateFin: e.target.value })}
              min={formData.dateDebut || undefined}
            />
          </div>
        </div>

        <div className="form-group" style={{ marginTop: '0.75rem' }}>
          <label>Motif (optionnel)</label>
          <textarea
            className="form-input"
            rows="3"
            value={formData.motif}
            onChange={(e) => setFormData({ ...formData, motif: e.target.value })}
            placeholder="Expliquez brievement votre demande..."
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
          <button className="btn btn-primary" onClick={handleSubmit} disabled={loadingSubmit || loadingTypes}>
            {loadingSubmit ? 'Envoi en cours...' : 'Envoyer la demande'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default NouvelleDemandeConge;
