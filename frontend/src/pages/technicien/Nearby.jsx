import { useState } from 'react';
import { Link } from 'react-router-dom';
import { interventionService } from '../../services/api';
import MapView from '../../components/MapView';
import { Empty, ErrorMessage } from '../../components/Feedback';
import { PageTitle, Status } from '../client/ClientDashboard';
import { useAuth } from '../../context/useAuth';
export default function Nearby() {
  const { user } = useAuth();
  const [rayon, setRayon] = useState(5);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const search = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const response = await interventionService.nearby(rayon);
      setItems(response.data || []);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };
  const take = async (item) => {
    if (!window.confirm(`Prendre en charge « ${item.titre} » ?`)) return;
    try {
      await interventionService.take(item._id, rayon);
      setItems(items.filter((current) => current._id !== item._id));
    } catch (err) {
      setError(err);
    }
  };
  return (
    <>
      <PageTitle
        title="Interventions à proximité"
        subtitle="Trouvez les interventions disponibles autour de votre position."
      />
      <section className="panel search-panel">
        <ErrorMessage error={error} />
        <form onSubmit={search}>
          <label>
            Rayon de recherche : <strong>{rayon} km</strong>
            <input
              type="range"
              min="0.1"
              max="50"
              step="0.1"
              value={rayon}
              onChange={(e) => setRayon(e.target.value)}
            />
          </label>
          <button
            className="primary"
            disabled={loading || !user.position || !user.disponibilite}
          >
            {loading ? 'Recherche...' : 'Rechercher'}
          </button>
        </form>
        {(!user.position || !user.disponibilite) && (
          <p className="hint">
            Vous devez être disponible et avoir enregistré votre position.
          </p>
        )}
      </section>
      {items.length > 0 && (
        <section className="panel">
          <MapView markers={items} height={300} />
        </section>
      )}
      <section className="panel">
        <h2>Résultats</h2>
        {items.length ? (
          <div className="cards-list">
            {items.map((item) => (
              <article className="list-card" key={item._id}>
                <div>
                  <h3>{item.titre}</h3>
                  <p>{item.description}</p>
                  <Status value={item.statut} />{' '}
                  <span className="distance">{item.distanceKm} km</span>
                </div>
                <div className="actions">
                  <Link
                    className="button secondary"
                    to={`/technicien/interventions/${item._id}`}
                  >
                    Détails
                  </Link>
                  <button className="primary" onClick={() => take(item)}>
                    Prendre
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <Empty>Aucune intervention disponible dans ce rayon.</Empty>
        )}
      </section>
    </>
  );
}
