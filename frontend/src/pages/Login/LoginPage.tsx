import { ORG_LOGO, ORG_NAME } from '../../lib/branding';
import React, { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { AlertTriangle, Check, Loader2, LogIn } from 'lucide-react';
import { useAuth, ApiError } from '../../context/AuthContext';
import { DotGlow } from '../../components/ui/DotGlow';

export const LoginPage: React.FC = () => {
  const { status, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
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
    <div id="login">
      <DotGlow />
      <div className="login-card">
        <div className="login-head">
          {ORG_LOGO ? <img src={ORG_LOGO} alt={`${ORG_NAME} logo`} className="logo-tile" /> : <div className="logo-tile">{ORG_NAME.slice(0, 3).toUpperCase()}</div>}
          <div>
            <h1>RecruitAI Validator</h1>
            <p>{ORG_NAME} HR screening system</p>
          </div>
        </div>
        <form onSubmit={handleSubmit} className="stack" noValidate>
          <div className="field">
            <label htmlFor="login-email" className="label">HR email</label>
            <input id="login-email" className="input" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="hr@example.gov.in" required />
          </div>
          <div className="field">
            <label htmlFor="login-password" className="label">Password</label>
            <input id="login-password" className="input" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" required />
          </div>
          {error && <div className="note note-danger" role="alert"><AlertTriangle className="ic" /><span>{error}</span></div>}
          <button className="btn btn-primary" type="submit" disabled={submitting} style={{ width: '100%' }}>
            {signedIn ? <><Check className="ic" />Signed in</> : submitting ? <><Loader2 className="ic spin" />Signing in…</> : <><LogIn className="ic" />Sign in</>}
          </button>
        </form>
        <p className="login-note">HR accounts are provisioned by an admin via <code>scripts/create_hr_user.py</code>. There's no self-signup by design.</p>
      </div>
    </div>
  );
};

export default LoginPage;
