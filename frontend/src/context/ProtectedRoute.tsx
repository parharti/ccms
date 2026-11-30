import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { HomeSkeleton } from '../components/ui/Skeleton';

/**
 * Wraps a route so it redirects to /login if there's no valid session.
 * Shows a page skeleton while the initial /auth/me check is in flight,
 * to avoid a flash of the login page for someone who's actually logged in.
 */
export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { status } = useAuth();

  if (status === 'checking') return <div id="shell"><header className="nav"><div className="nav-inner" /></header><main className="content"><HomeSkeleton /></main></div>;
  if (status === 'unauthenticated') return <Navigate to="/login" replace />;

  return <>{children}</>;
}
