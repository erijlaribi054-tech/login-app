import api from './api';

const soldeService = {
  /**
   * Récupérer tous les soldes de l'utilisateur courant pour l'année en cours.
   * Retourne: [{ id, typeConge: { code, libelle }, annee, soldeAcquis, soldeUtilise, soldeRestant }]
   */
  getMesSoldes: async (userId) => {
    const response = await api.get(`/soldes-conge/user/${userId}`);
    return response.data;
  },

  /**
   * Récupérer le solde restant pour un type de congé spécifique.
   */
  getSoldeRestant: async (userId, typeCongeId) => {
    const response = await api.get(`/soldes-conge/user/${userId}/type/${typeCongeId}`);
    return response.data.soldeRestant;
  },

  /**
   * Initialiser les soldes pour un utilisateur (admin uniquement).
   */
  initialiserSoldes: async (userId) => {
    const response = await api.post(`/soldes-conge/user/${userId}/initialiser`);
    return response.data;
  },

  /**
   * Déclencher manuellement le calcul mensuel (admin uniquement).
   */
  calculerMensuel: async () => {
    const response = await api.post('/soldes-conge/calculer-mensuel');
    return response.data;
  },
};

export default soldeService;
