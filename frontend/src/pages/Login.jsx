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
      <div className="auth-card">
        <div className="brand">
          <span className="brand-mark">G</span>
          <span>GeoAssist</span>
        </div>
        <h1>Bienvenue</h1>
        <p className="muted">Connectez-vous pour gérer vos interventions.</p>
        <ErrorMessage error={error} />
        <form onSubmit={submit}>
          <label>
            Email
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </label>
          <label>
            Mot de passe
            <input
              type="password"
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
      </div>
    </div>
  );
}
