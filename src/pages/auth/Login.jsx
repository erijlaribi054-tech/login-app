import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../../services/authService';
import { useAuthStore } from '../../store/authStore';
import Logo from '../../components/common/Logo';

export const Login = () => {
  const navigate = useNavigate();
  const { setAuth } = useAuthStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await authService.login({ email, password });
      // Standardize role
      let standardizedRole = (response.user.role || '').toString().toUpperCase();
      if (standardizedRole === "MANAGER") standardizedRole = "CHEF";
      if (standardizedRole === "USER" || standardizedRole === "EMPLOYEE") standardizedRole = "EMPLOYE";

      const userToSave = { ...response.user, role: standardizedRole };
      localStorage.setItem('token', response.token);
      localStorage.setItem('user', JSON.stringify(userToSave));
      setAuth(response.token, userToSave);

      console.log("Logon successful, standardized role:", standardizedRole);

      if (standardizedRole === "ADMIN") {
        navigate("/admin/dashboard");
      } else if (standardizedRole === "CHEF") {
        navigate("/chef/dashboard");
      } else if (standardizedRole === "EMPLOYE") {
        navigate("/employe/dashboard");
      } else {
        console.error("Unknown role after standardization:", standardizedRole);
        setError("Rôle non reconnu. Contactez l'administrateur.");
      }
    } catch (err) {
      setError('Identifiants incorrects ou serveur indisponible.');
    } finally {
      setLoading(false);
    }
  };

  const fillTest = (role) => {
    setEmail(`${role}@test.com`);
    setPassword('password123');
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card-container">
        <div className="auth-brand animate-fade-in" style={{ marginBottom: '40px' }}>
          <Logo size={80} showText={true} textColor="#000000" />
        </div>
        
        <div className="auth-card animate-fade-in" style={{ animationDelay: '0.2s' }}>
          <h1 className="auth-title">Connexion</h1>
          <p className="auth-subtitle">Accédez à votre espace collaborateur Fondative.</p>

          {error && <div className="alert alert-danger animate-fade-in">{error}</div>}

          <form onSubmit={handleSubmit} className="flex flex-col gap-5 mt-6">
            <div className="form-group animate-fade-in" style={{ animationDelay: '0.3s' }}>
              <label className="form-label">Email Professionnel</label>
              <input
                type="email"
                className="form-input"
                placeholder="nom@fondative.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group animate-fade-in" style={{ animationDelay: '0.4s' }}>
              <label className="form-label">Mot de passe</label>
              <input
                type="password"
                className="form-input"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn-primary btn-lg w-full mt-2 animate-fade-in" style={{ animationDelay: '0.5s' }} disabled={loading}>
              {loading ? 'Connexion...' : 'Se connecter'}
            </button>
          </form>

          <div className="mt-8 pt-6 animate-fade-in" style={{ animationDelay: '0.6s', borderTop: '1px solid rgba(0,0,0,0.05)' }}>
            <p className="text-center text-ghost mb-4 text-xs font-medium uppercase tracking-wider">Accès rapide Démo</p>
            <div className="flex justify-center gap-3">
              <button className="demo-chip" onClick={() => fillTest('admin')}>Admin</button>
              <button className="demo-chip" onClick={() => fillTest('chef')}>Chef</button>
              <button className="demo-chip" onClick={() => fillTest('employe')}>Employé</button>
            </div>
          </div>
        </div>

        <p className="mt-8 text-center text-muted animate-fade-in" style={{ animationDelay: '0.7s' }}>
          Pas encore de compte ? <a href="/inscription" className="font-semibold" style={{ color: 'var(--color-primary)' }}>Rejoignez-nous</a>
        </p>
      </div>

      <style>{`
        .glass-card {
          background: rgba(255, 255, 255, 0.7);
          backdrop-filter: blur(20px) saturate(180%);
          -webkit-backdrop-filter: blur(20px) saturate(180%);
          border: 1px solid rgba(255, 255, 255, 0.5);
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.1);
          border-radius: 24px;
          padding: 3.5rem;
        }
        .demo-chip {
          padding: 6px 16px;
          background: white;
          border: 1px solid #e2e8f0;
          border-radius: 100px;
          font-size: 0.8rem;
          font-weight: 600;
          color: #64748b;
          cursor: pointer;
          transition: all 0.2s;
        }
        .demo-chip:hover {
          border-color: var(--color-primary);
          color: var(--color-primary);
          background: var(--color-primary-soft);
          transform: translateY(-2px);
        }
      `}</style>
    </div>
  );
};

export default Login;
