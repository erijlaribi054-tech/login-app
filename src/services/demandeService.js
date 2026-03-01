import api from './api';

// Demande Congé Service
export const demandeCongeService = {
  getAll: () => api.get('/demandes-conge'),
  
  getById: (id) => api.get(`/demandes-conge/${id}`),
  
  getByUser: (userId) => api.get(`/demandes-conge/utilisateur/${userId}`),
  
  getByStatus: (statut) => api.get(`/demandes-conge/statut/${statut}`),
  
  getPending: () => api.get('/demandes-conge/pending'),
  
  create: (userId, payload) => api.post(`/demandes-conge/utilisateur/${userId}`, payload),
  
  approve: (id, commentaire = 'Validee') => api.put(`/demandes-conge/${id}/valider`, { commentaire }),
  
  reject: (id, commentaire) => api.put(`/demandes-conge/${id}/refuser`, { commentaire }),
  
  cancel: (id) => api.put(`/demandes-conge/${id}/annuler`),
  
  delete: (id) => api.delete(`/demandes-conge/${id}`),
};

// Demande Télétravail Service
export const demandeTeletravailService = {
  getAll: () => api.get('/demandes-teletravail'),
  
  getById: (id) => api.get(`/demandes-teletravail/${id}`),
  
  getByUser: (userId) => api.get(`/demandes-teletravail/utilisateur/${userId}`),
  
  getByStatus: (statut) => api.get(`/demandes-teletravail/statut/${statut}`),
  
  getPending: () => api.get('/demandes-teletravail/pending'),
  
  // ✅ CORRIGÉ: Extraire userId correctement
  create: (userId, demande) => api.post(`/demandes-teletravail/utilisateur/${userId}`, demande),
  
  approve: (id, commentaire = 'Validee') => api.put(`/demandes-teletravail/${id}/valider`, { commentaire }),
  
  reject: (id, commentaire) => api.put(`/demandes-teletravail/${id}/refuser`, { commentaire }),
  
  cancel: (id) => api.put(`/demandes-teletravail/${id}/annuler`),
  
  delete: (id) => api.delete(`/demandes-teletravail/${id}`),
};

// Generic Demande Service (for combined requests)
export const demandeService = {
  getAll: () => api.get('/demandes'),
  
  getById: (id) => api.get(`/demandes/${id}`),
  
  getByUser: (userId) => api.get(`/demandes/utilisateur/${userId}`),
  
  getByStatus: (statut) => api.get(`/demandes/statut/${statut}`),
  
  getPending: () => api.get('/demandes/pending'),
  
  getStatistics: () => api.get('/demandes/statistics'),
  
  getByDateRange: (start, end) => api.get('/demandes/date-range', { params: { start, end } }),
};

export const typeCongeService = {
  getAll: () => api.get('/types-conge'),
  getActive: () => api.get('/types-conge/active'),
};

export default {
  demandeConge: demandeCongeService,
  demandeTeletravail: demandeTeletravailService,
  demande: demandeService,
  typeConge: typeCongeService,
};
