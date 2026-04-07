import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import authService from '../../services/authService';

import Logo from '../../components/common/Logo';

export const Inscription = () => {
    const [formData, setFormData] = useState({
        prenom: '',
        nom: '',
        email: '',
        password: '',
        confirmPassword: '',
        equipe: '',
        role: 'EMPLOYE'
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        
        if (formData.password !== formData.confirmPassword) {
            setError('Les mots de passe ne correspondent pas');
            return;
        }

        setLoading(true);
        try {
            await authService.register(formData);
            navigate('/login', { state: { message: 'Inscription réussie ! Vous pouvez vous connecter.' } });
        } catch (err) {
            setError(err.response?.data?.message || 'Une erreur est survenue lors de l\'inscription');
        } finally {
            setLoading(false);
        }
    };

  return (
    <div className="auth-wrapper">
      <div className="auth-card-container">
        <div className="auth-brand animate-fade-in" style={{ marginBottom: '40px' }}>
          <Logo size={80} showText={true} textColor="#000000" />
        </div>
        
        <div className="auth-card animate-fade-in" style={{ animationDelay: '0.2s', padding: '2.5rem' }}>
          <h1 className="auth-title">Inscription</h1>
          <p className="auth-subtitle">Créez votre compte collaborateur Fondative.</p>

          {error && <div className="alert alert-danger animate-fade-in">{error}</div>}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4 mt-6">
            <div className="form-group animate-fade-in" style={{ animationDelay: '0.3s' }}>
               <label className="form-label">Type de compte</label>
               <div className="flex gap-1 p-1 mb-2" style={{ background: 'rgba(0,0,0,0.03)', borderRadius: '12px' }}>
                  {['EMPLOYE', 'CHEF', 'ADMIN'].map(r => (
                    <button 
                      key={r}
                      type="button"
                      className={`btn btn-sm flex-1 ${formData.role === r ? 'btn-primary' : 'btn-ghost'}`}
                      style={{ borderRadius: '10px', fontSize: '0.75rem' }}
                      onClick={() => setFormData({...formData, role: r})}
                    >
                      {r === 'EMPLOYE' ? 'Employé' : r === 'CHEF' ? 'Manager' : 'Admin'}
                    </button>
                  ))}
               </div>
            </div>

            <div className="grid grid-cols-2 gap-4 animate-fade-in" style={{ animationDelay: '0.4s' }}>
              <div className="form-group">
                <label className="form-label">Prénom</label>
                <input type="text" name="prenom" className="form-input" placeholder="Jean" value={formData.prenom} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label className="form-label">Nom</label>
                <input type="text" name="nom" className="form-input" placeholder="Dupont" value={formData.nom} onChange={handleChange} required />
              </div>
            </div>

            <div className="form-group animate-fade-in" style={{ animationDelay: '0.5s' }}>
              <label className="form-label">Email Professionnel</label>
              <input type="email" name="email" className="form-input" placeholder="nom@fondative.com" value={formData.email} onChange={handleChange} required />
            </div>

            <div className="form-group animate-fade-in" style={{ animationDelay: '0.6s' }}>
              <label className="form-label">Équipe / Département</label>
              <input type="text" name="equipe" className="form-input" placeholder="Ex: Développement, RH..." value={formData.equipe} onChange={handleChange} />
            </div>

            <div className="grid grid-cols-2 gap-4 animate-fade-in" style={{ animationDelay: '0.7s' }}>
              <div className="form-group">
                <label className="form-label">Mot de passe</label>
                <input type="password" name="password" className="form-input" value={formData.password} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label className="form-label">Confirmation</label>
                <input type="password" name="confirmPassword" className="form-input" value={formData.confirmPassword} onChange={handleChange} required />
              </div>
            </div>

            <button type="submit" className="btn-primary btn-lg w-full mt-2 animate-fade-in" style={{ animationDelay: '0.8s' }} disabled={loading}>
              {loading ? 'Création...' : 'Créer mon compte'}
            </button>
          </form>
        </div>

        <p className="mt-6 text-center text-muted animate-fade-in" style={{ animationDelay: '0.9s' }}>
          Déjà membre ? <a href="/login" className="font-semibold" style={{ color: 'var(--color-primary)' }}>Se connecter</a>
        </p>
      </div>

      <style>{`
        .glass-card {
          background: rgba(255, 255, 255, 0.75);
          backdrop-filter: blur(20px) saturate(180%);
          border: 1px solid rgba(255, 255, 255, 0.5);
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.1);
          border-radius: 24px;
        }
        .grid { display: grid; }
        .grid-cols-2 { grid-template-columns: 1fr 1fr; }
        
        @keyframes logoFloat {
          0%, 100% { transform: translateY(0) scale(1); }
          50% { transform: translateY(-10px) scale(1.02); }
        }
      `}</style>
    </div>
  );
};

export default Inscription;
