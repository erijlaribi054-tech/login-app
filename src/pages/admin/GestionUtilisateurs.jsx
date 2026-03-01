import React, { useEffect, useMemo, useState } from 'react';
import adminService from '../../services/adminService';

const ROLE_OPTIONS = ['EMPLOYE', 'CHEF_DE_PROJET', 'ADMINISTRATEUR'];

const roleLabel = (role) => {
  if (!role) return 'Employe';
  if (role === 'CHEF_DE_PROJET') return 'Chef de projet';
  if (role === 'ADMINISTRATEUR') return 'Admin';
  return 'Employe';
};

export const GestionUtilisateurs = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [openDialog, setOpenDialog] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  const [formData, setFormData] = useState({
    nom: '',
    prenom: '',
    email: '',
    telephone: '',
    equipe: '',
    role: 'EMPLOYE',
    actif: true,
  });

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const data = await adminService.getUsers();
      setUsers(data || []);
    } catch {
      setError('Erreur lors du chargement des utilisateurs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const fullName = `${u.prenom || ''} ${u.nom || ''}`.toLowerCase();
      return (
        fullName.includes(searchTerm.toLowerCase()) ||
        (u.email || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (u.equipe || '').toLowerCase().includes(searchTerm.toLowerCase())
      );
    });
  }, [users, searchTerm]);

  const openForCreate = () => {
    setEditingUser(null);
    setFormData({ nom: '', prenom: '', email: '', telephone: '', equipe: '', role: 'EMPLOYE', actif: true });
    setOpenDialog(true);
  };

  const openForEdit = (user) => {
    setEditingUser(user);
    setFormData({
      nom: user.nom || '',
      prenom: user.prenom || '',
      email: user.email || '',
      telephone: user.telephone || '',
      equipe: user.equipe || '',
      role: user.role || 'EMPLOYE',
      actif: user.actif ?? true,
    });
    setOpenDialog(true);
  };

  const saveUser = async () => {
    try {
      if (editingUser) {
        await adminService.updateUser(editingUser.id, formData);
      } else {
        await adminService.createUser({ ...formData, motDePasse: 'password123' });
      }
      setOpenDialog(false);
      await fetchUsers();
    } catch {
      setError('Impossible de sauvegarder cet utilisateur');
    }
  };

  const deleteUser = async (id) => {
    if (!window.confirm('Supprimer cet utilisateur ?')) return;
    try {
      await adminService.deleteUser(id);
      await fetchUsers();
    } catch {
      setError('Impossible de supprimer cet utilisateur');
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Gestion des utilisateurs</h1>
        <p className="subtitle">Donnees en direct depuis la base</p>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="card" style={{ marginBottom: '1rem' }}>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <input
            className="form-input"
            style={{ flex: 1, minWidth: 240 }}
            placeholder="Rechercher nom, email, equipe..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <button className="btn btn-primary" onClick={openForCreate}>Nouvel utilisateur</button>
        </div>
      </div>

      <div className="card">
        {loading ? (
          <div>Chargement...</div>
        ) : (
          <table className="data-table" style={{ width: '100%' }}>
            <thead>
              <tr>
                <th>Nom</th>
                <th>Email</th>
                <th>Telephone</th>
                <th>Role</th>
                <th>Equipe</th>
                <th>Statut</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((u) => (
                <tr key={u.id}>
                  <td>{`${u.prenom || ''} ${u.nom || ''}`.trim()}</td>
                  <td>{u.email}</td>
                  <td>{u.telephone || '-'}</td>
                  <td>{roleLabel(u.role)}</td>
                  <td>{u.equipe || '-'}</td>
                  <td>{u.actif ? 'Actif' : 'Inactif'}</td>
                  <td style={{ display: 'flex', gap: 8 }}>
                    <button className="btn btn-outline" onClick={() => openForEdit(u)}>Modifier</button>
                    <button className="btn btn-danger" onClick={() => deleteUser(u.id)}>Supprimer</button>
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
              <h3>{editingUser ? 'Modifier utilisateur' : 'Creer utilisateur'}</h3>
              <div className="form-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <input className="form-input" placeholder="Nom" value={formData.nom} onChange={(e) => setFormData({ ...formData, nom: e.target.value })} />
                <input className="form-input" placeholder="Prenom" value={formData.prenom} onChange={(e) => setFormData({ ...formData, prenom: e.target.value })} />
                <input className="form-input" placeholder="Email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
                <input className="form-input" placeholder="Telephone" value={formData.telephone} onChange={(e) => setFormData({ ...formData, telephone: e.target.value })} />
                <input className="form-input" placeholder="Equipe" value={formData.equipe} onChange={(e) => setFormData({ ...formData, equipe: e.target.value })} />
                <select className="form-input" value={formData.role} onChange={(e) => setFormData({ ...formData, role: e.target.value })}>
                  {ROLE_OPTIONS.map((r) => <option key={r} value={r}>{roleLabel(r)}</option>)}
                </select>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: '1rem' }}>
                <button className="btn btn-outline" onClick={() => setOpenDialog(false)}>Annuler</button>
                <button className="btn btn-primary" onClick={saveUser}>Enregistrer</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GestionUtilisateurs;
