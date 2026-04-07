import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

/**
 * Composant de protection des routes par authentification et rôle.
 * Garantit que l'utilisateur est connecté et possède le rôle requis.
 */
export const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const location = useLocation();
  const { utilisateur, isAuthenticated } = useAuthStore();

  console.log(`[ProtectedRoute] Vérification: ${location.pathname}`, { 
    isAuthenticated, 
    role: utilisateur?.role,
    allowed: allowedRoles 
  });

  // 1. Non authentifié -> Login
  if (!isAuthenticated || !utilisateur) {
    console.warn(`[ProtectedRoute] Accès refusé: non authentifié. Redirection vers /login`);
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // 2. Récupération du rôle (normalisé en majuscules)
  const userRole = (utilisateur.role || '').toString().toUpperCase();

  // 3. Vérification des permissions si des rôles sont spécifiés
  if (allowedRoles.length > 0) {
    const upperAllowedRoles = allowedRoles.map(r => r.toUpperCase());
    const hasPermission = upperAllowedRoles.includes(userRole);
    
    if (!hasPermission) {
      console.error(`[ProtectedRoute] Permission insuffisante: ${userRole} n'est pas dans ${upperAllowedRoles}`);
      
      // Redirection intelligente vers le dashboard approprié au lieu de "EMPLOYE" par défaut
      if (userRole === 'ADMIN') return <Navigate to="/admin/dashboard" replace />;
      if (userRole === 'CHEF' || userRole === 'MANAGER') return <Navigate to="/chef/dashboard" replace />;
      if (userRole === 'EMPLOYE' || userRole === 'USER') return <Navigate to="/employe/dashboard" replace />;
      
      // Si le rôle n'est toujours pas identifié, on sécurise en retournant au login
      console.error(`[ProtectedRoute] Rôle inconnu ou non valide. Déconnexion par sécurité.`);
      return <Navigate to="/login" replace />;
    }
  }

  // Tout est OK
  return children;
};

export default ProtectedRoute;
