import api from './api';

const adminService = {
  getStats: async () => {
    const response = await api.get('/stats');
    return response.data;
  },

  getUsers: async () => {
    const response = await api.get('/users/details');
    return response.data;
  },

  getChefs: async () => {
    const users = await adminService.getUsers();
    return users.filter((u) => (u.role || '').toUpperCase().includes('CHEF'));
  },

  createUser: async (userData) => {
    const payload = {
      nom: userData.nom,
      prenom: userData.prenom,
      email: userData.email,
      motDePasse: userData.motDePasse || 'password123',
      telephone: userData.telephone || '',
      equipe: userData.equipe || '',
      actif: userData.actif ?? true,
    };

    const response = await api.post('/users', payload);

    if (userData.role) {
      await api.put(`/users/${response.data.id}/role`, { role: userData.role });
    }

    return response.data;
  },

  updateUser: async (id, userData) => {
    const payload = {
      id,
      nom: userData.nom,
      prenom: userData.prenom,
      email: userData.email,
      telephone: userData.telephone || '',
      equipe: userData.equipe || '',
      actif: userData.actif ?? true,
      adresse: userData.adresse || null,
      dateNaissance: userData.dateNaissance || null,
    };

    const response = await api.put(`/users/${id}`, payload);

    if (userData.role) {
      await api.put(`/users/${id}/role`, { role: userData.role });
    }

    return response.data;
  },

  deleteUser: async (id) => {
    await api.delete(`/users/${id}`);
    return true;
  },

  getEquipes: async () => {
    const response = await api.get('/equipes');
    return response.data;
  },

  createEquipe: async (payload) => {
    const response = await api.post('/equipes', payload);
    return response.data;
  },

  updateEquipe: async (id, payload) => {
    const response = await api.put(`/equipes/${id}`, payload);
    return response.data;
  },

  deleteEquipe: async (id) => {
    await api.delete(`/equipes/${id}`);
    return true;
  },

  getSalles: async () => {
    const response = await api.get('/salles');
    return response.data;
  },

  createSalle: async (payload) => {
    const response = await api.post('/salles', payload);
    return response.data;
  },

  updateSalle: async (id, payload) => {
    const response = await api.put(`/salles/${id}`, payload);
    return response.data;
  },

  deleteSalle: async (id) => {
    await api.delete(`/salles/${id}`);
    return true;
  },

  getNotifications: async () => {
    const response = await api.get('/notifications');
    return response.data;
  },

  markNotificationAsRead: async (id) => {
    const response = await api.put(`/notifications/${id}/read`);
    return response.data;
  },

  markNotificationsAsRead: async (ids) => {
    const response = await api.put('/notifications/read-multiple', ids);
    return response.data;
  },

  deleteNotification: async (id) => {
    await api.delete(`/notifications/${id}`);
    return true;
  },

  /* --- Gestion des Salles (Bug Fix) --- */
  checkAvailability: async (salleId, date, heureDebut, heureFin) => {
    const response = await api.get('/planning/salle/check-disponibilite', {
      params: { salleId, date, heureDebut, heureFin }
    });
    return response.data;
  },

  getReservations: async (salleId, date) => {
    const response = await api.get('/planning/reservations', {
      params: { salleId, date }
    });
    return response.data;
  },

  createReservation: async (payload) => {
    const response = await api.post('/planning/reserver', payload);
    return response.data;
  },
};

export default adminService;
