import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import blueTheme from './theme';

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

// Pages Chef
import { DashboardChef } from './pages/chef/DashboardChef';
import { DemandesAValider } from './pages/chef/DemandesAValider';
import { PlanningEquipe } from './pages/chef/PlanningEquipe';
import { GestionPresence } from './pages/chef/GestionPresence';
import { CalendrierEquipe } from './pages/chef/CalendrierEquipe';

// Pages Admin
import { DashboardAdmin } from './pages/admin/DashboardAdmin';
import { GestionUtilisateurs } from './pages/admin/GestionUtilisateurs';
import { GestionChefs } from './pages/admin/GestionChefs';
import { GestionEquipes } from './pages/admin/GestionEquipes';
import { GestionSalles } from './pages/admin/GestionSalles';
import { Notifications } from './pages/admin/Notifications';
import { Statistiques } from './pages/admin/Statistiques';

function App() {
  return (
    <ThemeProvider theme={blueTheme}>
      <CssBaseline />
      <BrowserRouter>
        <Routes>
        {/* Page de connexion - accessible sans authentification */}
        <Route path="/login" element={<Login />} />
        
        {/* Page d'inscription - accessible sans authentification */}
        <Route path="/inscription" element={<Inscription />} />
        
        {/* Routes Employé - accessibles uniquement aux EMPLOYE */}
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
          <Route path="mon-profil" element={<MonProfil />} />
          <Route path="mon-planning" element={<MonPlanning />} />
        </Route>
        
        {/* Routes Chef de Projet - accessibles uniquement aux CHEF */}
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
          <Route path="demandes-a-valider" element={<DemandesAValider />} />
          <Route path="planning-equipe" element={<PlanningEquipe />} />
          <Route path="gestion-presence" element={<GestionPresence />} />
          <Route path="calendrier-equipe" element={<CalendrierEquipe />} />
        </Route>
        
        {/* Routes Administrateur - accessibles uniquement aux ADMIN */}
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
          <Route path="gestion-equipes" element={<GestionEquipes />} />
          <Route path="gestion-salles" element={<GestionSalles />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="statistiques" element={<Statistiques />} />
        </Route>
        
        {/* Redirection par défaut */}
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
