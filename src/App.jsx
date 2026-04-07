import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import theme from './theme';

// Store
import { useAuthStore } from './store/authStore';

// Components
import { ProtectedRoute } from './components/ProtectedRoute';

// Layouts
import { LayoutEmploye } from './layouts/LayoutEmploye';
import { LayoutChef } from './layouts/LayoutChef';
import { LayoutAdmin } from './layouts/LayoutAdmin';

// Pages Auth
import { Login } from './pages/auth/Login';
import { Inscription } from './pages/auth/Inscription';

// Pages Employé
import { DashboardEmploye } from './pages/employe/DashboardEmploye';
import { NouvelleDemandeConge } from './pages/employe/NouvelleDemandeConge';
import { NouvelleDemandeTeletravail } from './pages/employe/NouvelleDemandeTeletravail';
import { MesDemandes } from './pages/employe/MesDemandes';
import { MesSoldes } from './pages/employe/MesSoldes';
import { MonProfil } from './pages/employe/MonProfil';
import MonPlanning from './pages/employe/MonPlanning';
import { NotificationsEmploye } from './pages/employe/NotificationsEmploye';

// Pages Chef
import { DashboardChef } from './pages/chef/DashboardChef';
import { DemandesAValider as DemandesAValiderChef } from './pages/chef/DemandesAValider';
import { TeamPlanning } from './pages/shared/TeamPlanning';
import { GestionPresence } from './pages/chef/GestionPresence';
import { CalendrierEquipe } from './pages/chef/CalendrierEquipe';
import { NotificationsChef } from './pages/chef/NotificationsChef';

// Pages Admin
import { DashboardAdmin } from './pages/admin/DashboardAdmin';
import { GestionUtilisateurs } from './pages/admin/GestionUtilisateurs';
import { GestionChefs } from './pages/admin/GestionChefs';
import { GestionEquipes } from './pages/admin/GestionEquipes';
import { GestionSalles } from './pages/admin/GestionSalles';
import { Notifications as NotificationsAdmin } from './pages/admin/Notifications';
import { Statistiques as StatistiquesAdmin } from './pages/admin/Statistiques';
import { ConfigurationApp } from './pages/admin/ConfigurationApp';
import { DemandesAValiderAdmin } from './pages/admin/DemandesAValiderAdmin';

import Logo from './components/common/Logo';

export const App = () => {
  const [isAppReady, setIsAppReady] = React.useState(false);
  const { _hasHydrated } = useAuthStore();

  React.useEffect(() => {
    console.log("🚀 L'application Fondative s'initialise...");
    // Simulation d'un chargement premium
    const timer = setTimeout(() => {
      setIsAppReady(true);
    }, 1200);
    return () => clearTimeout(timer);
  }, []);

  // On attend que l'app soit prête ET que le store soit hydraté
  if (!isAppReady || !_hasHydrated) {
    return (
      <div className="premium-loader animate-fade-in" style={{ 
        position: 'fixed', inset: 0, 
        background: 'var(--color-secondary-dark)', 
        zIndex: 9999, display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center' 
      }}>
        <div style={{ transform: 'scale(1.5)', marginBottom: '60px' }}>
          <Logo size={100} showText={true} textColor="white" />
        </div>
        <div className="loader-dots">
          <span></span><span></span><span></span>
        </div>
        <p style={{ color: 'white', marginTop: '20px', letterSpacing: '0.1em', opacity: 0.7, fontSize: '0.8rem' }}>CHARGEMENT SÉCURISÉ</p>
      </div>
    );
  }

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/inscription" element={<Inscription />} />
          
          <Route path="/" element={<Navigate to="/login" replace />} />

          {/* Routes Administrateur */}
          <Route 
            path="/admin" 
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <LayoutAdmin />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="dashboard" element={<DashboardAdmin />} />
            <Route path="gestion-utilisateurs" element={<GestionUtilisateurs />} />
            <Route path="gestion-chefs" element={<GestionChefs />} />
            <Route path="demandes-a-valider" element={<DemandesAValiderAdmin />} />
            <Route path="gestion-equipes" element={<GestionEquipes />} />
            <Route path="gestion-salles" element={<GestionSalles />} />
            <Route path="statistiques" element={<StatistiquesAdmin />} />
            <Route path="notifications" element={<NotificationsAdmin />} />
            <Route path="configuration" element={<ConfigurationApp />} />
          </Route>

          {/* Routes Chef de Projet */}
          <Route 
            path="/chef" 
            element={
              <ProtectedRoute allowedRoles={['CHEF']}>
                <LayoutChef />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/chef/dashboard" replace />} />
            <Route path="dashboard" element={<DashboardChef />} />
            <Route path="demandes-a-valider" element={<DemandesAValiderChef />} />
            <Route path="planning-equipe" element={<TeamPlanning />} />
            <Route path="gestion-presence" element={<GestionPresence />} />
            <Route path="calendrier-equipe" element={<CalendrierEquipe />} />
            <Route path="notifications" element={<NotificationsChef />} />
          </Route>

          {/* Routes Employé */}
          <Route 
            path="/employe" 
            element={
              <ProtectedRoute allowedRoles={['EMPLOYE']}>
                <LayoutEmploye />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/employe/dashboard" replace />} />
            <Route path="dashboard" element={<DashboardEmploye />} />
            <Route path="nouvelle-demande-conge" element={<NouvelleDemandeConge />} />
            <Route path="nouvelle-demande-teletravail" element={<NouvelleDemandeTeletravail />} />
            <Route path="mes-demandes" element={<MesDemandes />} />
            <Route path="mes-soldes" element={<MesSoldes />} />
            <Route path="mon-planning" element={<MonPlanning />} />
            <Route path="mon-profil" element={<MonProfil />} />
            <Route path="notifications" element={<NotificationsEmploye />} />
          </Route>

          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
};

export default App;
