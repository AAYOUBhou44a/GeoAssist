import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { interventionService } from '../../services/api';
import { Empty, ErrorMessage, Loading } from '../../components/Feedback';
import { PageTitle, Status } from './ClientDashboard';

export default function Interventions() {
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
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
  if (loading) return <Loading />;
  const visible = items.filter((item) => !filter || item.statut === filter);
  return (
    <>
      <PageTitle
        title="Mes interventions"
        subtitle="Retrouvez l'historique de vos demandes."
      />
      <ErrorMessage error={error} />
      <section className="panel">
        <div className="panel-heading">
          <h2>Demandes ({visible.length})</h2>
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="">Tous les statuts</option>
            <option value="A_PRENDRE_EN_CHARGE">À prendre en charge</option>
            <option value="AFFECTEE">Affectées</option>
            <option value="EN_COURS">En cours</option>
            <option value="TERMINEE">Terminées</option>
          </select>
        </div>
        {visible.length ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Titre</th>
                  <th>Site</th>
                  <th>Secteur</th>
                  <th>Statut</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((item) => (
                  <tr key={item._id}>
                    <td>
                      <Link to={`/client/interventions/${item._id}`}>
                        {item.titre}
                      </Link>
                    </td>
                    <td>{item.site?.nom || '—'}</td>
                    <td>{item.secteur?.libelle || '—'}</td>
                    <td>
                      <Status value={item.statut} />
                    </td>
                    <td>
                      {new Date(item.createdAt).toLocaleDateString('fr-FR')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty>Aucune intervention trouvée.</Empty>
        )}
      </section>
    </>
  );
}
