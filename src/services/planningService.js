import api from './api';

const planningService = {
  /**
   * Récupère le planning consolidé pour un mois spécifique
   * @param {number} year 
   * @param {number} month (1-12)
   */
  getMonthlyPlanning: async (year, month) => {
    const response = await api.get('/planning/mois', {
      params: { year, month }
    });
    return response.data;
  },

  /**
   * Récupère la disponibilité du bureau pour une date donnée
   * @param {string} date (ISO yyyy-MM-dd)
   */
  getBureauDispo: async (date) => {
    const response = await api.get('/planning/bureau/disponibilite', {
      params: { date }
    });
    return response.data;
  }
};

export default planningService;
