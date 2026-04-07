# TODO - App Gestion Congés & Télétravail (Plan Approved)

## Étape 1: Cleanup & Setup [✅]
- [x] Remove/merge 'backend/' into 'back hounaida/'
- [x] cd \"back hounaida\" && mvn clean compile
- [x] npm install

## Étape 2: Backend Completions [ ]


## Étape 2: Backend Completions [ ]
- [ ] Review & fix DataInitializer seed data (users, equipes, salles, types congés, soldes, configs capacity)
- [ ] Add Config entity/controller/service for leave types/capacities
- [ ] Implement auto-allocation algorithm in PlanningService (fair assignment telework)
- [ ] Add endpoints for monthly planning generate/switch requests
- [ ] Full JWT auth in SecurityConfig
- [ ] Update StatsController for chef global/team stats
- [ ] Test APIs (Postman/curl)

## Étape 3: Frontend Polish [ ]
- [ ] Complete App.jsx routing + ProtectedRoute roles
- [ ] Implement all layouts/sidebars
- [ ] Dynamic data in all pages (DashboardChef, DemandesAValider, PlanningEquipe, etc.)
- [ ] Multi-step forms, calendars (MUI), charts
- [ ] Services: full CRUD + auth token handling
- [ ] Zustand stores integration
- [ ] Responsive pro UI, error/loading states

## Étape 4: Algorithms & Features [ ]
- [ ] Backend: Telework algo (limits, capacities, teams, monthly)
- [ ] Frontend: Generate planning, switch requests, visibility controls
- [ ] Soldes calculation/validation
- [ ] Notifications workflow

## Étape 5: Testing & Infra [ ]
- [ ] End-to-end tests (create demande -> validate -> planning update)
- [ ] Seed prod data
- [ ] Docker-compose (Spring/MySQL/Frontend)
- [ ] GitHub CI/CD
- [ ] Deploy demo (render/Vercel + Railway)

**Current Progress: Starting Étape 1**
**Run**: demarrer-app.bat

