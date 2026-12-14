import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { ErrorMessage } from '../components/Feedback';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState(null);
  const [sending, setSending] = useState(false);
  const submit = async (event) => {
    event.preventDefault();
    setError(null);
    setSending(true);
    try {
      const user = await login(form.email, form.password);
      navigate(
        location.state?.from ||
          (user.role === 'CLIENT' ? '/client' : '/technicien'),
        { replace: true }
      );
    } catch (err) {
      setError(err);
    } finally {
      setSending(false);
    }
  };
  return (
    <div className="auth-page">
      <div className="auth-introduction">
        <div className="auth-brand">GeoAssist</div>
        <div className="auth-copy">
          <h1>Intervenez au plus près de la panne.</h1>
          <p>Signalez, localisez et suivez chaque intervention technique, de la demande à la clôture.</p>
        </div>
        <div className="auth-map" aria-hidden="true">
          <span className="auth-map-point point-one"></span>
          <span className="auth-map-point point-two"></span>
          <span className="auth-map-target"></span>
        </div>
      </div>
      <div className="auth-card">
        <h2>Connexion</h2>
        <p className="muted">Accédez à votre espace Client ou Technicien.</p>
        <ErrorMessage error={error} />
        <form onSubmit={submit}>
          <label>
            E-mail
            <input
              type="email"
              placeholder="nom@entreprise.ma"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </label>
          <label>
            Mot de passe
            <input
              type="password"
              placeholder="••••••••"
              required
              minLength="8"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
          </label>
          <button className="primary full" disabled={sending}>
            {sending ? 'Connexion...' : 'Se connecter'}
          </button>
        </form>
        <p className="auth-help">Session expirée ? Reconnectez-vous pour continuer.<br />L'inscription n'est pas disponible : les comptes sont créés par l'administrateur.</p>
      </div>
    </div>
  );
}
