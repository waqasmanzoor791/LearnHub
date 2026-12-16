import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, role, allowedRoles }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  const allowed = allowedRoles || (role ? [role] : null);
  if (allowed && !allowed.includes(user.role)) {
    const destination = user.role === 'admin' ? '/admin' : '/dashboard';
    return <Navigate to={destination} replace />;
  }
  return children;
}