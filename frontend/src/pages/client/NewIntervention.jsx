import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { interventionService, siteService } from '../../services/api';
import { ErrorMessage } from '../../components/Feedback';
import { PageTitle } from './ClientDashboard';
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
  return (
    <>
      <PageTitle
        title="Nouveau signalement"
        subtitle="Décrivez le problème rencontré sur l'un de vos sites."
      />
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
    </>
  );
}
