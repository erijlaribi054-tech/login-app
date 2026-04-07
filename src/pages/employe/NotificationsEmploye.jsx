import React, { useEffect, useMemo, useState } from 'react';
import employeService from '../../services/employeService';
import { useAuthStore } from '../../store/authStore';

const formatDate = (value) => {
  if (!value) return '-';
  const date = new Date(value);
  return date.toLocaleString('fr-FR');
};

const typeLabel = (type) => {
  if (!type) return 'Info';
  if (type === 'DEMANDE_VALIDE') return 'Demande validée';
  if (type === 'DEMANDE_REFUSE') return 'Demande refusée';
  if (type === 'MESSAGE') return 'Notification';
  return type;
};

export const NotificationsEmploye = () => {
  const { utilisateur } = useAuthStore();
  const userId = utilisateur?.id;

  const [notifications, setNotifications] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchNotifications = async () => {
    if (!userId) return;
    try {
      setLoading(true);
      const data = await employeService.getNotifications(userId);
      const sorted = [...(data || [])].sort((a, b) => new Date(b.dateEnvoi || 0) - new Date(a.dateEnvoi || 0));
      setNotifications(sorted);
    } catch (err) {
      console.error(err);
      setError('Erreur lors du chargement de vos notifications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, [userId]);

  const filtered = useMemo(() => {
    return notifications.filter((n) =>
      (n.message || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (n.type || '').toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [notifications, searchTerm]);

  const unreadCount = filtered.filter((n) => !n.lu).length;

  const markOneRead = async (id) => {
    try {
      await employeService.markNotificationAsRead(id);
      await fetchNotifications();
    } catch {
      setError('Impossible de marquer cette notification comme lue');
    }
  };

  const markAllRead = async () => {
    const unreadIds = filtered.filter((n) => !n.lu).map((n) => n.id);
    if (!unreadIds.length) return;
    try {
      await employeService.markNotificationsAsRead(unreadIds);
      await fetchNotifications();
    } catch {
      setError('Impossible de marquer toutes les notifications');
    }
  };

  const deleteOne = async (id) => {
    try {
      await employeService.deleteNotification(id);
      await fetchNotifications();
    } catch {
      setError('Impossible de supprimer cette notification');
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Mes Notifications</h1>
        <p className="subtitle">Suivez l'état de vos demandes et les annonces de l'entreprise</p>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="card" style={{ marginBottom: '1rem', display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
        <input 
          className="form-input" 
          style={{ flex: 1 }} 
          placeholder="Rechercher une notification..." 
          value={searchTerm} 
          onChange={(e) => setSearchTerm(e.target.value)} 
        />
        <button className="btn btn-outline" onClick={markAllRead} disabled={unreadCount === 0}>
          Tout marquer lu
        </button>
      </div>

      <div className="card">
        <div style={{ marginBottom: '1rem', fontWeight: 'bold' }}>
          {unreadCount} notification(s) non lue(s)
        </div>
        {loading ? (
          <div className="loading-container">Chargement en cours...</div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2rem', color: '#6b7280' }}>
            Aucune notification pour le moment.
          </div>
        ) : (
          <div className="table-responsive">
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
                    <td>
                      <span className={`badge badge-${n.type === 'DEMANDE_VALIDE' ? 'success' : n.type === 'DEMANDE_REFUSE' ? 'danger' : 'info'}`}>
                        {typeLabel(n.type)}
                      </span>
                    </td>
                    <td>{n.message}</td>
                    <td>{formatDate(n.dateEnvoi)}</td>
                    <td>
                      <span className={n.lu ? 'status-read' : 'status-unread'}>
                        {n.lu ? 'Lue' : 'Non lue'}
                      </span>
                    </td>
                    <td style={{ display: 'flex', gap: 8 }}>
                      {!n.lu && (
                        <button className="btn btn-outline btn-sm" onClick={() => markOneRead(n.id)}>
                          Marquer lu
                        </button>
                      )}
                      <button className="btn btn-danger btn-sm" onClick={() => deleteOne(n.id)}>
                        Supprimer
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationsEmploye;
