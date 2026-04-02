# Plan de Corrections - Interface Chef de Projet

## Analyse des problèmes identifiés

### 1. Dashboard Chef - Statistiques à 0
- **Cause** : Le Chef n'a pas d'équipe définie, donc les stats de l'équipe sont vides
- **Solution** : Modifier le StatsController pour retourner les stats globales si pas d'équipe

### 2. Demandes à valider - "Unknown" et boutons manquants
- **Cause** : Les données utilisateur ne sont pas correctement liées
- **Solution** : Vérifier la structure des données et ajouter les boutons

### 3. Planning équipe - Noms statiques
- **Cause** : Données codées en dur dans le composant
- **Solution** : Appeler l'API pour récupérer les vrais utilisateurs

### 4. Gestion présence - Noms statiques
- **Cause** : Données codées en dur
- **Solution** : Utiliser les données dynamiques

---

## Fichiers à modifier

### Backend (Java)
1. **StatsController.java** - Ajouter endpoint pour stats globales du chef
2. **DemandeCongeController.java** - Vérifier les endpoints de validation
3. **DemandeTeletravailController.java** - Vérifier les endpoints de validation

### Frontend (React)
1. **src/pages/chef/DashboardChef.jsx** - Corriger le fetch des données
2. **src/pages/chef/DemandesAValider.jsx** - Ajouter boutons et corriger les noms
3. **src/pages/chef/PlanningEquipe.jsx** - Remplacer données statiques
4. **src/pages/chef/GestionPresence.jsx** - Remplacer données statiques
5. **src/services/chefService.js** - Ajouter les méthodes nécessaires

---

## Étapes de correction

### Étape 1 : Corriger le StatsController pour retourner les stats globales
- Ajouter endpoint `/api/stats/chef/{chefId}/global` qui retourne les stats de TOUS les employés

### Étape 2 : Corriger le DashboardChef
- Appeler le nouvel endpoint
- Gérer le cas où le chef n'a pas d'équipe

### Étape 3 : Corriger DemandesAValider
- Afficher les vrais noms
- Ajouter les boutons Accepter/Refuser

### Étape 4 : Corriger PlanningEquipe
- Charger les utilisateurs depuis l'API

### Étape 5 : Corriger GestionPresence
- Charger les utilisateurs depuis l'API

---

## Dépendances
- Aucune nouveau package requis
- Les endpoints API existants seront utilisés/étendus
