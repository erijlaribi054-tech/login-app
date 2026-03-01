import React, { useEffect, useMemo, useState } from 'react';
import adminService from '../../services/adminService';

export const GestionEquipes = () => {
  const [equipes, setEquipes] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [openDialog, setOpenDialog] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formData, setFormData] = useState({ nom: '', description: '', chef: '', active: true });

  const fetchEquipes = async () => {
    try {
      setLoading(true);
      console.log('Fetching equipes...');
      const data = await adminService.getEquipes();
      console.log('Equipes data:', data);
      setEquipes(data || []);
      setError('');
    } catch (err) {
      console.error('Error fetching equipes:', err);
      setError('Erreur lors du chargement des equipes: ' + (err.message || 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEquipes();
  }, []);

  const filtered = useMemo(() => {
    return equipes.filter((e) =>
      (e.nom || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (e.chef || '').toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [equipes, searchTerm]);

  const openForCreate = () => {
    setEditing(null);
    setFormData({ nom: '', description: '', chef: '', active: true });
    setOpenDialog(true);
  };

  const openForEdit = (equipe) => {
    setEditing(equipe);
    setFormData({
      nom: equipe.nom || '',
      description: equipe.description || '',
      chef: equipe.chef || '',
      active: equipe.active ?? true,
    });
    setOpenDialog(true);
  };

  const saveEquipe = async () => {
    try {
      if (editing) {
        await adminService.updateEquipe(editing.id, formData);
      } else {
        await adminService.createEquipe(formData);
      }
      setOpenDialog(false);
      await fetchEquipes();
    } catch (err) {
      console.error('Error saving equipe:', err);
      setError('Impossible de sauvegarder cette equipe: ' + (err.message || 'Unknown error'));
    }
  };

  const deleteEquipe = async (id) => {
    if (!window.confirm('Supprimer cette equipe ?')) return;
    try {
      await adminService.deleteEquipe(id);
      await fetchEquipes();
    } catch {
      setError('Impossible de supprimer cette equipe');
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Gestion des equipes</h1>
        <p className="subtitle">Gestion d'equipe connectee a la base</p>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="card" style={{ marginBottom: '1rem', display: 'flex', gap: '0.75rem' }}>
        <input
          className="form-input"
          style={{ flex: 1 }}
          placeholder="Rechercher une equipe..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <button className="btn btn-primary" onClick={openForCreate}>Nouvelle equipe</button>
      </div>

      <div className="card">
        {loading ? (
          <div>Chargement...</div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2rem' }}>
            <p>Aucune equipe trouvee</p>
            <button className="btn btn-primary" onClick={openForCreate}>Creer une equipe</button>
          </div>
        ) : (
          <table className="data-table" style={{ width: '100%' }}>
            <thead>
              <tr>
                <th>Nom</th>
                <th>Chef</th>
                <th>Description</th>
                <th>Statut</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((e) => (
                <tr key={e.id}>
                  <td>{e.nom}</td>
                  <td>{e.chef || '-'}</td>
                  <td>{e.description || '-'}</td>
                  <td>{e.active ? 'Active' : 'Inactive'}</td>
                  <td style={{ display: 'flex', gap: 8 }}>
                    <button className="btn btn-outline" onClick={() => openForEdit(e)}>Modifier</button>
                    <button className="btn btn-danger" onClick={() => deleteEquipe(e.id)}>Supprimer</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {openDialog && (
        <div className="dialog-overlay" onClick={() => setOpenDialog(false)}>
          <div className="dialog" onClick={(e) => e.stopPropagation()}>
            <div className="dialog-content">
              <h3>{editing ? 'Modifier equipe' : 'Creer equipe'}</h3>
              <div style={{ display: 'grid', gap: '0.75rem' }}>
                <input className="form-input" placeholder="Nom" value={formData.nom} onChange={(e) => setFormData({ ...formData, nom: e.target.value })} />
                <input className="form-input" placeholder="Chef" value={formData.chef} onChange={(e) => setFormData({ ...formData, chef: e.target.value })} />
                <input className="form-input" placeholder="Description" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} />
                <select className="form-input" value={formData.active ? 'true' : 'false'} onChange={(e) => setFormData({ ...formData, active: e.target.value === 'true' })}>
                  <option value="true">Active</option>
                  <option value="false">Inactive</option>
                </select>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: '1rem' }}>
                <button className="btn btn-outline" onClick={() => setOpenDialog(false)}>Annuler</button>
                <button className="btn btn-primary" onClick={saveEquipe}>Enregistrer</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GestionEquipes;
