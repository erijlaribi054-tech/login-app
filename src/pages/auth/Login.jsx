import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../../services/authService';
import { useAuthStore } from '../../store/authStore';

export const Login = () => {
  const navigate = useNavigate();
  const { setAuth } = useAuthStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (!email || !password) {
      setError('Veuillez entrer votre email et mot de passe');
      setLoading(false);
      return;
    }

    try {
      const response = await authService.login({ email, password });

      localStorage.setItem('token', response.token);
      localStorage.setItem('user', JSON.stringify(response.user));

      // Also set in Zustand store
      setAuth(response.token, response.user);

      // Use the role directly from backend - it returns ADMIN, CHEF, or EMPLOYE
      const role = response.user.role;

      if (role === "ADMIN") {
        navigate("/admin/dashboard");
      }
      else if (role === "CHEF") {
        navigate("/chef/dashboard");
      }
      else if (role === "EMPLOYE") {
        navigate("/employe/dashboard");
      }
      else {
        // Fallback - unknown role
        console.log("Unknown role:", role);
        setError("Rôle utilisateur non reconnu");
        setLoading(false);
        return;
      }
    } catch (err) {
      const message =
        err?.response?.data?.error ||
        err?.message ||
        'Email ou mot de passe incorrect';
      setError(message);
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email) {
      setError('Veuillez entrer votre email pour reinitialiser le mot de passe');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await authService.forgotPassword(email);
      alert(response.message);
    } catch (err) {
      setError(err.response?.data?.error || 'Erreur lors de la reinitialisation du mot de passe');
    } finally {
      setLoading(false);
    }
  };

  const fillTestCredentials = (role) => {
    switch (role) {
      case 'admin':
        setEmail('admin@test.com');
        setPassword('password123');
        break;
      case 'chef':
        setEmail('chef@test.com');
        setPassword('password123');
        break;
      case 'employe':
        setEmail('employe@test.com');
        setPassword('password123');
        break;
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
          <h1 className="auth-title">Connexion</h1>
          <p className="auth-subtitle">Accedez a votre espace</p>

          {error && (
            <div className="alert alert-danger">
              <div className="alert-content">{error}</div>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input
                type="email"
                name="email"
                className="form-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="votre@email.com"
                required
                autoComplete="email"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Mot de passe</label>
              <div className="password-wrapper">
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="form-input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="********"
                  required
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? 'Voir' : 'Masquer'}
                </button>
              </div>
            </div>

            <button type="submit" className="btn btn-primary w-full" disabled={loading}>
              {loading ? 'Connexion en cours...' : 'Se connecter'}
            </button>

            <button
              type="button"
              className="btn btn-ghost w-full"
              onClick={handleForgotPassword}
              disabled={loading}
            >
              Mot de passe oublie ?
            </button>
          </form>

          <div className="test-accounts">
            <p className="test-accounts-title">Comptes de test:</p>
            <div className="test-accounts-buttons">
              <button
                type="button"
                className="test-account-btn admin"
                onClick={() => fillTestCredentials('admin')}
              >
                Admin
              </button>
              <button
                type="button"
                className="test-account-btn chef"
                onClick={() => fillTestCredentials('chef')}
              >
                Chef
              </button>
              <button
                type="button"
                className="test-account-btn employe"
                onClick={() => fillTestCredentials('employe')}
              >
                Employe
              </button>
            </div>
          </div>

          <div className="auth-footer">
            Pas de compte ? <a href="/inscription">Creer un compte</a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
