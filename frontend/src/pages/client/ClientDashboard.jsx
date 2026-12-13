import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { interventionService, siteService } from '../../services/api';
import { Empty, ErrorMessage, Loading } from '../../components/Feedback';

export default function ClientDashboard() {
  const [data, setData] = useState({ sites: [], interventions: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  useEffect(() => {
    async function loadData() {
      try {
        const sitesResponse = await siteService.list();
        const interventionsResponse = await interventionService.list();

        setData({
          sites: sitesResponse.data || [],
          interventions: interventionsResponse.data || [],
        });
      } catch (err) {
        setError(err);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);
  if (loading) return <Loading />;
  const { interventions } = data;
  const count = (status) =>
    interventions.filter((item) => item.statut === status).length;
  return (
    <>
      <PageTitle
        title="Tableau de bord"
        subtitle="Suivez vos sites et vos demandes d'intervention."
        actions={
          <>
            <Link className="button secondary" to="/client/sites">
              Gérer mes sites
            </Link>
            <Link
              className="button primary"
              to="/client/interventions/nouvelle"
            >
              + Nouveau signalement
            </Link>
          </>
        }
      />
      <ErrorMessage error={error} />
      <section className="stats-grid">
        <Stat label="Sites enregistrés" value={data.sites.length} />
        <Stat label="Interventions" value={interventions.length} />
        <Stat label="En attente" value={count('A_PRENDRE_EN_CHARGE')} />
        <Stat label="En cours" value={count('EN_COURS')} />
        <Stat label="Terminées" value={count('TERMINEE')} />
      </section>
      <section className="panel">
        <div className="panel-heading">
          <h2>Dernières interventions</h2>
          <Link to="/client/interventions">Tout voir</Link>
        </div>
        {interventions.length ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Titre</th>
                  <th>Site</th>
                  <th>Statut</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {interventions.slice(0, 5).map((item) => (
                  <tr key={item._id}>
                    <td>{item.titre}</td>
                    <td>{item.site?.nom || '—'}</td>
                    <td>
                      <Status value={item.statut} />
                    </td>
                    <td>
                      <Link to={`/client/interventions/${item._id}`}>
                        Détails
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty>Aucune intervention pour le moment.</Empty>
        )}
      </section>
    </>
  );
}

export function PageTitle({ title, subtitle, actions }) {
  return (
    <header className="page-title">
      <div>
        <p className="eyebrow">GeoAssist</p>
        <h1>{title}</h1>
        <p className="muted">{subtitle}</p>
      </div>
      <div className="actions">{actions}</div>
    </header>
  );
}
export function Stat({ label, value }) {
  return (
    <div className="stat-card">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}
export function Status({ value }) {
  const labels = {
    A_PRENDRE_EN_CHARGE: 'À prendre en charge',
    AFFECTEE: 'Affectée',
    EN_COURS: 'En cours',
    TERMINEE: 'Terminée',
  };
  return (
    <span className={`status status-${value}`}>{labels[value] || value}</span>
  );
}
