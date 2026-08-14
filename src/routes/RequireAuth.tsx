import type { ReactNode } from 'react';
import { useSelector } from 'react-redux';
import { Navigate } from 'react-router-dom';
import type { RootState } from '../app/store';

interface RequireAuthProps {
  children: ReactNode;
}

export default function RequireAuth({ children }: RequireAuthProps) {
  const token = useSelector((s: RootState) => s.auth.session.accessToken);
  if (!token) return <Navigate to="/login" replace />;
  return children;
}
