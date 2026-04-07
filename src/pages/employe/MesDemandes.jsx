import authService from '../../services/authService';
import { 
  Assignment as AssignmentIcon, 
  Search as SearchIcon, 
  Home as HomeIcon, 
  Event as EventIcon 
} from '@mui/icons-material';

export const MesDemandes = () => {
  const [tabValue, setTabValue] = useState('TOUTES');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [demandes, setDemandes] = useState([]);

  useEffect(() => {
    const loadDemandes = async () => {
      setLoading(true);
      setError('');
      try {
        const user = authService.getCurrentUser();
        if (!user?.id) throw new Error('Utilisateur non connecté');

        const response = await demandeService.getByUser(user.id);
        const data = Array.isArray(response?.data) ? response.data : [];
        setDemandes(data.sort((a, b) => new Date(b.dateCreation) - new Date(a.dateCreation)));
      } catch (err) {
        setError('Erreur lors du chargement des demandes.');
      } finally {
        setLoading(false);
      }
    };
    loadDemandes();
  }, []);

  const filteredDemandes = useMemo(() => {
    return demandes.filter((d) => {
      const matchesSearch = 
        (d.typeDemande || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (d.commentaire || '').toLowerCase().includes(searchTerm.toLowerCase());
      
      if (tabValue === 'TOUTES') return matchesSearch;
      return matchesSearch && d.statut === tabValue;
    });
  }, [demandes, searchTerm, tabValue]);

  const stats = useMemo(() => ({
    total: demandes.length,
    enAttente: demandes.filter((d) => d.statut === 'En_ATTENTE').length,
    validees: demandes.filter((d) => d.statut === 'VALIDEE').length,
  }), [demandes]);

  const getStatusBadge = (statut) => {
    const s = statut?.toLowerCase();
    if (s === 'validee') return <span className="badge badge-success">Validée</span>;
    if (s === 'refusee') return <span className="badge badge-danger">Refusée</span>;
    if (s === 'en_attente') return <span className="badge badge-warning">En attente</span>;
    return <span className="badge">{statut}</span>;
  };

  if (loading) return <div className="page-container"><div className="empty-state"><div className="spinner" /></div></div>;

  return (
    <div className="page-container">
      <header className="page-header">
        <h1>Mes demandes</h1>
        <p className="subtitle">Historique et suivi de vos demandes d'absence et de télétravail.</p>
      </header>

      <div className="stats-row mb-4">
        <div className="stat-card">
          <div className="stat-value">{stats.total}</div>
          <div className="stat-label">Total des demandes</div>
        </div>
        <div className="stat-card">
          <div className="stat-value" style={{ color: 'var(--color-warning)' }}>{stats.enAttente}</div>
          <div className="stat-label">En attente</div>
        </div>
        <div className="stat-card" style={{ borderLeft: '4px solid var(--color-success)' }}>
          <div className="stat-value" style={{ color: 'var(--color-success)' }}>{stats.validees}</div>
          <div className="stat-label">Demandes validées</div>
        </div>
      </div>

      <div className="toolbar-card">
        <div className="tabs">
          {['TOUTES', 'En_ATTENTE', 'VALIDEE', 'REFUSEE'].map((tab) => (
            <button
              key={tab}
              className={`tab ${tabValue === tab ? 'active' : ''}`}
              onClick={() => setTabValue(tab)}
            >
              {tab.replace('En_ATTENTE', 'En attente').replace('VALIDEE', 'Validées').replace('REFUSEE', 'Refusées').replace('TOUTES', 'Toutes')}
            </button>
          ))}
        </div>
        <div className="search-box">
          <SearchIcon sx={{ color: 'var(--text-tertiary)', fontSize: 20 }} />
          <input
            type="text"
            placeholder="Filtrer mes demandes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
      </div>

      <div className="card table-card">
        <table className="data-table">
          <thead>
            <tr>
              <th>Type</th>
              <th>Période</th>
              <th>Durée</th>
              <th>Statut</th>
              <th>Commentaire</th>
            </tr>
          </thead>
          <tbody>
            {filteredDemandes.length === 0 ? (
              <tr><td colSpan="5" className="text-center" style={{ padding: '3rem' }}>Aucune demande trouvée.</td></tr>
            ) : (
              filteredDemandes.map(d => (
                <tr key={d.id}>
                  <td>
                    <span className={`badge ${d.typeDemande === 'TELETRAVAIL' ? 'badge-sky' : 'badge-violet'}`} style={{ gap: '8px' }}>
                      {d.typeDemande === 'TELETRAVAIL' ? <HomeIcon sx={{ fontSize: 16 }} /> : <EventIcon sx={{ fontSize: 16 }} />}
                      {d.typeDemande === 'TELETRAVAIL' ? 'Télétravail' : (d.typeConge?.libelle || 'Congé')}
                    </span>
                  </td>
                  <td>
                     <div style={{ fontSize: '0.85rem' }}>{d.dateDebut} <span style={{ color: 'var(--text-tertiary)' }}>→</span> {d.dateFin}</div>
                  </td>
                  <td><span className="jours-badge">{d.nombreJours || '-'}j</span></td>
                  <td>{getStatusBadge(d.statut)}</td>
                  <td style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', maxWidth: '200px' }} className="truncate">
                    {d.commentaire || d.motif || '-'}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default MesDemandes;
