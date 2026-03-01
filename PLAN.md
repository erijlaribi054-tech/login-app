# Plan - Application de Gestion des Congés et Télétravail

## 1. Structure des 3 Interfaces

### 📱 INTERFACE EMPLOYÉ (Employe)
**Dossier:** `src/pages/employe/`
**Layout:** `src/layouts/LayoutEmploye.jsx`

| Page | Fichier | Description |
|------|---------|-------------|
| Dashboard | `DashboardEmploye.jsx` | Accueil avec statistiques rapides |
| Nouvelle demande congés | `NouvelleDemandeConge.jsx` | Formulaire 4 étapes pour demander un congé |
| Nouvelle demande télétravail | `NouvelleDemandeTeletravail.jsx` | Formulaire pour demander télétravail |
| Mes demandes | `MesDemandes.jsx` | Tableau de toutes vos demandes |
| Mes soldes | `MesSoldes.jsx` | Visualisation des soldes congés/RTT/télétravail |
| Mon profil | `MonProfil.jsx` | Informations personnelles et chef |

### 👔 INTERFACE CHEF DE PROJET (Chef)
**Dossier:** `src/pages/chef/`
**Layout:** `src/layouts/LayoutChef.jsx`

| Page | Fichier | Description |
|------|---------|-------------|
| Dashboard | `DashboardChef.jsx` | Vue d'ensemble de l'équipe |
| Demandes à valider | `DemandesAValider.jsx` | Valider/refuser demandes employés |
| Planning équipe | `PlanningEquipe.jsx` | Calendrier télétravail/présentiel par équipe |
| Gestion présence | `GestionPresence.jsx` | Contrôler qui est en télétravail/bureau |
| Calendrier équipe | `CalendrierEquipe.jsx` | Calendrier visuel équipe |

### ⚙️ INTERFACE ADMINISTRATEUR (Admin)
**Dossier:** `src/pages/admin/`
**Layout:** `src/layouts/LayoutAdmin.jsx`

| Page | Fichier | Description |
|------|---------|-------------|
| Dashboard | `DashboardAdmin.jsx` | Statistiques globales |
| Gestion utilisateurs | `GestionUtilisateurs.jsx` | Créer/modifier employées |
| Gestion chefs | `GestionChefs.jsx` | Gérer les chefs de projet |
| Gestion équipes | `GestionEquipes.jsx` | Créer et gérer les équipes |
| Gestion salles | `GestionSalles.jsx` | Gérer les salles de réunion |
| Notifications | `Notifications.jsx` | Envoyer des notifications |
| Statistiques | `Statistiques.jsx` | Rapports et statistiques |

---

## 2. Structure des dossiers

```
src/
├── App.jsx                      # Routing principal
├── main.jsx                     # Point d'entrée
├── layouts/                     # Layouts (sidebar + header)
│   ├── LayoutEmploye.jsx
│   ├── LayoutChef.jsx
│   └── LayoutAdmin.jsx
├── pages/
│   ├── auth/
│   │   └── Login.jsx           # Page de connexion
│   ├── employe/
│   │   ├── DashboardEmploye.jsx
│   │   ├── NouvelleDemandeConge.jsx
│   │   ├── NouvelleDemandeTeletravail.jsx
│   │   ├── MesDemandes.jsx
│   │   ├── MesSoldes.jsx
│   │   └── MonProfil.jsx
│   ├── chef/
│   │   ├── DashboardChef.jsx
│   │   ├── DemandesAValider.jsx
│   │   ├── PlanningEquipe.jsx
│   │   ├── GestionPresence.jsx
│   │   └── CalendrierEquipe.jsx
│   └── admin/
│       ├── DashboardAdmin.jsx
│       ├── GestionUtilisateurs.jsx
│       ├── GestionChefs.jsx
│       ├── GestionEquipes.jsx
│       ├── GestionSalles.jsx
│       ├── Notifications.jsx
│       └── Statistiques.jsx
├── components/
│   └── layout/
│       ├── Header.jsx
│       ├── SidebarEmploye.jsx
│       ├── SidebarChef.jsx
│       └── SidebarAdmin.jsx
├── services/                   # Appels API (pour backend)
├── store/                       # Gestion état (Zustand)
└── types/                       # Types TypeScript
```

---

## 3. Routing (App.jsx)

Routes à créer:
- `/login` → Login
- `/employe/*` → LayoutEmploye + pages employe
- `/chef/*` → LayoutChef + pages chef
- `/admin/*` → LayoutAdmin + pages admin

---

## 4. Étapes de mise en œuvre

### Étape 1: Configuration routing (App.jsx)
- [ ] Configurer React Router
- [ ] Créer les layouts avec sidebar
- [ ] Connecter les pages

### Étape 2: Interface Employé
- [ ] Améliorer DashboardEmploye
- [ ] Améliorer MonProfil
- [ ] Vérifier les formulaires existants

### Étape 3: Interface Chef
- [ ] Créer LayoutChef
- [ ] Créer DashboardChef
- [ ] Créer DemandesAValider
- [ ] Créer PlanningEquipe
- [ ] Créer GestionPresence
- [ ] Créer CalendrierEquipe

### Étape 4: Interface Admin
- [ ] Créer LayoutAdmin
- [ ] Créer DashboardAdmin
- [ ] Créer GestionUtilisateurs
- [ ] Créer GestionChefs
- [ ] Créer GestionEquipes
- [ ] Créer GestionSalles
- [ ] Créer Notifications
- [ ] Créer Statistiques

---

## 5. Comment ça marche avec le backend

Les services API sont dans `src/services/`. Exemples:
- `authService.js` - Connexion
- `employeService.js` - Demandes employé
- `chefService.js` - Gestion équipe
- `adminService.js` - Administration

Chaque page appelle ces services pour communiquer avec le backend.
