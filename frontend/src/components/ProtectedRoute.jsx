import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

export default function ProtectedRoute({ role }) {
  const { user, loading } = useAuth();
  if (loading)
    return <div className="page-state">Chargement de votre session...</div>;
  if (!user) return <Navigate to="/connexion" replace />;
  if (role && user.role !== role)
    return (
      <Navigate
        to={user.role === 'CLIENT' ? '/client' : '/technicien'}
        replace
      />
    );
  return <Outlet />;
}
