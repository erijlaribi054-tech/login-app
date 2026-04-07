import api from './api';

const employeService = {
  getDashboardStats: async (userId) => {
    const response = await api.get(`/stats/employe/${userId}/dashboard`);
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

export default employeService;
