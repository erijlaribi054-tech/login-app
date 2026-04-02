import api from './api';

// Planning Service
export const planningService = {
  // Generer le planning du mois en cours
  generatePlanning: () => api.post('/planning/generer'),
  
  // Generer le planning pour un mois specifique
  generatePlanningForMonth: (annee, mois) => api.post(`/planning/generer/${annee}/${mois}`),
  
  // Recuperer le planning du mois en cours pour un utilisateur
  getPlanningMoisEnCours: (userId) => api.get(`/planning/utilisateur/${userId}/mois-courant`),
  
  // Recuperer le planning d un utilisateur pour un mois specifique
  getPlanningUtilisateur: (userId, annee, mois) => api.get(`/planning/utilisateur/${userId}/${annee}/${mois}`),
  
  // Recuperer le planning d une equipe
  getPlanningEquipe: (equipe, annee, mois) => api.get(`/planning/equipe/${equipe}/${annee}/${mois}`),
  
  // Recuperer les statistiques du mois
  getStatistiques: (userId, annee, mois) => api.get(`/planning/utilisateur/${userId}/statistiques/${annee}/${mois}`),
  
  // Recuperer les jours de teletravail de l equipe
  getJoursTeletravailEquipe: (equipe, annee, mois) => api.get(`/planning/equipe/${equipe}/jours-teletravail/${annee}/${mois}`),
};

export default planningService;
