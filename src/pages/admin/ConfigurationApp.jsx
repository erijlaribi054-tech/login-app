import configService from '../../services/configService';
import soldeService from '../../services/soldeService';
import { 
  Settings as SettingsIcon 
} from '@mui/icons-material';

export const ConfigurationApp = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [calcul, setCalcul] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  
  const [form, setForm] = useState({
    maxJoursTeletravailSemaine: 2,
    nbPlacesPresentiel: 10,
    joursAcquisParMoisCP: 1.67,
    joursRttAnnuel: 10,
    teletravailActif: true,
    validationAutoTeletravail: false,
  });

  useEffect(() => {
    fetchConfig();
  }, []);

  const fetchConfig = async () => {
    try {
      setLoading(true);
      const data = await configService.getConfiguration();
      setForm({
        maxJoursTeletravailSemaine: data.maxJoursTeletravailSemaine ?? 2,
        nbPlacesPresentiel: data.nbPlacesPresentiel ?? 10,
        joursAcquisParMoisCP: data.joursAcquisParMoisCP ?? 1.67,
        joursRttAnnuel: data.joursRttAnnuel ?? 10,
        teletravailActif: data.teletravailActif ?? true,
        validationAutoTeletravail: data.validationAutoTeletravail ?? false,
      });
    } catch (err) {
      setError('Erreur de chargement des paramètres.');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      await configService.updateConfiguration(form);
      setSuccess('Paramètres système mis à jour avec succès.');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError("Erreur d'enregistrement.");
    } finally {
      setSaving(false);
    }
  };

  const handleCalculMensuel = async () => {
    if (!window.confirm('Déclencher manuellement le calcul des soldes ?')) return;
    setCalcul(true);
    try {
      await soldeService.calculerMensuel();
      setSuccess('Soldes recalculés pour tous les employés.');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError("Erreur lors du calcul.");
    } finally {
      setCalcul(false);
    }
  };

  if (loading) return <div className="page-container"><div className="empty-state"><div className="spinner" /></div></div>;

  return (
    <div className="page-container" style={{ maxWidth: '1000px' }}>
      <header className="page-header">
        <div className="flex items-center gap-3">
          <SettingsIcon sx={{ color: 'var(--color-primary)', fontSize: 32 }} />
          <h1>Configuration Système</h1>
        </div>
        <p className="subtitle">Gérez les quotas, la capacité des bureaux et les règles d'acquisition de congés.</p>
      </header>

      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="grid gap-2" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))' }}>
        
        {/* Télétravail & Bureau */}
        <div className="card">
          <div className="card-header pb-4 mb-4" style={{ borderBottom: '1px solid var(--border-light)' }}>
            <h3 className="card-title">Télétravail & Bureau</h3>
          </div>
          <div className="flex flex-col gap-4">
            <div className="form-group">
              <label className="form-label">Quota Télétravail (jours / semaine)</label>
              <input 
                type="number" className="form-input" 
                value={form.maxJoursTeletravailSemaine}
                onChange={(e) => setForm({...form, maxJoursTeletravailSemaine: parseInt(e.target.value)})}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Capacité Présentielle (places max.)</label>
              <input 
                type="number" className="form-input" 
                value={form.nbPlacesPresentiel}
                onChange={(e) => setForm({...form, nbPlacesPresentiel: parseInt(e.target.value)})}
              />
            </div>
            <div className="flex items-center justify-between p-3" style={{ background: 'var(--bg-muted)', borderRadius: 'var(--radius-md)' }}>
              <span className="text-secondary" style={{ fontSize: '0.85rem' }}>Activer le module télétravail</span>
              <button 
                className={`btn btn-sm ${form.teletravailActif ? 'btn-primary' : 'btn-ghost'}`}
                onClick={() => setForm({...form, teletravailActif: !form.teletravailActif})}
              >
                {form.teletravailActif ? 'ACTIF' : 'INACTIF'}
              </button>
            </div>
          </div>
        </div>

        {/* Congés & RTT */}
        <div className="card">
          <div className="card-header pb-4 mb-4" style={{ borderBottom: '1px solid var(--border-light)' }}>
            <h3 className="card-title">Règles d'Acquisition</h3>
          </div>
          <div className="flex flex-col gap-4">
            <div className="form-group">
              <label className="form-label">Congés Payés acquis / mois</label>
              <input 
                type="number" step="0.01" className="form-input" 
                value={form.joursAcquisParMoisCP}
                onChange={(e) => setForm({...form, joursAcquisParMoisCP: parseFloat(e.target.value)})}
              />
              <p className="text-tertiary mt-1" style={{ fontSize: '0.75rem' }}>Légal : 2.08j/mois soit 25j/an.</p>
            </div>
            <div className="form-group">
              <label className="form-label">RTT annuels (forfait)</label>
              <input 
                type="number" className="form-input" 
                value={form.joursRttAnnuel}
                onChange={(e) => setForm({...form, joursRttAnnuel: parseInt(e.target.value)})}
              />
            </div>
            <div className="p-3" style={{ background: 'var(--color-primary-muted)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-primary-muted)' }}>
               <h4 style={{ margin: 0, fontSize: '0.8rem', color: 'var(--color-primary)' }}>Total Annuel Estimé</h4>
               <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-primary)' }}>
                 {((form.joursAcquisParMoisCP * 12) + form.joursRttAnnuel).toFixed(1)} jours
               </div>
            </div>
          </div>
        </div>

        {/* Maintenance */}
        <div className="card" style={{ gridColumn: '1 / -1' }}>
          <div className="card-header pb-4 mb-4" style={{ borderBottom: '1px solid var(--border-light)' }}>
            <h3 className="card-title">Maintenance du Système</h3>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <h4 style={{ margin: 0, fontSize: '0.9rem' }}>Recalcul mensuel des soldes</h4>
              <p className="text-tertiary" style={{ fontSize: '0.8rem', margin: '0.25rem 0 0' }}>Déclenche manuellement l'attribution des jours pour tous les collaborateurs.</p>
            </div>
            <button 
              className="btn btn-secondary" 
              onClick={handleCalculMensuel}
              disabled={calcul}
            >
              {calcul ? 'Calcul en cours...' : 'Lancer maintenant'}
            </button>
          </div>
        </div>

      </div>

      <div className="flex justify-end gap-2 mt-8">
        <button className="btn btn-ghost" onClick={fetchConfig}>Annuler</button>
        <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
          {saving ? 'Enregistrement...' : 'Enregistrer la configuration'}
        </button>
      </div>

      <style>{`
        .grid { display: grid; gap: 1.5rem; }
      `}</style>
    </div>
  );
};

export default ConfigurationApp;
