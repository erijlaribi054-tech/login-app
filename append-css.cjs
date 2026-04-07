const fs = require('fs');
const path = 'src/styles/fondative-pro.css';

const extra = `

/* ==========================================================
   PAGE AUTH - Login & Inscription
   ========================================================== */

.auth-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background:
    radial-gradient(ellipse 70% 50% at 15% 10%, rgba(240, 91, 127, 0.2) 0%, transparent 55%),
    radial-gradient(ellipse 60% 40% at 85% 90%, rgba(217, 76, 107, 0.15) 0%, transparent 50%),
    var(--blanc);
  padding: 2rem;
  position: relative;
  overflow: hidden;
}

.auth-page::before {
  content: '';
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(240, 91, 127, 0.04) 1px, transparent 1px),
    linear-gradient(90deg, rgba(240, 91, 127, 0.04) 1px, transparent 1px);
  background-size: 48px 48px;
  pointer-events: none;
}

.bg-particles {
  position: absolute;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
}

.particle {
  position: absolute;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--rose-300);
  opacity: 0;
  animation: particleFloat 14s infinite linear;
}

.particle:nth-child(1) { left: 8%;  animation-duration: 10s; animation-delay: 0s; }
.particle:nth-child(2) { left: 25%; animation-duration: 15s; animation-delay: 2s; }
.particle:nth-child(3) { left: 48%; animation-duration: 11s; animation-delay: 4s; width: 5px; height: 5px; }
.particle:nth-child(4) { left: 68%; animation-duration: 13s; animation-delay: 1s; }
.particle:nth-child(5) { left: 85%; animation-duration: 9s;  animation-delay: 3s; }
.particle:nth-child(6) { left: 55%; animation-duration: 16s; animation-delay: 6s; width: 4px; height: 4px; }

@keyframes particleFloat {
  0%   { bottom: -20px; opacity: 0; transform: translateX(0) scale(0.5); }
  10%  { opacity: 0.5; }
  85%  { opacity: 0.3; }
  100% { bottom: 105%; opacity: 0; transform: translateX(30px) scale(1); }
}

.auth-container {
  position: relative;
  z-index: 10;
  width: 100%;
  max-width: 460px;
  animation: apparitionEchelle 0.55s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

.auth-logo,
.auth-logo-brand {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 1.75rem;
}

.auth-brand-image {
  height: 64px;
  width: auto;
  display: block;
}

.auth-card {
  background: rgba(255, 255, 255, 0.93);
  backdrop-filter: blur(24px);
  -webkit-backdrop-filter: blur(24px);
  border: 1px solid rgba(240, 91, 127, 0.15);
  border-radius: var(--radius-2xl);
  padding: 2.75rem 2.5rem;
  box-shadow:
    0 4px 6px -1px rgba(0,0,0,0.04),
    0 20px 60px -15px rgba(240, 91, 127, 0.18),
    inset 0 1px 0 rgba(255,255,255,0.9);
  transition: box-shadow var(--transition-normale);
}

.auth-card:hover {
  box-shadow:
    0 4px 6px -1px rgba(0,0,0,0.06),
    0 25px 70px -12px rgba(240, 91, 127, 0.26),
    inset 0 1px 0 rgba(255,255,255,0.9);
}

.animate-fade-in {
  animation: fondu 0.5s ease forwards;
}

.auth-title {
  font-size: 1.875rem;
  font-weight: 700;
  text-align: center;
  margin-bottom: 0.375rem;
  background: var(--gradient-rose-fonce);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.auth-subtitle {
  font-size: 0.9375rem;
  color: var(--gris-500);
  text-align: center;
  margin-bottom: 2rem;
}

.form-group {
  margin-bottom: 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.password-wrapper {
  position: relative;
}

.password-toggle {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  background: transparent;
  border: none;
  color: var(--rose-500);
  font-family: var(--font-principal);
  font-size: 0.8125rem;
  font-weight: 600;
  cursor: pointer;
  padding: 0.25rem 0.5rem;
  border-radius: var(--radius-sm);
  transition: background var(--transition-rapide);
}

.password-toggle:hover {
  background: var(--rose-100);
}

.w-full { width: 100%; }

.btn-ghost {
  background: transparent;
  color: var(--gris-500);
  border: 1px solid transparent;
  font-weight: 500;
}

.btn-ghost:hover {
  background: var(--gris-100);
  color: var(--gris-700);
  border-color: var(--gris-200);
}

.test-accounts {
  margin-top: 1.5rem;
  padding-top: 1.25rem;
  border-top: 1px solid var(--gris-100);
}

.test-accounts-title {
  font-size: 0.8125rem;
  color: var(--gris-400);
  margin-bottom: 0.75rem;
  font-weight: 500;
}

.test-accounts-buttons {
  display: flex;
  gap: 0.625rem;
}

.test-account-btn {
  flex: 1;
  padding: 0.5rem 0.75rem;
  border-radius: var(--radius-md);
  font-size: 0.8125rem;
  font-weight: 600;
  border: 1.5px solid transparent;
  cursor: pointer;
  font-family: var(--font-principal);
  transition: all var(--transition-rapide);
}
.test-account-btn.admin { background: var(--gris-900); color: var(--blanc); border-color: var(--gris-900); }
.test-account-btn.admin:hover { background: #000; }
.test-account-btn.chef { background: var(--rose-50); color: var(--rose-700); border-color: var(--rose-300); }
.test-account-btn.chef:hover { background: var(--rose-100); }
.test-account-btn.employe { background: var(--gris-100); color: var(--gris-700); border-color: var(--gris-300); }
.test-account-btn.employe:hover { background: var(--gris-200); }

.auth-footer {
  margin-top: 1.25rem;
  text-align: center;
  font-size: 0.875rem;
  color: var(--gris-500);
}

.auth-footer a { color: var(--rose-500); font-weight: 600; }
.auth-footer a:hover { color: var(--rose-700); text-decoration: underline; }

/* ==========================================================
   ALERTES
   ========================================================== */

.alert {
  padding: 0.875rem 1.125rem;
  border-radius: var(--radius-lg);
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  margin-bottom: 1.25rem;
  animation: glissementHaut 0.3s ease;
  font-size: 0.9375rem;
}

.alert-danger {
  background: var(--rose-50);
  border: 1px solid var(--rose-200);
  color: var(--rose-800);
}

.alert-success {
  background: #f0fdf4;
  border: 1px solid #bbf7d0;
  color: #166534;
}

.alert-warning {
  background: #fffbeb;
  border: 1px solid #fde68a;
  color: #92400e;
}

.alert-content { flex: 1; }

/* ==========================================================
   STATUTS
   ========================================================== */

.status-valide, .status-attente, .status-refuse,
.badge-success, .badge-warning, .badge-danger {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  padding: 0.25rem 0.75rem;
  border-radius: var(--radius-plein);
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.03em;
}

.status-valide, .badge-success {
  background: #dcfce7; color: #166534; border: 1px solid #bbf7d0;
}

.status-attente, .badge-warning {
  background: #fef3c7; color: #92400e; border: 1px solid #fde68a;
}

.status-refuse, .badge-danger {
  background: var(--rose-50); color: var(--rose-800); border: 1px solid var(--rose-200);
}

/* ==========================================================
   TABS
   ========================================================== */

.tabs {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
  margin-bottom: 1.25rem;
}

.tab {
  padding: 0.5rem 1.25rem;
  border: 1.5px solid var(--gris-200);
  background: var(--blanc);
  color: var(--gris-500);
  border-radius: var(--radius-md);
  cursor: pointer;
  font-weight: 600;
  font-size: 0.875rem;
  font-family: var(--font-principal);
  transition: all var(--transition-rapide);
}

.tab:hover { border-color: var(--rose-300); color: var(--rose-600); }

.tab.active {
  background: var(--rose-50);
  border-color: var(--rose-400);
  color: var(--rose-700);
}

/* ==========================================================
   SEARCH BOX
   ========================================================== */

.search-box {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.625rem 1rem;
  background: var(--blanc);
  border: 1.5px solid var(--gris-200);
  border-radius: var(--radius-md);
  transition: border-color var(--transition-rapide);
}

.search-box:focus-within {
  border-color: var(--rose-400);
  box-shadow: 0 0 0 3px rgba(240, 91, 127, 0.1);
}

.search-input {
  border: none;
  background: transparent;
  color: var(--gris-900);
  outline: none;
  font-family: var(--font-principal);
  font-size: 0.9375rem;
  width: 220px;
}

.search-input::placeholder { color: var(--gris-400); }

/* ==========================================================
   PAGE CONTAINER
   ========================================================== */

.page-container {
  padding: 2rem;
  max-width: 1400px;
  margin: 0 auto;
  animation: apparitionBas 0.45s ease forwards;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 1.25rem;
  margin-bottom: 2rem;
}

.table-container {
  background: var(--blanc);
  border-radius: var(--radius-xl);
  border: 1px solid var(--gris-200);
  overflow: hidden;
  box-shadow: var(--ombre-md);
}

/* ==========================================================
   UTILITAIRES SUPPLEMENTAIRES
   ========================================================== */

.empty-state {
  text-align: center;
  padding: 3rem;
  color: var(--gris-400);
  font-style: italic;
  font-size: 0.9375rem;
}

.app-layout { display: flex; min-height: 100vh; }
.main-content, .main-wrapper { flex: 1; margin-left: 280px; min-height: 100vh; }
`;

fs.appendFileSync(path, extra, 'utf8');
const stat = fs.statSync(path);
console.log('OK - nouveau fichier:', stat.size, 'bytes');
