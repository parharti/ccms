import React, { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { AlertTriangle, Check, Eye, EyeOff, Loader2 } from 'lucide-react';
import { useAuth, ApiError } from '../../context/AuthContext';
import { LogoMark } from '../../components/ui/LogoMark';
import { ShortlistDemo } from '../../components/ui/ShortlistDemo';

export const LoginPage: React.FC = () => {
  const { status, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [signedIn, setSignedIn] = useState(false);

  if (status === 'authenticated' && !signedIn) return <Navigate to="/" replace />;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(email, password);
      setSignedIn(true);
      navigate('/', { replace: true });
    } catch (err) {
      setError(err instanceof ApiError ? err.detail || 'Login failed' : 'Could not reach the backend. Is it running?');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="lg">
      <main className="lg-left">
        <div className="lg-card">
          <div className="lg-brand">
            <LogoMark className="lg-logo" />
            <h1>Parakh<span>परख</span></h1>
          </div>
          <p className="lg-lead">Sign in to continue.</p>
          <form onSubmit={handleSubmit} className="lg-form" noValidate>
            <label className="lg-label" htmlFor="login-email">HR email
              <input id="login-email" className="lg-input" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="hr@example.gov.in" required />
            </label>
            <label className="lg-label" htmlFor="login-password">Password
              <span className="lg-pw">
                <input id="login-password" className="lg-input" type={showPw ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" required />
                <button type="button" className="lg-eye" onClick={() => setShowPw((s) => !s)} aria-label={showPw ? 'Hide password' : 'Show password'} aria-pressed={showPw}>
                  {showPw ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </span>
            </label>
            {error && <div className="note note-danger" role="alert"><AlertTriangle className="ic" /><span>{error}</span></div>}
            <button className="lg-go" type="submit" disabled={submitting}>
              {signedIn ? <><Check className="ic" />Signed in</> : submitting ? <><Loader2 className="ic spin" />Signing in…</> : 'Sign in'}
            </button>
          </form>
          <p className="lg-note">Need access? Contact your administrator.</p>
        </div>
      </main>
      <aside className="lg-right">
        <div className="lg-stage">
          <h2>Every candidate checked. Every score explained.</h2>
          <p className="lg-sub">Parakh matches each candidate to your JD, scores them, and shows its reasons. You shortlist faster and fairer, and you make the final call.</p>
          <ShortlistDemo />
        </div>
      </aside>
    </div>
  );
};

export default LoginPage;
