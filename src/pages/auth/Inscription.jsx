import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authService } from '../../services/authService';

export const Inscription = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    nom: '',
    prenom: '',
    email: '',
    equipe: '',
    password: '',
    confirmPassword: '',
    role: 'EMPLOYE'
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    if (formData.password !== formData.confirmPassword) {
      setError('Les mots de passe ne correspondent pas');
      setLoading(false);
      return;
    }
    
    if (formData.password.length < 6) {
      setError('Le mot de passe doit contenir au moins 6 caractères');
      setLoading(false);
      return;
    }

    try {
      await authService.register({
        email: formData.email,
        password: formData.password,
        nom: formData.nom,
        prenom: formData.prenom,
        equipe: formData.equipe,
        role: formData.role
      });
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.error || 'Erreur lors de l\'inscription');
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="bg-particles">
        <div className="particle"></div>
        <div className="particle"></div>
        <div className="particle"></div>
        <div className="particle"></div>
        <div className="particle"></div>
        <div className="particle"></div>
      </div>
      
      <div className="auth-container">
        <div className="auth-logo auth-logo-brand">
          <img
            className="auth-brand-image"
            src="/fondative-logo.png"
            alt="Fondative"
          />
        </div>

        <div className="auth-card animate-fade-in">
          <h1 className="auth-title">Inscription</h1>
          <p className="auth-subtitle">Créez votre compte</p>

          {error && (
            <div className="alert alert-danger">
              <div className="alert-content">{error}</div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="auth-form">
            {/* Sélecteur de type de compte */}
            <div className="form-group">
              <label className="form-label">Type de compte</label>
              <div className="role-selector">
                <button
                  type="button"
                  className={`role-option ${formData.role === 'EMPLOYE' ? 'active' : ''}`}
                  onClick={() => setFormData({...formData, role: 'EMPLOYE'})}
                >
                  <span className="role-icon"></span>
                  <span>Employé</span>
                </button>
                <button
                  type="button"
                  className={`role-option ${formData.role === 'CHEF' ? 'active' : ''}`}
                  onClick={() => setFormData({...formData, role: 'CHEF'})}
                >
                  <span className="role-icon"></span>
                  <span>Chef</span>
                </button>
                <button
                  type="button"
                  className={`role-option ${formData.role === 'ADMIN' ? 'active' : ''}`}
                  onClick={() => setFormData({...formData, role: 'ADMIN'})}
                >
                  <span className="role-icon"></span>
                  <span>Admin</span>
                </button>
              </div>
            </div>

            <div className="grid grid-2 gap-3">
              <div className="form-group">
                <label className="form-label">Nom</label>
                <input 
                  type="text" 
                  name="nom"
                  className="form-input"
                  value={formData.nom} 
                  onChange={handleChange} 
                  placeholder="Votre nom" 
                  required 
                />
              </div>
              <div className="form-group">
                <label className="form-label">Prénom</label>
                <input 
                  type="text" 
                  name="prenom"
                  className="form-input"
                  value={formData.prenom} 
                  onChange={handleChange} 
                  placeholder="Votre prénom" 
                  required 
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Email</label>
              <input 
                type="email" 
                name="email"
                className="form-input"
                value={formData.email} 
                onChange={handleChange} 
                placeholder="votre@email.com" 
                required 
              />
            </div>

            <div className="form-group">
              <label className="form-label">Equipe</label>
              <input
                type="text"
                name="equipe"
                className="form-input"
                value={formData.equipe}
                onChange={handleChange}
                placeholder="Ex: Equipe Alpha"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Mot de passe</label>
              <div className="password-wrapper">
                <input 
                  type={showPassword ? 'text' : 'password'} 
                  name="password"
                  className="form-input"
                  value={formData.password} 
                  onChange={handleChange} 
                  placeholder="••••••••" 
                  required 
                />
                <button 
                  type="button" 
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? 'Afficher' : 'Cacher'}
                </button>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Confirmer le mot de passe</label>
              <input 
                type="password" 
                name="confirmPassword"
                className="form-input"
                value={formData.confirmPassword} 
                onChange={handleChange} 
                placeholder="••••••••" 
                required 
              />
            </div>

            <button 
              type="submit" 
              className="btn btn-primary btn-lg w-full"
              disabled={loading}
            >
              {loading ? (
                <span>Inscription en cours...</span>
              ) : (
                <>
                  <span>Créer un compte</span>
                </>
              )}
            </button>
          </form>

          <div className="auth-footer">
            Déjà un compte ? <Link to="/login">Se connecter</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Inscription;
