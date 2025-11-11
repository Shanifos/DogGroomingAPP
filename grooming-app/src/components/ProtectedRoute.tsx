import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

type ProtectedProps = {
  children: JSX.Element;
  roles?: Array<'customer' | 'employee' | 'admin'>;
};

export function ProtectedRoute({ children, roles }: ProtectedProps) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100">
        <p className="text-slate-600">Loading...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
}

