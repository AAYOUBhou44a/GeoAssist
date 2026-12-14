import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { secteurService, siteService } from '../../services/api';
import MapView from '../../components/MapView';
import { ErrorMessage, Loading, Empty } from '../../components/Feedback';
import { PageTitle } from './ClientDashboard';

const empty = {
  nom: '',
  adresse: '',
  secteur: '',
  location: { type: 'Point', coordinates: [-7.5898, 33.5731] },
};
export default function Sites() {
  const [sites, setSites] = useState([]);
  const [secteurs, setSecteurs] = useState([]);
  const [form, setForm] = useState(empty);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  useEffect(() => {
    async function loadSites() {
      try {
        const sitesResponse = await siteService.list();
        const secteursResponse = await secteurService.list();
        setSites(sitesResponse.data || []);
        setSecteurs(secteursResponse.data || []);
      } catch (err) {
        setError(err);
      } finally {
        setLoading(false);
      }
    }

    loadSites();
  }, []);
  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await siteService.create(form);
      setMessage('Site créé avec succès.');
      setForm(empty);
      const response = await siteService.list();
      setSites(response.data || []);
    } catch (err) {
      setError(err);
    } finally {
      setSaving(false);
    }
  };
  if (loading) return <Loading />;
  return (
    <>
      <PageTitle
        title="Mes sites"
        subtitle="Gérez les lieux concernés par vos interventions."
      />
      <ErrorMessage error={error} />
      {message && <div className="alert success">{message}</div>}
      <div className="two-columns">
        <section className="panel">
          <h2>Sites enregistrés</h2>
          {sites.length ? (
            <div className="cards-list">
              {sites.map((site) => (
                <article className="list-card" key={site._id}>
                  <div>
                    <h3>{site.nom}</h3>
                    <p>{site.adresse}</p>
                    <span className="muted">
                      {site.secteur?.libelle || 'Secteur non renseigné'}
                    </span>
                  </div>
                  <Link to={`/client/sites/${site._id}`}>Modifier</Link>
                </article>
              ))}
            </div>
          ) : (
            <Empty>Vous n'avez pas encore de site.</Empty>
          )}
        </section>
        <div className="site-editor">
          <section className="panel site-map-panel">
            <MapView
              location={form.location}
              onSelect={(coordinates) =>
                setForm({ ...form, location: { type: 'Point', coordinates } })
              }
              height={300}
            />
          </section>
          <section className="panel">
            <h2>Nouveau site</h2>
            <form onSubmit={submit}>
              <div className="form-row">
                <label>
                  Nom du site
                  <input
                    required
                    value={form.nom}
                    onChange={(e) => setForm({ ...form, nom: e.target.value })}
                  />
                </label>
                <label>
                  Adresse
                  <input
                    required
                    value={form.adresse}
                    onChange={(e) => setForm({ ...form, adresse: e.target.value })}
                  />
                </label>
              </div>
              <label>
                Secteur (actifs uniquement)
                <select
                  required
                  value={form.secteur}
                  onChange={(e) => setForm({ ...form, secteur: e.target.value })}
                >
                  <option value="">Choisir un secteur</option>
                  {secteurs.map((item) => (
                    <option key={item._id} value={item._id}>
                      {item.libelle}
                    </option>
                  ))}
                </select>
              </label>
              <p className="hint">Cliquez sur la carte pour placer le site.</p>
              <button className="primary" disabled={saving}>
                {saving ? 'Enregistrement...' : 'Ajouter le site'}
              </button>
            </form>
          </section>
        </div>
      </div>
    </>
  );
}
