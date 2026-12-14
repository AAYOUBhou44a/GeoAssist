import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const client = user.role === 'CLIENT';
  const links = client
    ? [
        ['/client', 'Tableau de bord'],
        ['/client/sites', 'Mes sites'],
        ['/client/interventions', 'Interventions'],
        ['/client/interventions/nouvelle', 'Signaler une panne'],
        ['/client/statistiques', 'Statistiques'],
      ]
    : [
        ['/technicien', 'Tableau de bord'],
        ['/technicien/proches', 'Recherche à proximité'],
      ];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark">G</span>
          <span>GeoAssist</span>
        </div>
        <div className="user-summary">
          <strong>{user.nom}</strong>
          <span>{client ? 'Espace client' : 'Espace technicien'}</span>
        </div>
        <nav>
          {links.map(([to, label]) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/client' || to === '/technicien'}
            >
              {label}
            </NavLink>
          ))}
        </nav>
        <button
          className="logout"
          onClick={() => {
            logout();
            navigate('/connexion');
          }}
        >
          Se déconnecter
        </button>
      </aside>
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
