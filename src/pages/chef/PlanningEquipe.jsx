import TeamPlanning from '../shared/TeamPlanning';
import { 
  Event as EventIcon, 
  Lightbulb as LightbulbIcon 
} from '@mui/icons-material';

export const PlanningEquipe = () => {
  return (
    <div className="page-container">
      <header className="page-header">
        <div className="flex items-center gap-3">
          <EventIcon sx={{ color: 'var(--color-primary)', fontSize: 32 }} />
          <h1>Planning d'équipe</h1>
        </div>
        <p className="subtitle">Visualisez la présence de vos collaborateurs (Bureau, Télétravail, Congés) sur le mois en cours.</p>
      </header>
      
      <div className="card" style={{ padding: '0', overflow: 'hidden' }}>
        <TeamPlanning />
      </div>

      <div className="card mt-4" style={{ padding: '1.5rem', background: 'var(--color-info-muted)', border: '1px solid var(--color-info-muted)' }}>
        <h4 className="flex items-center gap-2" style={{ margin: 0, fontSize: '0.9rem', color: 'var(--color-info)' }}>
          <LightbulbIcon sx={{ fontSize: 18 }} /> Astuce de gestion
        </h4>
        <p style={{ margin: '0.5rem 0 0', fontSize: '0.85rem', color: 'var(--color-info)', opacity: 0.8 }}>
          Utilisez ce planning pour équilibrer la présence au bureau et respecter la capacité maximale (10 places). 
          Les conflits d'équipe (A/B) sont automatiquement mis en avant lors de la validation des demandes.
        </p>
      </div>
    </div>
  );
};

export default PlanningEquipe;
