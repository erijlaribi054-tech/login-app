import React, { useEffect, useMemo, useState } from 'react';
import adminService from '../../services/adminService';

const formatDate = (value) => {
  if (!value) return '-';
  const date = new Date(value);
  return date.toLocaleString('fr-FR');
};

const typeLabel = (type) => {
  if (!type) return 'Info';
  if (type === 'NEW_USER') return 'Nouvel utilisateur';
  return type;
};

export const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const data = await adminService.getNotifications();
      const sorted = [...(data || [])].sort((a, b) => new Date(b.dateEnvoi || 0) - new Date(a.dateEnvoi || 0));
      setNotifications(sorted);
    } catch {
      setError('Erreur lors du chargement des notifications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const filtered = useMemo(() => {
    return notifications.filter((n) =>
      (n.message || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (n.type || '').toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [notifications, searchTerm]);

  const unreadCount = filtered.filter((n) => !n.lu).length;

  const markOneRead = async (id) => {
    try {
      await adminService.markNotificationAsRead(id);
      await fetchNotifications();
    } catch {
      setError('Impossible de marquer cette notification comme lue');
    }
  };

  const markAllRead = async () => {
    const unreadIds = filtered.filter((n) => !n.lu).map((n) => n.id);
    if (!unreadIds.length) return;
    try {
      await adminService.markNotificationsAsRead(unreadIds);
      await fetchNotifications();
    } catch {
      setError('Impossible de marquer toutes les notifications');
    }
  };

  const deleteOne = async (id) => {
    try {
      await adminService.deleteNotification(id);
      await fetchNotifications();
    } catch {
      setError('Impossible de supprimer cette notification');
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Notifications</h1>
        <p className="subtitle">Notifications en direct depuis la base de donnees</p>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="card" style={{ marginBottom: '1rem', display: 'flex', gap: '0.75rem' }}>
        <input className="form-input" style={{ flex: 1 }} placeholder="Rechercher..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
        <button className="btn btn-outline" onClick={markAllRead}>Tout marquer lu</button>
      </div>

      <div className="card">
        <div style={{ marginBottom: '0.75rem' }}>{unreadCount} notification(s) non lue(s)</div>
        {loading ? (
          <div>Chargement...</div>
        ) : (
          <table className="data-table" style={{ width: '100%' }}>
            <thead>
              <tr>
                <th>Type</th>
                <th>Message</th>
                <th>Date</th>
                <th>Statut</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((n) => (
                <tr key={n.id} style={{ opacity: n.lu ? 0.7 : 1 }}>
                  <td>{typeLabel(n.type)}</td>
                  <td>{n.message}</td>
                  <td>{formatDate(n.dateEnvoi)}</td>
                  <td>{n.lu ? 'Lue' : 'Non lue'}</td>
                  <td style={{ display: 'flex', gap: 8 }}>
                    {!n.lu && <button className="btn btn-outline" onClick={() => markOneRead(n.id)}>Marquer lu</button>}
                    <button className="btn btn-danger" onClick={() => deleteOne(n.id)}>Supprimer</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default Notifications;
