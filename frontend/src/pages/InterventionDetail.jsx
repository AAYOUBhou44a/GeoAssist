import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { interventionService } from '../services/api';
import MapView from '../components/MapView';
import { ErrorMessage, Loading } from '../components/Feedback';
import { Status } from './client/ClientDashboard';
import { useAuth } from '../context/useAuth';

export default function InterventionDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [item, setItem] = useState(null);
  const [note, setNote] = useState('');
  const [error, setError] = useState(null);
  const [sending, setSending] = useState(false);
  useEffect(() => {
    async function loadIntervention() {
      try {
        const response = await interventionService.detail(id);
        setItem(response.data);
      } catch (err) {
        setError(err);
      }
    }

    loadIntervention();
  }, [id]);
  if (!item)
    return error ? (
      <>
        <ErrorMessage error={error} />
        <Link to="..">Retour</Link>
      </>
    ) : (
      <Loading />
    );
  const addNote = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      await interventionService.note(id, note);
      setNote('');
      const response = await interventionService.detail(id);
      setItem(response.data);
    } catch (err) {
      setError(err);
    } finally {
      setSending(false);
    }
  };
  const changeStatus = async (statut) => {
    if (
      !window.confirm(
        statut === 'TERMINEE'
          ? 'Confirmer la clôture de cette intervention ?'
          : 'Démarrer cette intervention ?'
      )
    )
      return;
    try {
      await interventionService.status(id, statut);
      const response = await interventionService.detail(id);
      setItem(response.data);
    } catch (err) {
      setError(err);
    }
  };
  const technician = user.role === 'TECHNICIEN';
  const historique = Array.isArray(item.historique) ? item.historique : [];
  return (
    <>
      <div className="back-link" onClick={() => navigate(-1)}>
        ← Retour
      </div>
      <header className="page-title">
        <div>
          <p className="eyebrow">Intervention</p>
          <h1>{item.titre || 'Intervention'}</h1>
          <Status value={item.statut} />
        </div>
        <div className="actions">
          {technician && item.statut === 'AFFECTEE' && (
            <button
              className="primary"
              onClick={() => changeStatus('EN_COURS')}
            >
              Démarrer
            </button>
          )}
          {technician && item.statut === 'EN_COURS' && (
            <button
              className="primary"
              onClick={() => changeStatus('TERMINEE')}
            >
              Clôturer
            </button>
          )}
        </div>
      </header>
      <ErrorMessage error={error} />
      <div className="detail-grid">
        <section className="panel">
          <h2>Détails</h2>
          <dl className="details">
            <dt>Description</dt>
            <dd>{item.description || '—'}</dd>
            <dt>Site</dt>
            <dd>
              {item.site?.nom || '—'}
              {item.site?.adresse ? ` — ${item.site.adresse}` : ''}
            </dd>
            <dt>Secteur</dt>
            <dd>{item.secteur?.libelle || '—'}</dd>
            <dt>Technicien</dt>
            <dd>{item.technicien?.nom || 'Non affecté'}</dd>
            <dt>Créée le</dt>
            <dd>
              {item.createdAt
                ? new Date(item.createdAt).toLocaleString('fr-FR')
                : '—'}
            </dd>
            {item.dateCloture && (
              <>
                <dt>Clôturée le</dt>
                <dd>{new Date(item.dateCloture).toLocaleString('fr-FR')}</dd>
              </>
            )}
          </dl>
          {item.location && <MapView location={item.location} height={250} />}
        </section>
        <section className="panel">
          <h2>Historique et notes</h2>
          <div className="timeline">
            {historique.length ? (
              historique.map((event, index) => (
                <div
                  className="timeline-item"
                  key={event._id || `${event.date}-${index}`}
                >
                  <strong>
                    {event.type === 'NOTE' ? (
                      event.texte
                    ) : (
                      <Status value={event.statut} />
                    )}
                  </strong>
                  <span>
                    {event.acteur?.nom || 'Utilisateur'} ·{' '}
                    {event.date
                      ? new Date(event.date).toLocaleString('fr-FR')
                      : 'Date inconnue'}
                  </span>
                </div>
              ))
            ) : (
              <p className="empty-state">Aucun historique disponible.</p>
            )}
          </div>
          {item.statut !== 'TERMINEE' && (
            <form className="note-form" onSubmit={addNote}>
              <label>
                Ajouter une note
                <textarea
                  required
                  maxLength="1000"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
              </label>
              <button className="secondary" disabled={sending || !note.trim()}>
                Ajouter la note
              </button>
            </form>
          )}
        </section>
      </div>
    </>
  );
}
