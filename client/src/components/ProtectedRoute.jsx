import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Spinner from './Spinner';

/**
 * Route guard: requires a valid JWT session and, optionally, a specific role.
 */
export default function ProtectedRoute({ role, children }) {
  const { isAuthenticated, booting, user } = useAuth();
  const location = useLocation();

  if (booting) {
    return <Spinner label="Restoring your session…" />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (role && user?.role !== role) {
    return <Navigate to={user?.role === 'RECRUITER' ? '/recruiter' : '/seeker'} replace />;
  }

  return children;
}
