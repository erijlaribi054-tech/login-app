import React, { useEffect, useMemo, useState } from 'react';
import adminService from '../../services/adminService';

const parseEquipements = (value) =>
  value
    .split(',')
    .map((e) => e.trim())
    .filter(Boolean)
    .join(', ');

export const GestionSalles = () => {
  const [salles, setSalles] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [openDialog, setOpenDialog] = useState(false);
  const [editing, setEditing] = useState(null);
  const [openDemandeDialog, setOpenDemandeDialog] = useState(false);
  const [selectedSalle, setSelectedSalle] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');
  const [checkingAvailability, setCheckingAvailability] = useState(false);

  // Get current user from localStorage
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const userRole = user.role || '';
  const isChefOrAdmin = ['ADMIN', 'CHEF_DE_PROJET'].includes(userRole.toUpperCase());

  const [formData, setFormData] = useState({
    nom: '',
    capacite: 1,
    disponible: true,
    batiment: '',
    etage: 0,
    equipements: '',
  });

  const [demandeFormData, setDemandeFormData] = useState({
    dateDemande: new Date().toISOString().split('T')[0],
    heureDebut: '09:00',
    heureFin: '10:00',
    motif: '',
  });

  const fetchSalles = async () => {
    try {
      setLoading(true);
      const data = await adminService.getSalles();
      setSalles(data || []);
    } catch {
      setError('Erreur lors du chargement des salles');
    } finally {
      setLoading(false);
    }
  };

  const fetchReservations = async () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const data = await adminService.getReservations(null, today);
      setReservations(data || []);
    } catch (err) {
      console.error('Error fetching reservations:', err);
    }
  };

  useEffect(() => {
    fetchSalles();
    fetchReservations();
  }, []);

  // Check if a room is occupied at a specific time
  const isSalleOccupee = (salleId, date = null) => {
    const checkDate = date || new Date().toISOString().split('T')[0];
    const todayReservations = reservations.filter(
      r => r.salleId === salleId && 
           r.dateDemande === checkDate && 
           r.statut === 'VALIDEE'
    );
    return todayReservations.length > 0;
  };

  // Get reservation details for a room
  const getSalleReservations = (salleId, date = null) => {
    const checkDate = date || new Date().toISOString().split('T')[0];
    return reservations.filter(
      r => r.salleId === salleId && 
           r.dateDemande === checkDate && 
           r.statut === 'VALIDEE'
    );
  };

  const filtered = useMemo(() => {
    return salles.filter((s) =>
      (s.nom || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (s.batiment || '').toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [salles, searchTerm]);

  const openForCreate = () => {
    setEditing(null);
    setFormData({ nom: '', capacite: 1, disponible: true, batiment: '', etage: 0, equipements: '' });
    setOpenDialog(true);
  };

  const openForEdit = (salle) => {
    setEditing(salle);
    setFormData({
      nom: salle.nom || '',
      capacite: salle.capacite || 1,
      disponible: salle.disponible ?? true,
      batiment: salle.batiment || '',
      etage: salle.etage || 0,
      equipements: salle.equipements || '',
    });
    setOpenDialog(true);
  };

  const openDemandeForSalle = (salle) => {
    setSelectedSalle(salle);
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    setDemandeFormData({
      dateDemande: tomorrow.toISOString().split('T')[0],
      heureDebut: '09:00',
      heureFin: '10:00',
      motif: '',
    });
    setError('');
    setOpenDemandeDialog(true);
  };

  const saveSalle = async () => {
    const payload = {
      ...formData,
      capacite: Number(formData.capacite) || 1,
      etage: Number(formData.etage) || 0,
      equipements: parseEquipements(formData.equipements || ''),
    };

    try {
      if (editing) {
        await adminService.updateSalle(editing.id, payload);
      } else {
        await adminService.createSalle(payload);
      }
      setOpenDialog(false);
      await fetchSalles();
    } catch {
      setError('Impossible de sauvegarder cette salle');
    }
  };

  const saveReservation = async () => {
    if (!selectedSalle || !user.id) return;

    setCheckingAvailability(true);
    setError('');

    try {
      // First check availability
      const availability = await adminService.checkAvailability(
        selectedSalle.id,
        demandeFormData.dateDemande,
        demandeFormData.heureDebut,
        demandeFormData.heureFin
      );

      if (!availability.disponible) {
        setError('Cette salle est déjà réservée pour cet horaire. Veuillez choisir un autre créneau.');
        setCheckingAvailability(false);
        return;
      }

      // Create the reservation directly (auto-approved for admin/chef)
      const payload = {
        salleId: selectedSalle.id,
        demandeurId: user.id,
        demandeurNom: `${user.nom || ''} ${user.prenom || ''}`.trim() || user.email,
        demandeurRole: userRole,
        dateDemande: demandeFormData.dateDemande,
        heureDebut: demandeFormData.heureDebut,
        heureFin: demandeFormData.heureFin,
        motif: demandeFormData.motif,
      };

      const result = await adminService.createReservation(payload);
      
      setSuccessMessage(`Réservation confirmée! Salle ${selectedSalle.nom} reservée pour le ${demandeFormData.dateDemande} de ${demandeFormData.heureDebut} à ${demandeFormData.heureFin}`);
      setOpenDemandeDialog(false);
      await fetchReservations();
      setTimeout(() => setSuccessMessage(''), 5000);
    } catch (err) {
      console.error('Error creating reservation:', err);
      setError(err.response?.data?.error || err.message || 'Erreur lors de la création de la réservation');
    } finally {
      setCheckingAvailability(false);
    }
  };

  const deleteSalle = async (id) => {
    if (!window.confirm('Supprimer cette salle ?')) return;
    try {
      await adminService.deleteSalle(id);
      await fetchSalles();
    } catch {
      setError('Impossible de supprimer cette salle');
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Gestion des salles</h1>
        <p className="subtitle">Saisie manuelle et sauvegarde en base de donnees</p>
      </div>

      {successMessage && (
        <div className="alert alert-success" style={{ marginBottom: '1rem', padding: '1rem', background: '#d1fae5', borderRadius: '8px', color: '#065f46' }}>
          {successMessage}
        </div>
      )}

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="card" style={{ marginBottom: '1rem', display: 'flex', gap: '0.75rem' }}>
        <input className="form-input" style={{ flex: 1 }} placeholder="Rechercher une salle..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
        <button className="btn btn-primary" onClick={openForCreate}>Nouvelle salle</button>
      </div>

      <div className="card">
        {loading ? (
          <div>Chargement...</div>
        ) : (
          <table className="data-table" style={{ width: '100%' }}>
            <thead>
              <tr>
                <th>Nom</th>
                <th>Capacite</th>
                <th>Batiment</th>
                <th>Etage</th>
                <th>Statut</th>
                <th>Disponibilite</th>
                <th>Equipements</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((s) => {
                const estOccupee = isSalleOccupee(s.id);
                const reservationsSalle = getSalleReservations(s.id);
                
                return (
                  <tr key={s.id}>
                    <td>{s.nom}</td>
                    <td>{s.capacite}</td>
                    <td>{s.batiment || '-'}</td>
                    <td>{s.etage ?? '-'}</td>
                    <td>{s.disponible ? 'Disponible' : 'Indisponible'}</td>
                    <td>
                      {estOccupee ? (
                        <span style={{ color: '#dc2626', fontWeight: 'bold' }}>Occupee</span>
                      ) : (
                        <span style={{ color: '#059669', fontWeight: 'bold' }}>Libre</span>
                      )}
                      {reservationsSalle.length > 0 && (
                        <div style={{ fontSize: '0.75rem', marginTop: '0.25rem' }}>
                          {reservationsSalle.map(r => (
                            <div key={r.id}>{r.heureDebut} - {r.heureFin}</div>
                          ))}
                        </div>
                      )}
                    </td>
                    <td>{s.equipements || '-'}</td>
                    <td style={{ display: 'flex', gap: 8, flexDirection: 'column' }}>
                      <div style={{ display: 'flex', gap: 4 }}>
                        <button className="btn btn-outline" onClick={() => openForEdit(s)}>Modifier</button>
                        <button className="btn btn-danger" onClick={() => deleteSalle(s.id)}>Supprimer</button>
                      </div>
                      {isChefOrAdmin && s.disponible && (
                        <button 
                          className="btn btn-primary" 
                          style={{ fontSize: '0.75rem', padding: '0.25rem 0.5rem' }}
                          onClick={() => openDemandeForSalle(s)}
                        >
                          Reserver
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Dialog for creating/editing salle */}
      {openDialog && (
        <div className="dialog-overlay" onClick={() => setOpenDialog(false)}>
          <div className="dialog" onClick={(e) => e.stopPropagation()}>
            <div className="dialog-content">
              <h3>{editing ? 'Modifier salle' : 'Creer salle'}</h3>
              <div style={{ display: 'grid', gap: '0.75rem' }}>
                <input className="form-input" placeholder="Nom" value={formData.nom} onChange={(e) => setFormData({ ...formData, nom: e.target.value })} />
                <input className="form-input" type="number" placeholder="Capacite" value={formData.capacite} onChange={(e) => setFormData({ ...formData, capacite: e.target.value })} />
                <input className="form-input" placeholder="Batiment" value={formData.batiment} onChange={(e) => setFormData({ ...formData, batiment: e.target.value })} />
                <input className="form-input" type="number" placeholder="Etage" value={formData.etage} onChange={(e) => setFormData({ ...formData, etage: e.target.value })} />
                <input className="form-input" placeholder="Equipements (separes par virgule)" value={formData.equipements} onChange={(e) => setFormData({ ...formData, equipements: e.target.value })} />
                <select className="form-input" value={formData.disponible ? 'true' : 'false'} onChange={(e) => setFormData({ ...formData, disponible: e.target.value === 'true' })}>
                  <option value="true">Disponible</option>
                  <option value="false">Indisponible</option>
                </select>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: '1rem' }}>
                <button className="btn btn-outline" onClick={() => setOpenDialog(false)}>Annuler</button>
                <button className="btn btn-primary" onClick={saveSalle}>Enregistrer</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Dialog for room reservation */}
      {openDemandeDialog && selectedSalle && (
        <div className="dialog-overlay" onClick={() => setOpenDemandeDialog(false)}>
          <div className="dialog" onClick={(e) => e.stopPropagation()}>
            <div className="dialog-content">
              <h3>Reserver la salle: {selectedSalle.nom}</h3>
              <div style={{ display: 'grid', gap: '0.75rem' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 'bold' }}>Date de la reunion</label>
                  <input 
                    className="form-input" 
                    type="date" 
                    value={demandeFormData.dateDemande} 
                    onChange={(e) => setDemandeFormData({ ...demandeFormData, dateDemande: e.target.value })} 
                  />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                  <div>
                    <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 'bold' }}>Heure debut</label>
                    <input 
                      className="form-input" 
                      type="time" 
                      value={demandeFormData.heureDebut} 
                      onChange={(e) => setDemandeFormData({ ...demandeFormData, heureDebut: e.target.value })} 
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 'bold' }}>Heure fin</label>
                    <input 
                      className="form-input" 
                      type="time" 
                      value={demandeFormData.heureFin} 
                      onChange={(e) => setDemandeFormData({ ...demandeFormData, heureFin: e.target.value })} 
                    />
                  </div>
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 'bold' }}>Motif de la reunion</label>
                  <textarea 
                    className="form-input" 
                    placeholder="Entrez le motif de la reunion..." 
                    value={demandeFormData.motif}
                    onChange={(e) => setDemandeFormData({ ...demandeFormData, motif: e.target.value })}
                    rows={3}
                  />
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: '1rem' }}>
                <button className="btn btn-outline" onClick={() => setOpenDemandeDialog(false)} disabled={checkingAvailability}>Annuler</button>
                <button className="btn btn-primary" onClick={saveReservation} disabled={checkingAvailability}>
                  {checkingAvailability ? 'Vérification...' : 'Réserver'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GestionSalles;
