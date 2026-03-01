import React, { useEffect, useMemo, useState } from 'react';
import adminService from '../../services/adminService';

export const GestionChefs = () => {
  const [chefs, setChefs] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchChefs = async () => {
    try {
      setLoading(true);
      const data = await adminService.getChefs();
      setChefs(data || []);
    } catch {
      setError('Erreur lors du chargement des chefs de projet');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchChefs();
  }, []);

  const filtered = useMemo(() => {
    return chefs.filter((c) => {
      const fullName = `${c.prenom || ''} ${c.nom || ''}`.toLowerCase();
      return (
        fullName.includes(searchTerm.toLowerCase()) ||
        (c.email || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (c.equipe || '').toLowerCase().includes(searchTerm.toLowerCase())
      );
    });
  }, [chefs, searchTerm]);

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Gestion des chefs de projet</h1>
        <p className="subtitle">Donnees en direct depuis la base</p>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="card" style={{ marginBottom: '1rem' }}>
        <input
          className="form-input"
          placeholder="Rechercher un chef..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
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
                <th>Equipe</th>
                <th>Statut</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((chef) => (
                <tr key={chef.id}>
                  <td>{`${chef.prenom || ''} ${chef.nom || ''}`.trim()}</td>
                  <td>{chef.email}</td>
                  <td>{chef.telephone || '-'}</td>
                  <td>{chef.equipe || '-'}</td>
                  <td>{chef.actif ? 'Actif' : 'Inactif'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default GestionChefs;
