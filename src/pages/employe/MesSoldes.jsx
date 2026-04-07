import soldeService from '../../services/soldeService';
import { 
  BeachAccess as BeachAccessIcon, 
  FlashOn as FlashOnIcon, 
  MedicalServices as MedicalServicesIcon, 
  Star as StarIcon,
  AccessTime as AccessTimeIcon,
  ChildCare as ChildCareIcon,
  ChildFriendly as ChildFriendlyIcon,
  Event as EventIcon,
  BarChart as BarChartIcon,
  CheckCircle as CheckCircleIcon,
  Info as InfoIcon,
  Assignment as AssignmentIcon
} from '@mui/icons-material';

export const MesSoldes = () => {
  const { utilisateur: storeUtilisateur } = useAuthStore();
  const [utilisateur, setUtilisateur] = useState(null);
  const [soldes, setSoldes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Chargement de l'utilisateur
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try { setUtilisateur(JSON.parse(storedUser)); } catch (e) {}
    } else if (storeUtilisateur) {
      setUtilisateur(storeUtilisateur);
    }
  }, [storeUtilisateur]);

  // Chargement des soldes depuis l'API
  useEffect(() => {
    if (utilisateur?.id) {
      fetchSoldes(utilisateur.id);
    }
  }, [utilisateur]);

  const fetchSoldes = async (userId) => {
    try {
      setLoading(true);
      setError(null);
      const data = await soldeService.getMesSoldes(userId);
      setSoldes(data);
    } catch (err) {
      // Fallback : si l'API n'est pas encore dispo, on retourne des soldes par défaut
      console.warn('API soldes indisponible, affichage des valeurs par défaut', err);
      setSoldes(getDefaultSoldes());
    } finally {
      setLoading(false);
    }
  };

  const getDefaultSoldes = () => [
    { id: 1, typeConge: { code: 'CP', libelle: 'Congés payés' }, annee: new Date().getFullYear(), soldeAcquis: 20, soldeUtilise: 0 },
    { id: 2, typeConge: { code: 'RTT', libelle: 'RTT' }, annee: new Date().getFullYear(), soldeAcquis: 10, soldeUtilise: 0 },
    { id: 3, typeConge: { code: 'MAL', libelle: 'Congé maladie' }, annee: new Date().getFullYear(), soldeAcquis: 90, soldeUtilise: 0 },
  ];

  const getSoldeRestant = (s) => {
    if (typeof s.soldeRestant === 'number') return s.soldeRestant;
    return Math.max(0, (s.soldeAcquis ?? 0) - (s.soldeUtilise ?? 0));
  };

  const getProgressPercent = (s) => {
    if (!s.soldeAcquis || s.soldeAcquis === 0) return 0;
    return Math.min(100, (getSoldeRestant(s) / s.soldeAcquis) * 100);
  };

  const getTypeConfig = (code) => {
    const configs = {
      CP:  { icon: <BeachAccessIcon />, color: 'var(--color-primary)', bg: 'var(--color-primary-muted)', label: 'Congés payés' },
      RTT: { icon: <FlashOnIcon />, color: 'var(--color-secondary)', bg: 'var(--color-secondary-muted)', label: 'RTT' },
      MAL: { icon: <MedicalServicesIcon />, color: '#ef4444', bg: 'rgba(239,68,68,0.1)', label: 'Maladie' },
      EXC: { icon: <StarIcon />, color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', label: 'Exceptionnel' },
      CSS: { icon: <AccessTimeIcon />, color: '#64748b', bg: 'rgba(100,116,139,0.1)', label: 'Sans solde' },
      PAR: { icon: <ChildCareIcon />, color: '#06b6d4', bg: 'rgba(6,182,212,0.1)', label: 'Parental' },
      MAT: { icon: <ChildFriendlyIcon />, color: '#f43f5e', bg: 'rgba(244,63,94,0.1)', label: 'Maternité' },
    };
    return configs[code] || { icon: <EventIcon />, color: '#6b7280', bg: 'rgba(107,114,128,0.1)', label: code };
  };

  const totalCP = soldes.find(s => s.typeConge?.code === 'CP');
  const totalRTT = soldes.find(s => s.typeConge?.code === 'RTT');
  const annee = new Date().getFullYear();

  return (
    <div className="soldes-page">
      <div className="page-header">
        <h1>Mes soldes de congés</h1>
        <p className="subtitle">Année {annee} — Suivez vos droits et consommation en temps réel</p>
      </div>

      {error && <div className="alert alert-warning">{error}</div>}

      {/* Résumé rapide */}
      <div className="summary-banner">
        <div className="summary-item">
          <div className="summary-icon" style={{ color: 'var(--color-primary)' }}><BeachAccessIcon fontSize="large" /></div>
          <div>
            <div className="summary-value">{totalCP ? getSoldeRestant(totalCP).toFixed(1) : '—'}</div>
            <div className="summary-label">Jours CP restants</div>
          </div>
        </div>
        <div className="summary-divider" />
        <div className="summary-item">
          <div className="summary-icon" style={{ color: 'var(--color-secondary)' }}><FlashOnIcon fontSize="large" /></div>
          <div>
            <div className="summary-value">{totalRTT ? getSoldeRestant(totalRTT).toFixed(1) : '—'}</div>
            <div className="summary-label">Jours RTT restants</div>
          </div>
        </div>
        <div className="summary-divider" />
        <div className="summary-item">
          <div className="summary-icon" style={{ color: 'var(--text-tertiary)' }}><BarChartIcon fontSize="large" /></div>
          <div>
            <div className="summary-value">{soldes.reduce((acc, s) => acc + (s.soldeUtilise ?? 0), 0).toFixed(1)}</div>
            <div className="summary-label">Jours pris au total</div>
          </div>
        </div>
        <div className="summary-divider" />
        <div className="summary-item">
          <div className="summary-icon" style={{ color: 'var(--color-success)' }}><CheckCircleIcon fontSize="large" /></div>
          <div>
            <div className="summary-value">{soldes.reduce((acc, s) => acc + getSoldeRestant(s), 0).toFixed(1)}</div>
            <div className="summary-label">Total restant</div>
          </div>
        </div>
      </div>

      {/* Cartes de soldes */}
      {loading ? (
        <div className="loading-state">
          <div className="spinner" />
          <p>Chargement de vos soldes...</p>
        </div>
      ) : soldes.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon" style={{ color: 'var(--text-disabled)' }}><AssignmentIcon sx={{ fontSize: 48 }} /></div>
          <h3>Aucun solde disponible</h3>
          <p>Vos soldes de congés seront initialisés lors du premier calcul mensuel.</p>
        </div>
      ) : (
        <div className="soldes-grid">
          {soldes.map((solde) => {
            const cfg = getTypeConfig(solde.typeConge?.code);
            const restant = getSoldeRestant(solde);
            const pct = getProgressPercent(solde);
            return (
              <div key={solde.id} className="solde-card" style={{ '--card-color': cfg.color }}>
                <div className="solde-card-header">
                  <div className="solde-icon" style={{ background: cfg.bg }}>{cfg.icon}</div>
                  <div className="solde-type">
                    <h3>{solde.typeConge?.libelle || cfg.label}</h3>
                    <span className="solde-code">{solde.typeConge?.code}</span>
                  </div>
                </div>

                {/* Barre de progression */}
                <div className="progress-section">
                  <div className="progress-bar-bg">
                    <div
                      className="progress-bar-fill"
                      style={{ width: `${pct}%`, background: cfg.color }}
                    />
                  </div>
                  <div className="progress-labels">
                    <span>{pct.toFixed(0)}% restant</span>
                    <span>{solde.soldeUtilise?.toFixed(1)} pris</span>
                  </div>
                </div>

                {/* Stats */}
                <div className="solde-stats">
                  <div className="stat">
                    <div className="stat-val" style={{ color: cfg.color }}>{restant.toFixed(1)}</div>
                    <div className="stat-lbl">Jours restants</div>
                  </div>
                  <div className="stat-divider" />
                  <div className="stat">
                    <div className="stat-val">{solde.soldeAcquis?.toFixed(1)}</div>
                    <div className="stat-lbl">Acquis</div>
                  </div>
                  <div className="stat-divider" />
                  <div className="stat">
                    <div className="stat-val">{(solde.soldeUtilise ?? 0).toFixed(1)}</div>
                    <div className="stat-lbl">Utilisés</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Note */}
      <div className="info-note">
        <div className="info-note-icon"><InfoIcon fontSize="small" /></div>
        <p>Les congés payés sont calculés automatiquement le 1er de chaque mois ({(20/12).toFixed(2)} j/mois). Les RTT sont attribués au 1er janvier.</p>
      </div>

      <style>{`
        .soldes-page { max-width: 1100px; margin: 0 auto; }
        .page-header { margin-bottom: 2rem; }
        .page-header h1 { font-size: 1.8rem; font-weight: 700; color: var(--color-secondary); margin: 0 0 0.5rem; }
        .subtitle { color: var(--text-tertiary); margin: 0; }

        .alert { padding: 1rem 1.5rem; border-radius: 12px; margin-bottom: 1.5rem; }
        .alert-warning { background: rgba(245,158,11,0.1); border: 1px solid #f59e0b; color: #d97706; }

        .summary-banner { display: flex; background: white; border-radius: 20px; border: 1px solid #e5e7eb; padding: 1.5rem 2rem; margin-bottom: 2rem; gap: 1rem; justify-content: space-around; align-items: center; box-shadow: 0 1px 3px rgba(0,0,0,0.05); flex-wrap: wrap; }
        .summary-item { display: flex; align-items: center; gap: 0.75rem; }
        .summary-icon { font-size: 1.75rem; }
        .summary-value { font-size: 1.8rem; font-weight: 800; color: #111827; line-height: 1; }
        .summary-label { font-size: 0.8rem; color: #6b7280; margin-top: 0.2rem; }
        .summary-divider { width: 1px; height: 40px; background: #e5e7eb; }

        .loading-state { text-align: center; padding: 4rem; color: #6b7280; }
        .spinner { width:40px;height:40px;border:4px solid #e5e7eb;border-top-color:#10b981;border-radius:50%;animation:spin 0.8s linear infinite;margin:0 auto 1rem; }
        @keyframes spin { to { transform: rotate(360deg); } }

        .empty-state { text-align: center; padding: 4rem; background: white; border-radius: 20px; border: 1px solid #e5e7eb; }
        .empty-icon { font-size: 3rem; margin-bottom: 1rem; }
        .empty-state h3 { font-size: 1.2rem; color: #374151; margin: 0 0 0.5rem; }
        .empty-state p { color: #6b7280; }

        .soldes-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 1.25rem; margin-bottom: 1.5rem; }

        .solde-card { background: white; border-radius: 20px; border: 1px solid #e5e7eb; padding: 1.5rem; box-shadow: 0 1px 3px rgba(0,0,0,0.05); transition: transform 0.2s, box-shadow 0.2s; border-top: 4px solid var(--card-color); }
        .solde-card:hover { transform: translateY(-2px); box-shadow: 0 8px 24px rgba(0,0,0,0.08); }

        .solde-card-header { display: flex; align-items: center; gap: 1rem; margin-bottom: 1.25rem; }
        .solde-icon { width: 48px; height: 48px; border-radius: 14px; display: flex; align-items: center; justify-content: center; font-size: 1.5rem; flex-shrink: 0; }
        .solde-type h3 { margin: 0 0 0.2rem; font-size: 1rem; font-weight: 700; color: #111827; }
        .solde-code { font-size: 0.75rem; background: #f3f4f6; color: #6b7280; padding: 0.1rem 0.5rem; border-radius: 20px; font-weight: 600; }

        .progress-section { margin-bottom: 1.25rem; }
        .progress-bar-bg { height: 8px; background: #f3f4f6; border-radius: 4px; overflow: hidden; margin-bottom: 0.4rem; }
        .progress-bar-fill { height: 100%; border-radius: 4px; transition: width 0.5s ease; }
        .progress-labels { display: flex; justify-content: space-between; font-size: 0.78rem; color: #9ca3af; }

        .solde-stats { display: flex; align-items: center; gap: 0.5rem; }
        .stat { flex: 1; text-align: center; }
        .stat-val { font-size: 1.4rem; font-weight: 800; color: #374151; }
        .stat-lbl { font-size: 0.75rem; color: #9ca3af; margin-top: 0.2rem; }
        .stat-divider { width: 1px; height: 30px; background: #e5e7eb; }

        .info-note { display: flex; align-items: flex-start; gap: 0.75rem; background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 12px; padding: 1rem 1.25rem; }
        .info-note span { font-size: 1.1rem; flex-shrink: 0; }
        .info-note p { margin: 0; font-size: 0.85rem; color: #1e40af; line-height: 1.6; }

        @media (max-width: 768px) {
          .summary-banner { gap: 1.5rem; }
          .summary-divider { display: none; }
          .soldes-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
};

export default MesSoldes;
