import api from './api';

const chefService = {
  // Get all employees managed by the chef (based on their equipe)
  getEquipeMembers: async (chefId) => {
    const response = await api.get(`/users/equipe/${chefId}`);
    return response.data;
  },

  // Get today's status for the chef's team
  getTodayStats: async (chefId) => {
    const response = await api.get(`/stats/chef/${chefId}/today`);
    return response.data;
  },

  // Get team request statistics (pending, validated, rejected counts)
  getTeamRequestStats: async (chefId) => {
    const response = await api.get(`/stats/chef/${chefId}/team-requests`);
    return response.data;
  },

  // Get pending requests by chef's team (CONGE)
  getPendingDemandesCongeByChef: async (chefId) => {
    const response = await api.get(`/demandes-conge/chef/${chefId}/pending`);
    return response.data;
  },

  // Get pending requests by chef's team (TELETRAVAIL)
  getPendingDemandesTeletravailByChef: async (chefId) => {
    const response = await api.get(`/demandes-teletravail/chef/${chefId}/pending`);
    return response.data;
  },

  // Get pending requests for the chef's team (combined)
  getPendingDemandes: async (chefId) => {
    // Get pending requests from both services
    const [congeResponse, teletravailResponse] = await Promise.all([
      api.get(`/demandes-conge/chef/${chefId}/pending`),
      api.get(`/demandes-teletravail/chef/${chefId}/pending`)
    ]);
    
    const demandesConge = congeResponse.data || [];
    const demandesTeletravail = teletravailResponse.data || [];
    
    return {
      conge: demandesConge,
      teletravail: demandesTeletravail,
      all: [...demandesConge, ...demandesTeletravail]
    };
  },

  // Get employees on leave today
  getEmployesEnConge: async () => {
    const response = await api.get('/demandes-conge/en-conge-aujourd-hui');
    return response.data;
  },

  // Get employees on remote work today
  getEmployesEnTeletravail: async () => {
    const response = await api.get('/demandes-teletravail/en-teletravail-aujourd-hui');
    return response.data;
  },

  // Get all users (for planning)
  getAllUsers: async () => {
    const response = await api.get('/users/details');
    return response.data;
  },

  // Get all employees for presence tracking
  getEmployeesWithPresence: async (chefId) => {
    const response = await api.get(`/stats/chef/${chefId}/today`);
    return response.data;
  },

  // Get all equipes
  getEquipes: async () => {
    const response = await api.get('/equipes');
    return response.data;
  },

  // Get all users grouped by equipe
  getUsersByEquipe: async () => {
    const response = await api.get('/users/by-equipe');
    return response.data;
  },

  // Get all employees (for planning)
  getEmployees: async () => {
    const response = await api.get('/stats/employees');
    return response.data;
  },

  // Approve a leave request
  approveConge: async (id, commentaire = 'Validée') => {
    const response = await api.put(`/demandes-conge/${id}/valider`, { commentaire });
    return response.data;
  },

  // Reject a leave request
  rejectConge: async (id, commentaire) => {
    const response = await api.put(`/demandes-conge/${id}/refuser`, { commentaire });
    return response.data;
  },

  // Cancel a leave request
  cancelConge: async (id) => {
    const response = await api.put(`/demandes-conge/${id}/annuler`);
    return response.data;
  },

  // Approve a telework request
  approveTeletravail: async (id, commentaire = 'Validée') => {
    const response = await api.put(`/demandes-teletravail/${id}/valider`, { commentaire });
    return response.data;
  },

  // Reject a telework request
  rejectTeletravail: async (id, commentaire) => {
    const response = await api.put(`/demandes-teletravail/${id}/refuser`, { commentaire });
    return response.data;
  },

  // Cancel a telework request
  cancelTeletravail: async (id) => {
    const response = await api.put(`/demandes-teletravail/${id}/annuler`);
    return response.data;
  },

  // --- Notifications ---
  getNotifications: async (userId) => {
    const response = await api.get(`/notifications/user/${userId}`);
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
};

export default chefService;
