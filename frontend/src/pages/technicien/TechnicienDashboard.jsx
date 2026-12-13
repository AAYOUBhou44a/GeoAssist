import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { interventionService, technicienService } from '../../services/api';
import { ErrorMessage, Loading } from '../../components/Feedback';
import { PageTitle, Stat, Status } from '../client/ClientDashboard';
import MapView from '../../components/MapView';
import { useAuth } from '../../context/useAuth';

export default function TechnicienDashboard() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [available, setAvailable] = useState(false);
  const [error, setError] = useState(null);
  const [position, setPosition] = useState(user.position);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    async function loadInterventions() {
      try {
        const response = await interventionService.list();
        setItems(response.data || []);
      } catch (err) {
        setError(err);
      } finally {
        setLoading(false);
      }
    }

    loadInterventions();
  }, []);
  const toggle = async () => {
    try {
      const response = await technicienService.availability(!available);
      setAvailable(response.data.disponibilite);
    } catch (err) {
      setError(err);
    }
  };
  const locate = () => {
    if (!navigator.geolocation)
      return setError(
        new Error('La géolocalisation est indisponible sur ce navigateur.')
      );
    navigator.geolocation.getCurrentPosition(
      async (geo) => {
        try {
          const response = await technicienService.position([
            geo.coords.longitude,
            geo.coords.latitude,
          ]);
          setPosition(response.data.position);
        } catch (err) {
          setError(err);
        }
      },
      () => setError(new Error('Autorisation de géolocalisation refusée.'))
    );
  };
  if (loading) return <Loading />;
  const active = items.find((item) =>
    ['AFFECTEE', 'EN_COURS'].includes(item.statut)
  );
  return (
    <>
      <PageTitle
        title="Tableau de bord technicien"
        subtitle="Gérez votre disponibilité et vos missions."
        actions={
          <Link className="button primary" to="/technicien/proches">
            Rechercher une mission
          </Link>
        }
      />
      <ErrorMessage error={error} />
      <section className="panel availability">
        <div>
          <span className={`availability-dot ${available ? 'on' : ''}`}></span>
          <strong>{available ? 'Disponible' : 'Indisponible'}</strong>
          <p className="muted">
            Activez votre disponibilité pour recevoir des missions.
          </p>
        </div>
        <button
          className={available ? 'secondary' : 'primary'}
          onClick={toggle}
        >
          {available ? 'Devenir indisponible' : 'Activer ma disponibilité'}
        </button>
      </section>
      <section className="stats-grid">
        <Stat label="Mission active" value={active ? 1 : 0} />
        <Stat
          label="Missions terminées"
          value={items.filter((item) => item.statut === 'TERMINEE').length}
        />
        <Stat label="Position" value={position ? 'Enregistrée' : 'Manquante'} />
      </section>
      {position ? (
        <section className="panel">
          <h2>Ma position</h2>
          <MapView location={position} height={260} />
          <button className="secondary locate-button" onClick={locate}>
            Actualiser ma position
          </button>
        </section>
      ) : (
        <section className="panel empty-state">
          <p>Enregistrez votre position pour rechercher des missions.</p>
          <button className="primary" onClick={locate}>
            Partager ma position
          </button>
        </section>
      )}
      {active && (
        <section className="panel">
          <h2>Mission active</h2>
          <div className="list-card">
            <div>
              <h3>{active.titre}</h3>
              <p>{active.site?.nom}</p>
              <Status value={active.statut} />
            </div>
            <Link to={`/technicien/interventions/${active._id}`}>Ouvrir</Link>
          </div>
        </section>
      )}
    </>
  );
}
