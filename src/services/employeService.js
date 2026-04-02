import api from './api';

const employeService = {
  getDashboardStats: async (userId) => {
    const response = await api.get(`/stats/employe/${userId}/dashboard`);
    return response.data;
  },
};

export default employeService;
