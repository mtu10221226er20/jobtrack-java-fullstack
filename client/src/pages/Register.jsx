import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [role, setRole] = useState(searchParams.get('role') === 'RECRUITER' ? 'RECRUITER' : 'SEEKER');
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    companyName: '',
    headline: '',
    location: ''
  });
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const update = (key) => (event) => setForm({ ...form, [key]: event.target.value });

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setFieldErrors({});

    if (form.password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (role === 'RECRUITER' && !form.companyName.trim()) {
      setError('Company name is required for recruiter accounts.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        password: form.password,
        role,
        companyName: role === 'RECRUITER' ? form.companyName.trim() : null,
        headline: form.headline.trim() || null,
        location: form.location.trim() || null
      };
      await register(payload);
      navigate(role === 'RECRUITER' ? '/recruiter' : '/seeker', { replace: true });
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.');
      if (err.fieldErrors) {
        setFieldErrors(err.fieldErrors);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="jt-auth-wrap">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-md-10 col-lg-8 col-xl-7">
            <div className="jt-card jt-auth-card p-4 p-lg-5">
              <div className="text-center mb-4">
                <div className="jt-eyebrow mb-2">Create your account</div>
                <h1 className="h3 mb-2">Join JobTrack</h1>
                <p className="text-muted-soft small mb-0">
                  One account, two experiences — track applications or manage hiring.
                </p>
              </div>

              <div className="jt-role-toggle mb-4" role="group" aria-label="Account type">
                <button
                  type="button"
                  className={`jt-role-option${role === 'SEEKER' ? ' active' : ''}`}
                  aria-pressed={role === 'SEEKER'}
                  onClick={() => setRole('SEEKER')}
                >
                  <i className="bi bi-person-workspace" aria-hidden="true" />
                  <span>
                    <strong>Job seeker</strong>
                    <small className="d-block text-muted-soft">Find and track roles</small>
                  </span>
                </button>
                <button
                  type="button"
                  className={`jt-role-option${role === 'RECRUITER' ? ' active' : ''}`}
                  aria-pressed={role === 'RECRUITER'}
                  onClick={() => setRole('RECRUITER')}
                >
                  <i className="bi bi-building" aria-hidden="true" />
                  <span>
                    <strong>Recruiter</strong>
                    <small className="d-block text-muted-soft">Post jobs and hire</small>
                  </span>
                </button>
              </div>

              {error && (
                <div className="alert alert-danger py-2 small" role="alert">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate>
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="reg-name">
                      Full name
                    </label>
                    <input
                      id="reg-name"
                      className={`form-control${fieldErrors.fullName ? ' is-invalid' : ''}`}
                      required
                      autoComplete="name"
                      value={form.fullName}
                      onChange={update('fullName')}
                      placeholder="Alex Morgan"
                    />
                    {fieldErrors.fullName && <div className="invalid-feedback">{fieldErrors.fullName}</div>}
                  </div>

                  <div className="col-md-6">
                    <label className="form-label" htmlFor="reg-email">
                      Email address
                    </label>
                    <input
                      id="reg-email"
                      type="email"
                      className={`form-control${fieldErrors.email ? ' is-invalid' : ''}`}
                      required
                      autoComplete="email"
                      value={form.email}
                      onChange={update('email')}
                      placeholder="you@example.com"
                    />
                    {fieldErrors.email && <div className="invalid-feedback">{fieldErrors.email}</div>}
                  </div>

                  {role === 'RECRUITER' && (
                    <div className="col-md-6">
                      <label className="form-label" htmlFor="reg-company">
                        Company name
                      </label>
                      <input
                        id="reg-company"
                        className={`form-control${fieldErrors.companyName ? ' is-invalid' : ''}`}
                        required
                        value={form.companyName}
                        onChange={update('companyName')}
                        placeholder="Northstar Labs"
                      />
                      {fieldErrors.companyName && (
                        <div className="invalid-feedback">{fieldErrors.companyName}</div>
                      )}
                    </div>
                  )}

                  <div className={role === 'RECRUITER' ? 'col-md-6' : 'col-md-6'}>
                    <label className="form-label" htmlFor="reg-headline">
                      {role === 'RECRUITER' ? 'Your job title' : 'Professional headline'}
                    </label>
                    <input
                      id="reg-headline"
                      className="form-control"
                      value={form.headline}
                      onChange={update('headline')}
                      placeholder={role === 'RECRUITER' ? 'Talent Acquisition Lead' : 'Frontend Developer'}
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label" htmlFor="reg-location">
                      Location
                    </label>
                    <input
                      id="reg-location"
                      className="form-control"
                      autoComplete="address-level2"
                      value={form.location}
                      onChange={update('location')}
                      placeholder="Berlin, Germany"
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label" htmlFor="reg-password">
                      Password
                    </label>
                    <input
                      id="reg-password"
                      type="password"
                      className={`form-control${fieldErrors.password ? ' is-invalid' : ''}`}
                      required
                      minLength={8}
                      autoComplete="new-password"
                      value={form.password}
                      onChange={update('password')}
                      placeholder="At least 8 characters"
                    />
                    {fieldErrors.password && <div className="invalid-feedback">{fieldErrors.password}</div>}
                  </div>

                  <div className="col-md-6">
                    <label className="form-label" htmlFor="reg-confirm">
                      Confirm password
                    </label>
                    <input
                      id="reg-confirm"
                      type="password"
                      className="form-control"
                      required
                      autoComplete="new-password"
                      value={form.confirmPassword}
                      onChange={update('confirmPassword')}
                      placeholder="Repeat your password"
                    />
                  </div>
                </div>

                <button className="btn btn-primary w-100 mt-4" type="submit" disabled={submitting}>
                  {submitting ? 'Creating account…' : `Create ${role === 'RECRUITER' ? 'recruiter' : 'candidate'} account`}
                </button>
              </form>

              <p className="text-center small text-muted-soft mt-4 mb-0">
                Already have an account?{' '}
                <Link to="/login" className="fw-semibold">
                  Sign in
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
