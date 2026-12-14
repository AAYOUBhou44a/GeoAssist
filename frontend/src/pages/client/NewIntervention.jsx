import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { interventionService, siteService } from '../../services/api';
import { ErrorMessage } from '../../components/Feedback';
import { PageTitle } from './ClientDashboard';
import MapView from '../../components/MapView';
export default function NewIntervention() {
  const navigate = useNavigate();
  const [sites, setSites] = useState([]);
  const [form, setForm] = useState({ titre: '', description: '', site: '' });
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    async function loadSites() {
      try {
        const response = await siteService.list();
        setSites(response.data || []);
      } catch (err) {
        setError(err);
      }
    }

    loadSites();
  }, []);
  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const result = await interventionService.create(form);
      navigate(`/client/interventions/${result.data._id}`);
    } catch (err) {
      setError(err);
    } finally {
      setSaving(false);
    }
  };
  const selectedSite = sites.find((site) => site._id === form.site);
  return (
    <>
      <PageTitle
        title="Signaler une panne"
        subtitle="L'intervention est créée avec le statut « À prendre en charge »."
      />
      <div className="report-layout">
        <section className="panel form-panel">
          <ErrorMessage error={error} />
          <form onSubmit={submit}>
          <label>
            Titre
            <input
              required
              minLength="2"
              value={form.titre}
              onChange={(e) => setForm({ ...form, titre: e.target.value })}
            />
          </label>
          <label>
            Site concerné
            <select
              required
              value={form.site}
              onChange={(e) => setForm({ ...form, site: e.target.value })}
            >
              <option value="">Choisir un site</option>
              {sites.map((site) => (
                <option key={site._id} value={site._id}>
                  {site.nom}
                </option>
              ))}
            </select>
          </label>
          <label>
            Description
            <textarea
              required
              rows="7"
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
            />
          </label>
          <button className="primary" disabled={saving || !sites.length}>
            {saving ? 'Envoi...' : 'Déclarer l’intervention'}
          </button>
          </form>
        </section>
        <section className="panel report-map-panel">
          <div className="panel-heading">
            <h2>{selectedSite ? selectedSite.nom : 'Site concerné'}</h2>
            {selectedSite && <span className="muted">{selectedSite.adresse}</span>}
          </div>
          <MapView location={selectedSite?.location} height={440} />
        </section>
      </div>
    </>
  );
}
