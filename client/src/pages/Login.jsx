import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from;

  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user = await login({ email: form.email.trim(), password: form.password });
      const fallback = user.role === 'RECRUITER' ? '/recruiter' : '/seeker';
      navigate(redirectTo || fallback, { replace: true });
    } catch (err) {
      setError(err.message || 'Sign in failed. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="jt-auth-wrap">
      <div className="container">
        <div className="row justify-content-center g-4 align-items-center">
          <div className="col-lg-5 d-none d-lg-block">
            <div className="jt-eyebrow mb-2">Welcome back</div>
            <h1 className="h2 mb-3">Pick up exactly where you left off.</h1>
            <p className="text-muted-soft">
              Your applications, saved roles and pipeline updates are waiting in your dashboard.
            </p>
            <ul className="list-unstyled d-grid gap-2 mt-4">
              {[
                ['bi-send-check', 'Track every application status'],
                ['bi-bookmark-star', 'Keep a shortlist of saved roles'],
                ['bi-shield-lock', 'Secure JWT session']
              ].map(([icon, text]) => (
                <li className="d-flex align-items-center gap-2 small text-ink" key={text}>
                  <span className="jt-icon-tile" style={{ width: 32, height: 32, fontSize: '0.85rem' }}>
                    <i className={`bi ${icon}`} aria-hidden="true" />
                  </span>
                  {text}
                </li>
              ))}
            </ul>
          </div>

          <div className="col-md-8 col-lg-5">
            <div className="jt-card jt-auth-card p-4 p-lg-4">
              <h2 className="h4 mb-1">Sign in to JobTrack</h2>
              <p className="text-muted-soft small mb-4">Use the email you registered with.</p>

              {error && (
                <div className="alert alert-danger py-2 small" role="alert">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate>
                <div className="mb-3">
                  <label className="form-label" htmlFor="login-email">
                    Email address
                  </label>
                  <input
                    id="login-email"
                    type="email"
                    className="form-control"
                    autoComplete="email"
                    required
                    value={form.email}
                    onChange={(event) => setForm({ ...form, email: event.target.value })}
                    placeholder="you@example.com"
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label" htmlFor="login-password">
                    Password
                  </label>
                  <input
                    id="login-password"
                    type="password"
                    className="form-control"
                    autoComplete="current-password"
                    required
                    value={form.password}
                    onChange={(event) => setForm({ ...form, password: event.target.value })}
                    placeholder="••••••••"
                  />
                </div>

                <button className="btn btn-primary w-100" type="submit" disabled={submitting}>
                  {submitting ? 'Signing in…' : 'Sign in'}
                </button>
              </form>

              <p className="text-center small text-muted-soft mt-4 mb-0">
                New to JobTrack?{' '}
                <Link to="/register" className="fw-semibold">
                  Create an account
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
