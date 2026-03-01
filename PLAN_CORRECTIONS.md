# Plan de Corrections et Améliorations - Application Gestion Congés

## Analyse de l'Existant

### ✅ Déjà Implémenté (Backend)
- Entités: User, Role, Demande, DemandeConge, DemandeTeletravail, TypeConge, Notification, Salle, Reservation
- Controllers REST pour toutes les entités
- Services avec logique métier
- DataInitializer avec données de test
- Rôles: ADMIN, CHEF_DE_PROJET, EMPLOYE

### ✅ Déjà Implémenté (Frontend)
- Routing complet avec protection des routes par rôle
- Layouts pour Employé, Chef, Admin
- Pages: Login, Inscription, Dashboard, Demandes, Soldes, Profil
- Services API connectés au backend

### ❌ Points à Corriger / Ajouter

## 1. Gestion des Soldes de Congés (Backend)

### Problèmes Identifiés:
- ❌ Pas de gestion des soldes (SoldeCongé)
- ❌ Pas de reset automatique au 1er janvier
- ❌ Pas de calcul mensuel pour congés payés
- ❌ Solde pas diminué après validation

### Corrections à faire:
```
Nouvelles entités à créer:
- SoldeConge (solde par utilisateur et type de congés)
- SoldeService (calcul, reset annuel, accumulation mensuelle)

Entités à modifier:
- DemandeConge: ajouter champ 'duree' pour stockage
- User: ajouter relation vers SoldeConge
```

## 2. Module Télétravail - Répartition Aléatoire

### Problèmes Identifiés:
- ❌ Pas d'algorithme de répartition mensuelle
- ❌ Pas de gestion des postes limités (10 bureaux)
- ❌ Pas de changement automatique par mois

### Corrections à faire:
```
Nouvelles entités:
- TeletravailSchedule (planning mensuel)
- TeletravailConfig (configuration: nb postes, jours max)

Nouveaux Services:
- TeletravailService: génération planning mensuel aléatoire
- EquilibrageService: rotation équitable par équipe
```

## 3. Validation Hiérarchique

### Problèmes Identifiés:
- ❌ Pas de validation par chef → directeur → admin
- ❌ Pas de distinction VALIDEE_PAR pour suivi

### Corrections à faire:
```
Modifications:
- Demande: ajouter champ 'valideurId', 'dateValidation', 'historique'
- Workflow: employé → chef → directeur → admin (selon le demandeur)
```

## 4. Types de Congés - Spécifications

### Types à implémenter:
| Type | Code | Solde Initial | Reset |规则 |
|------|------|---------------|-------|-----|
| Congé payé | CP | 0 | Jamais | +2.5 jours/mois |
| RTT | RTT | 0 | Jamais | Selon法律 |
| Maladie | MAL | 5 | 1er janvier | 5 jours/an |
| Sans solde | CSS | Illimité | - | Sans limite |
| Maternité | MAT | 112 | - | Selon法律 |
| Paternité | PAT | - | - | Selon法律 |
| Exceptionnel | EXC | 5 | 1er janvier | 5 jours/an |

## 5. Frontend - Pages à Améliorer

### Dashboard Employé:
- [ ] Connecter aux données réelles API
- [ ] Afficher planning télétravail personnel
- [ ] Notifications en temps réel

### Dashboard Chef:
- [ ] Vue équipe: кто est en télétravail/présentiel
- [ ] Liste demandes à valider avec filtrage
- [ ] Calendrier équipe

### Dashboard Admin:
- [ ] Vue globale: кто est en congés/télétravail
- [ ] Statistiques complètes
- [ ] Configuration système

## 6. Nouvelles Fonctionnalités

### Requested Features:
- [ ] Demande demi-journée / heures
- [ ] Upload certificat PDF (maladie)
- [ ] Raison obligatoire pour congés
- [ ] Notification push/email
- [ ] Réservation salles réunion
- [ ] Gestion directeurs (hiérarchie N+1)

## 7. Priorités de Développement

### Phase 1 - Critique:
1. ✅ Architecture existante (OK)
2. 🟡 Gestion soldes backend
3. 🟡 Validation hiérarchique
4. 🟢 Connexion frontend aux données réelles

### Phase 2 - Important:
1. ⬜ Algorithm répartition télétravail
2. ⬜ Planning équipe chef
3. ⬜ Dashboard admin global

### Phase 3 - Compléments:
1. ⬜ Notifications
2. ⬜ Réservation salles
3. ⬜ Upload certificats

## 8. Structure des Fichiers à Créer/Modifier

### Backend - Nouveaux fichiers:
```
back hounaida/src/main/java/com/example/demo/
├── Entity/
│   ├── SoldeConge.java (NOUVEAU)
│   ├── TeletravailSchedule.java (NOUVEAU)
│   └── Configuration.java (NOUVEAU)
├── Services/
│   ├── SoldeService.java (NOUVEAU)
│   ├── TeletravailScheduleService.java (NOUVEAU)
│   └── SchedulingService.java (NOUVEAU - reset annuel)
├── Controllers/
│   ├── SoldeController.java (NOUVEAU)
│   └── TeletravailScheduleController.java (NOUVEAU)
└── Repositories/
    ├── SoldeCongeRepository.java (NOUVEAU)
    └── TeletravailScheduleRepository.java (NOUVEAU)
```

### Frontend - Modifications:
```
src/
├── pages/
│   ├── employe/
│   │   ├── PlanningPerso.jsx (NOUVEAU)
│   │   └── Notifications.jsx (NOUVEAU)
│   ├── chef/
│   │   └── VueEquipe.jsx (NOUVEAU)
│   └── admin/
│       ├── ConfigSysteme.jsx (NOUVEAU)
│       └── VueGlobale.jsx (NOUVEAU)
└── services/
    ├── soldeService.js (NOUVEAU)
    └── scheduleService.js (NOUVEAU)
```

## 9. Checklist des Tests

- [ ] Connexion avec tous les rôles
- [ ] Demande congés → validation chef
- [ ] Demande chef → validation directeur
- [ ] Demande directeur → validation admin
- [ ] Reset solde maladie 1er janvier
- [ ] Accumulation congés payés mensuel
- [ ] Répartition télétravail mensuelle
- [ ] Limite postes présentiel
- [ ] Annulation demande → solde restauré
