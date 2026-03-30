import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import type { RootState } from '../app/store';

interface Props {
  children: React.ReactNode;
  role?: string;
}

export default function RequireAuth({ children, role }: Props) {
  const { token, role: userRole } = useSelector((s: RootState) => s.auth);

  if (!token) return <Navigate to="/login" replace />;
  if (role && userRole !== role) return <Navigate to="/" replace />;

  return <>{children}</>; 
}