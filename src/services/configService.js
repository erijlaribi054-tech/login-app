import api from './api';

const configService = {
  /**
   * Récupérer la configuration globale de l'application.
   * Retourne: { maxJoursTeletravailSemaine, nbPlacesPresentiel, joursAcquisParMoisCP, joursRttAnnuel, ... }
   */
  getConfiguration: async () => {
    const response = await api.get('/configuration');
    return response.data;
  },

  /**
   * Mettre à jour la configuration (admin uniquement).
   */
  updateConfiguration: async (config) => {
    const response = await api.put('/configuration', config);
    return response.data;
  },
};

export default configService;
