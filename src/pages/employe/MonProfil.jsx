import React, { useState } from 'react';
import { 
  CheckCircle as CheckCircleIcon, 
  VpnKey as VpnKeyIcon, 
  Home as HomeIcon, 
  LocationOn as LocationOnIcon,
  Person as PersonIcon 
} from '@mui/icons-material';

export const MonProfil = () => {
  const [editMode, setEditMode] = useState(false);
  const [openPassword, setOpenPassword] = useState(false);
  const [profileData, setProfileData] = useState({
    nom: 'Dupont',
    prenom: 'Jean',
    email: 'jean.dupont@company.com',
    telephone: '06 12 34 56 78',
    adresse: '15 rue de Paris, 75001 Paris',
    poste: 'Developpeur Full Stack',
    service: 'IT',
    dateEmbauche: '2022-03-15',
    matricule: 'EMP2022001',
  });

  const activiteRecente = [
    { action: 'Demande de congé validée', date: '15/03/2024', icon: <CheckCircleIcon sx={{ fontSize: 18, color: 'var(--color-success)' }} /> },
    { action: 'Mot de passe modifié', date: '10/03/2024', icon: <VpnKeyIcon sx={{ fontSize: 18, color: 'var(--color-primary)' }} /> },
    { action: 'Demande de télétravail', date: '05/03/2024', icon: <HomeIcon sx={{ fontSize: 18, color: 'var(--color-info)' }} /> },
    { action: 'Connexion depuis Paris', date: '01/03/2024', icon: <LocationOnIcon sx={{ fontSize: 18, color: 'var(--color-secondary)' }} /> },
  ];

  const handleSave = () => {
    setEditMode(false);
  };

  return (
    <div className="profile-page">
      <header className="page-header">
        <div className="flex items-center gap-3">
          <PersonIcon sx={{ color: 'var(--color-primary)', fontSize: 32 }} />
          <h1>Mon profil</h1>
        </div>
        <p className="subtitle">Gérez vos informations personnelles et vos préférences</p>
      </header>

      <div className="profile-grid">
        {/* Left Column - Profile Card */}
        <div className="profile-sidebar">
          <div className="card profile-card">
            <div className="profile-avatar">
              {profileData.prenom[0]}{profileData.nom[0]}
            </div>
            <h2 className="profile-name">{profileData.prenom} {profileData.nom}</h2>
            <p className="profile-poste">{profileData.poste}</p>
            <span className="service-badge">{profileData.service}</span>
            
            <div className="profile-stats">
              <div className="stat-item">
                <div className="stat-value">18</div>
                <div className="stat-label">Conges</div>
              </div>
              <div className="stat-item">
                <div className="stat-value">5</div>
                <div className="stat-label">RTT</div>
              </div>
              <div className="stat-item">
                <div className="stat-value">8</div>
                <div className="stat-label">Telework</div>
              </div>
            </div>
          </div>

          <div className="card">
            <h3>Activité récente</h3>
            <div className="activity-list">
              {activiteRecente.map((item, index) => (
                <div key={index} className="activity-item">
                  <span className="activity-icon">{item.icon}</span>
                  <div className="activity-info">
                    <div className="activity-action">{item.action}</div>
                    <div className="activity-date">{item.date}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column - Forms */}
        <div className="profile-content">
          <div className="card">
            <div className="card-header">
              <h3>Informations personnelles</h3>
              <button 
                className={editMode ? 'btn-success' : 'btn-outline'}
                onClick={() => editMode ? handleSave() : setEditMode(true)}
              >
                {editMode ? 'Enregistrer' : 'Modifier'}
              </button>
            </div>
            
            <div className="form-grid">
              <div className="form-group">
                <label>Nom</label>
                <input 
                  type="text" 
                  className="form-input" 
                  value={profileData.nom} 
                  disabled={!editMode}
                  onChange={(e) => setProfileData({ ...profileData, nom: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Prenom</label>
                <input 
                  type="text" 
                  className="form-input" 
                  value={profileData.prenom} 
                  disabled={!editMode}
                  onChange={(e) => setProfileData({ ...profileData, prenom: e.target.value })}
                />
              </div>
              <div className="form-group full-width">
                <label>Email</label>
                <input 
                  type="email" 
                  className="form-input" 
                  value={profileData.email} 
                  disabled={!editMode}
                  onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Telephone</label>
                <input 
                  type="tel" 
                  className="form-input" 
                  value={profileData.telephone} 
                  disabled={!editMode}
                  onChange={(e) => setProfileData({ ...profileData, telephone: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Adresse</label>
                <input 
                  type="text" 
                  className="form-input" 
                  value={profileData.adresse} 
                  disabled={!editMode}
                  onChange={(e) => setProfileData({ ...profileData, adresse: e.target.value })}
                />
              </div>
            </div>
          </div>

          <div className="card">
            <h3>Informations professionnelles</h3>
            <div className="form-grid">
              <div className="form-group">
                <label>Poste</label>
                <input type="text" className="form-input" value={profileData.poste} disabled />
              </div>
              <div className="form-group">
                <label>Service</label>
                <input type="text" className="form-input" value={profileData.service} disabled />
              </div>
              <div className="form-group">
                <label>Matricule</label>
                <input type="text" className="form-input" value={profileData.matricule} disabled />
              </div>
              <div className="form-group">
                <label>Date d'embauche</label>
                <input type="text" className="form-input" value={profileData.dateEmbauche} disabled />
              </div>
            </div>
          </div>

          <div className="card">
            <h3>Sécurité</h3>
            <div className="info-alert">
              Dernière modification du mot de passe : 10/03/2024
            </div>
            <button className="btn-secondary" onClick={() => setOpenPassword(true)}>
              Changer mon mot de passe
            </button>
          </div>
        </div>
      </div>

      {/* Password Modal */}
      {openPassword && (
        <div className="modal-overlay" onClick={() => setOpenPassword(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Changer le mot de passe</h3>
              <button className="close-btn" onClick={() => setOpenPassword(false)}>X</button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>Mot de passe actuel</label>
                <input type="password" className="form-input" />
              </div>
              <div className="form-group">
                <label>Nouveau mot de passe</label>
                <input type="password" className="form-input" />
              </div>
              <div className="form-group">
                <label>Confirmer le mot de passe</label>
                <input type="password" className="form-input" />
              </div>
              <div className="info-alert">
                Le mot de passe doit contenir au moins 8 caracteres.
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-secondary" onClick={() => setOpenPassword(false)}>Annuler</button>
              <button className="btn-primary">Changer</button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .profile-page { max-width: 1200px; margin: 0 auto; }
        .page-header { margin-bottom: 2rem; }
        .page-header h1 { font-size: 2rem; margin-bottom: 0.5rem; background: linear-gradient(135deg, var(--accent-primary), var(--accent-secondary)); -webkit-background-clip: text; background-clip: text; color: transparent; }
        .subtitle { color: var(--text-secondary); }

        .profile-grid { display: grid; grid-template-columns: 320px 1fr; gap: 1.5rem; }
        .profile-sidebar { display: flex; flex-direction: column; gap: 1.5rem; }

        .profile-card { text-align: center; padding: 2rem; }
        .profile-avatar { width: 120px; height: 120px; border-radius: 50%; background: linear-gradient(135deg, var(--accent-primary), var(--accent-secondary)); display: flex; align-items: center; justify-content: center; font-size: 2.5rem; font-weight: 700; color: white; margin: 0 auto 1.5rem; }
        .profile-name { font-size: 1.5rem; margin-bottom: 0.5rem; }
        .profile-poste { color: var(--text-secondary); margin-bottom: 1rem; }
        .service-badge { display: inline-block; padding: 0.4rem 1rem; background: var(--glass-bg); border: 1px solid var(--glass-border); border-radius: 20px; font-size: 0.85rem; margin-bottom: 1.5rem; }
        
        .profile-stats { display: flex; justify-content: space-around; padding-top: 1.5rem; border-top: 1px solid var(--glass-border); }
        .stat-item { text-align: center; }
        .stat-value { font-size: 1.75rem; font-weight: 700; color: var(--accent-primary); }
        .stat-label { font-size: 0.85rem; color: var(--text-secondary); }

        .card h3 { font-size: 1.1rem; margin-bottom: 1.5rem; }
        
        .activity-list { display: flex; flex-direction: column; gap: 1rem; }
        .activity-item { display: flex; align-items: center; gap: 1rem; padding: 0.75rem; background: var(--glass-bg); border-radius: 10px; }
        .activity-icon { font-size: 1.25rem; }
        .activity-action { font-weight: 500; font-size: 0.9rem; }
        .activity-date { font-size: 0.8rem; color: var(--text-secondary); }

        .profile-content { display: flex; flex-direction: column; gap: 1.5rem; }
        .card-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; }
        .card-header h3 { margin: 0; }

        .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
        .form-group { display: flex; flex-direction: column; }
        .form-group.full-width { grid-column: 1 / -1; }
        .form-group label { margin-bottom: 0.5rem; font-weight: 500; font-size: 0.9rem; }
        .form-input { padding: 0.75rem 1rem; border-radius: 10px; border: 1px solid var(--glass-border); background: var(--glass-bg); color: var(--text-primary); font-size: 1rem; }
        .form-input:disabled { opacity: 0.7; cursor: not-allowed; }
        .form-input:focus { outline: none; border-color: var(--accent-primary); }

        .info-alert { padding: 1rem; background: rgba(95, 108, 255, 0.15); border: 1px solid var(--accent-primary); border-radius: 10px; color: #a5b4fc; font-size: 0.9rem; margin-bottom: 1rem; }

        .btn-primary { background: var(--accent-primary); border: none; color: white; padding: 0.6rem 1.25rem; border-radius: 8px; cursor: pointer; }
        .btn-secondary { background: var(--glass-bg); border: 1px solid var(--glass-border); color: var(--text-primary); padding: 0.6rem 1.25rem; border-radius: 8px; cursor: pointer; }
        .btn-outline { background: transparent; border: 1px solid var(--accent-primary); color: var(--accent-primary); padding: 0.6rem 1.25rem; border-radius: 8px; cursor: pointer; }
        .btn-outline:hover { background: var(--accent-primary); color: white; }
        .btn-success { background: #4caf50; border: none; color: white; padding: 0.6rem 1.25rem; border-radius: 8px; cursor: pointer; }

        .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.7); display: flex; align-items: center; justify-content: center; z-index: 1000; }
        .modal { background: var(--bg-secondary); border-radius: 16px; width: 90%; max-width: 450px; }
        .modal-header { display: flex; justify-content: space-between; align-items: center; padding: 1.5rem; border-bottom: 1px solid var(--glass-border); }
        .modal-header h3 { margin: 0; }
        .close-btn { background: none; border: none; font-size: 1.25rem; cursor: pointer; color: var(--text-secondary); }
        .modal-body { padding: 1.5rem; }
        .modal-footer { display: flex; justify-content: flex-end; gap: 0.75rem; padding: 1.5rem; border-top: 1px solid var(--glass-border); }

        @media (max-width: 900px) {
          .profile-grid { grid-template-columns: 1fr; }
          .form-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
};
