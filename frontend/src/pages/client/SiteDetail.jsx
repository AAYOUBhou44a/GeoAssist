import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { secteurService, siteService } from '../../services/api';
import MapView from '../../components/MapView';
import { ErrorMessage, Loading } from '../../components/Feedback';
import { PageTitle } from './ClientDashboard';

export default function SiteDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [site, setSite] = useState(null);
  const [secteurs, setSecteurs] = useState([]);
  const [form, setForm] = useState(null);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  useEffect(() => {
    async function loadSite() {
      try {
        const sitesResponse = await siteService.list();
        const secteursResponse = await secteurService.list();
        const sites = sitesResponse.data || [];
        const found = sites.find((item) => item._id === id);

        if (!found) {
          throw new Error('Site introuvable');
        }

        setSite(found);
        setForm({
          nom: found.nom,
          adresse: found.adresse,
          secteur: found.secteur ? found.secteur._id || found.secteur : '',
          location: found.location,
        });
        setSecteurs(secteursResponse.data || []);
      } catch (err) {
        setError(err);
      }
    }

    loadSite();
  }, [id]);
  if (!form)
    return error ? (
      <>
        <ErrorMessage error={error} />
        <button className="secondary" onClick={() => navigate(-1)}>
          Retour
        </button>
      </>
    ) : (
      <Loading />
    );
  const locked = site.positionFigee;
  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const changes = { nom: form.nom, adresse: form.adresse };
      if (!locked) {
        changes.secteur = form.secteur;
        changes.location = form.location;
      }
      await siteService.update(id, changes);
      setMessage('Site modifié avec succès.');
    } catch (err) {
      setError(err);
    } finally {
      setSaving(false);
    }
  };
  return (
    <>
      <PageTitle
        title={site.nom}
        subtitle="Consultez et modifiez les informations de ce site."
      />
      <ErrorMessage error={error} />
      {message && <div className="alert success">{message}</div>}
      <section className="panel form-panel">
        <form onSubmit={submit}>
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
          <label>
            Secteur
            <select
              disabled={locked}
              required
              value={form.secteur}
              onChange={(e) => setForm({ ...form, secteur: e.target.value })}
            >
              {secteurs.map((item) => (
                <option key={item._id} value={item._id}>
                  {item.libelle}
                </option>
              ))}
            </select>
          </label>
          {locked && (
            <p className="hint">
              Le secteur et la position sont verrouillés depuis la première
              intervention.
            </p>
          )}
          <MapView
            location={form.location}
            onSelect={
              locked
                ? undefined
                : (coordinates) =>
                    setForm({
                      ...form,
                      location: { type: 'Point', coordinates },
                    })
            }
            height={280}
          />
          <button className="primary" disabled={saving}>
            {saving ? 'Enregistrement...' : 'Enregistrer les modifications'}
          </button>
        </form>
      </section>
    </>
  );
}
