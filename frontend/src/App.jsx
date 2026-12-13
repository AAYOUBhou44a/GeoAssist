import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import { useAuth } from './context/useAuth';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import Login from './pages/Login';
import ClientDashboard from './pages/client/ClientDashboard';
import Sites from './pages/client/Sites';
import SiteDetail from './pages/client/SiteDetail';
import Interventions from './pages/client/Interventions';
import NewIntervention from './pages/client/NewIntervention';
import Statistics from './pages/client/Statistics';
import TechnicienDashboard from './pages/technicien/TechnicienDashboard';
import Nearby from './pages/technicien/Nearby';
import InterventionDetail from './pages/InterventionDetail';
import AppErrorBoundary from './components/AppErrorBoundary';
import './App.css';

function HomeRedirect() {
  const { user } = useAuth();
  return (
    <Navigate
      to={user?.role === 'TECHNICIEN' ? '/technicien' : '/client'}
      replace
    />
  );
}

export default function App() {
  return (
    <AppErrorBoundary>
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/connexion" element={<Login />} />
            <Route element={<ProtectedRoute />}>
              <Route element={<Layout />}>
                <Route path="/" element={<HomeRedirect />} />
                <Route element={<ProtectedRoute role="CLIENT" />}>
                  <Route path="/client" element={<ClientDashboard />} />
                  <Route path="/client/sites" element={<Sites />} />
                  <Route path="/client/sites/:id" element={<SiteDetail />} />
                  <Route
                    path="/client/interventions"
                    element={<Interventions />}
                  />
                  <Route
                    path="/client/interventions/nouvelle"
                    element={<NewIntervention />}
                  />
                  <Route
                    path="/client/interventions/:id"
                    element={<InterventionDetail />}
                  />
                  <Route path="/client/statistiques" element={<Statistics />} />
                </Route>
                <Route element={<ProtectedRoute role="TECHNICIEN" />}>
                  <Route path="/technicien" element={<TechnicienDashboard />} />
                  <Route path="/technicien/proches" element={<Nearby />} />
                  <Route
                    path="/technicien/interventions/:id"
                    element={<InterventionDetail />}
                  />
                </Route>
              </Route>
            </Route>
            <Route path="*" element={<HomeRedirect />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </AppErrorBoundary>
  );
}
