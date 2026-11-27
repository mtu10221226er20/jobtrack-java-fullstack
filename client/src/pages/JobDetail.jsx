import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api/client';
import StatusBadge from '../components/StatusBadge';
import Spinner from '../components/Spinner';
import { useAuth } from '../context/AuthContext';
import {
  EXPERIENCE_LABELS,
  JOB_TYPE_LABELS,
  formatDate,
  formatSalary,
  initials,
  labelFor,
  splitSkills,
  timeAgo
} from '../lib/format';

export default function JobDetail() {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, isSeeker, user } = useAuth();

  const [job, setJob] = useState(null);
  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showApply, setShowApply] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [form, setForm] = useState({ coverLetter: '', resumeLink: '' });
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    setLoading(true);
    setError('');

    api
      .job(jobId, controller.signal)
      .then(async (data) => {
        if (!active) return;
        setJob(data);
        if (isSeeker && data.applied) {
          try {
            const existing = await api.applicationForJob(jobId, controller.signal);
            if (active) setApplication(existing);
          } catch {
            /* the application may have been withdrawn; the detail page still works */
          }
        }
      })
      .catch((err) => {
        if (active && err.name !== 'AbortError') {
          setError(err.message || 'This job could not be loaded.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [jobId, isSeeker]);

  const toggleSave = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/jobs/${jobId}` } });
      return;
    }
    if (!isSeeker) return;
    setSaving(true);
    try {
      if (job.saved) {
        await api.unsaveJob(job.id);
        setJob({ ...job, saved: false });
        setFeedback('Removed from saved jobs.');
      } else {
        await api.saveJob(job.id);
        setJob({ ...job, saved: true });
        setFeedback('Saved to your job list.');
      }
    } catch (err) {
      setFeedback(err.message || 'Could not update saved jobs.');
    } finally {
      setSaving(false);
    }
  };

  const submitApplication = async (event) => {
    event.preventDefault();
    setFormError('');
    setSubmitting(true);
    try {
      const created = await api.apply(jobId, {
        coverLetter: form.coverLetter.trim() || null,
        resumeLink: form.resumeLink.trim() || null
      });
      setApplication(created);
      setJob({ ...job, applied: true, applicantCount: (job.applicantCount || 0) + 1 });
      setShowApply(false);
      setFeedback('Application submitted. Track its progress in your dashboard.');
    } catch (err) {
      setFormError(err.message || 'Your application could not be submitted.');
    } finally {
      setSubmitting(false);
    }
  };

  const withdraw = async () => {
    if (!application) return;
    if (!window.confirm('Withdraw this application? You can apply again later.')) return;
    try {
      await api.withdraw(application.id);
      setApplication(null);
      setJob({ ...job, applied: false, applicantCount: Math.max(0, (job.applicantCount || 1) - 1) });
      setFeedback('Application withdrawn.');
    } catch (err) {
      setFeedback(err.message || 'Could not withdraw the application.');
    }
  };

  if (loading) {
    return <Spinner label="Loading job details…" />;
  }

  if (error || !job) {
    return (
      <div className="container py-5">
        <div className="jt-empty">
          <div className="jt-empty-icon">
            <i className="bi bi-exclamation-triangle" aria-hidden="true" />
          </div>
          <h5 className="mb-1">Job not available</h5>
          <p className="text-muted-soft small mb-3">{error || 'This posting may have been closed or removed.'}</p>
          <Link className="btn btn-primary" to="/jobs">
            Back to job search
          </Link>
        </div>
      </div>
    );
  }

  const skills = splitSkills(job.skills);
  const isOpen = job.status === 'OPEN';

  return (
    <>
      <header className="jt-page-header">
        <div className="container">
          <nav aria-label="breadcrumb">
            <ol className="breadcrumb small mb-2">
              <li className="breadcrumb-item">
                <Link className="text-white-50" to="/jobs">
                  Jobs
                </Link>
              </li>
              <li className="breadcrumb-item active text-white-50" aria-current="page">
                {job.title}
              </li>
            </ol>
          </nav>
          <div className="d-flex flex-wrap align-items-start gap-3">
            <span className="jt-company-logo" aria-hidden="true">
              {initials(job.companyName)}
            </span>
            <div>
              <h1 className="mb-1">{job.title}</h1>
              <p className="mb-2">
                {job.companyName} · {job.location} · Posted {timeAgo(job.createdAt)}
              </p>
              <div className="d-flex flex-wrap gap-2">
                <span className="jt-chip jt-chip-plain">{labelFor(JOB_TYPE_LABELS, job.jobType)}</span>
                <span className="jt-chip jt-chip-plain">{labelFor(EXPERIENCE_LABELS, job.experienceLevel)}</span>
                <span className={`jt-badge jt-badge-${isOpen ? 'open' : 'closed'}`}>
                  {isOpen ? 'Accepting applications' : 'Closed'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="container pb-5">
        {feedback && (
          <div className="alert alert-info d-flex justify-content-between align-items-center" role="status">
            <span>{feedback}</span>
            <button type="button" className="btn-close" aria-label="Dismiss" onClick={() => setFeedback('')} />
          </div>
        )}

        <div className="row g-4">
          <div className="col-lg-8">
            <div className="jt-panel p-4 mb-4">
              <h2 className="h5 mb-3">Role overview</h2>
              <p className="text-muted-soft" style={{ whiteSpace: 'pre-line' }}>
                {job.description}
              </p>

              {skills.length > 0 && (
                <>
                  <hr className="jt-divider my-4" />
                  <h3 className="h6 mb-2">Skills & technologies</h3>
                  <div>
                    {skills.map((skill) => (
                      <span className="jt-skill-pill" key={skill}>
                        {skill}
                      </span>
                    ))}
                  </div>
                </>
              )}
            </div>

            <div className="jt-panel p-4">
              <h2 className="h5 mb-3">Job details</h2>
              <div className="row g-3 small">
                {[
                  ['Salary', formatSalary(job.salaryMin, job.salaryMax, job.currency)],
                  ['Category', job.category || '—'],
                  ['Work type', labelFor(JOB_TYPE_LABELS, job.jobType)],
                  ['Experience', labelFor(EXPERIENCE_LABELS, job.experienceLevel)],
                  ['Openings', job.openings ? `${job.openings}` : '—'],
                  ['Closes on', job.closingDate ? formatDate(job.closingDate) : 'Open until filled'],
                  ['Applicants', `${job.applicantCount || 0}`],
                  ['Posted', formatDate(job.createdAt)]
                ].map(([label, value]) => (
                  <div className="col-sm-6" key={label}>
                    <div className="text-muted-soft">{label}</div>
                    <div className="fw-semibold text-ink">{value}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <aside className="col-lg-4">
            <div className="jt-panel p-4 mb-4">
              <div className="d-flex justify-content-between align-items-start mb-2">
                <div className="text-muted-soft small">Compensation</div>
                {isSeeker && (
                  <button
                    type="button"
                    className="btn btn-sm btn-link text-decoration-none p-0"
                    onClick={toggleSave}
                    disabled={saving}
                    aria-pressed={Boolean(job.saved)}
                  >
                    <i className={`bi ${job.saved ? 'bi-bookmark-fill text-primary' : 'bi-bookmark'}`} aria-hidden="true" />
                    <span className="ms-1 small">{job.saved ? 'Saved' : 'Save'}</span>
                  </button>
                )}
              </div>
              <div className="h5 text-ink mb-3">{formatSalary(job.salaryMin, job.salaryMax, job.currency)}</div>

              {application ? (
                <>
                  <div className="d-flex align-items-center justify-content-between mb-3">
                    <span className="small text-muted-soft">Your application</span>
                    <StatusBadge status={application.status} />
                  </div>
                  <p className="small text-muted-soft">
                    Applied {formatDate(application.appliedAt)}. Recruiters update the status as you move
                    through the pipeline.
                  </p>
                  {application.status !== 'WITHDRAWN' && (
                    <button className="btn btn-outline-danger w-100" type="button" onClick={withdraw}>
                      Withdraw application
                    </button>
                  )}
                </>
              ) : !isAuthenticated ? (
                <>
                  <p className="small text-muted-soft">
                    Sign in as a job seeker to apply and track this role in your dashboard.
                  </p>
                  <Link className="btn btn-primary w-100 mb-2" to="/login" state={{ from: `/jobs/${job.id}` }}>
                    Sign in to apply
                  </Link>
                  <Link className="btn btn-outline-primary w-100" to="/register">
                    Create candidate account
                  </Link>
                </>
              ) : !isSeeker ? (
                <div className="alert alert-warning small mb-0" role="alert">
                  You are signed in as a recruiter. Switch to a candidate account to apply for roles.
                </div>
              ) : !isOpen ? (
                <div className="alert alert-secondary small mb-0" role="alert">
                  This role is no longer accepting applications.
                </div>
              ) : showApply ? (
                <form onSubmit={submitApplication}>
                  {formError && (
                    <div className="alert alert-danger small py-2" role="alert">
                      {formError}
                    </div>
                  )}
                  <div className="mb-3">
                    <label className="form-label" htmlFor="cover-letter">
                      Cover letter <span className="text-muted-soft fw-normal">(optional)</span>
                    </label>
                    <textarea
                      id="cover-letter"
                      className="form-control"
                      rows="5"
                      maxLength={4000}
                      placeholder={`Why are you a great fit for ${job.title}?`}
                      value={form.coverLetter}
                      onChange={(event) => setForm({ ...form, coverLetter: event.target.value })}
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label" htmlFor="resume-link">
                      Resume link <span className="text-muted-soft fw-normal">(optional)</span>
                    </label>
                    <input
                      id="resume-link"
                      className="form-control"
                      placeholder="https://drive.google.com/…"
                      value={form.resumeLink}
                      onChange={(event) => setForm({ ...form, resumeLink: event.target.value })}
                    />
                  </div>
                  <button className="btn btn-primary w-100 mb-2" type="submit" disabled={submitting}>
                    {submitting ? 'Submitting…' : 'Submit application'}
                  </button>
                  <button
                    className="btn btn-link w-100 text-decoration-none"
                    type="button"
                    onClick={() => setShowApply(false)}
                  >
                    Cancel
                  </button>
                </form>
              ) : (
                <>
                  <p className="small text-muted-soft">
                    Applying takes one click — we share your JobTrack profile with {job.companyName}.
                  </p>
                  <button className="btn btn-primary w-100" type="button" onClick={() => setShowApply(true)}>
                    Apply now
                  </button>
                </>
              )}
            </div>

            <div className="jt-panel p-4">
              <h2 className="h6 mb-3">Posted by</h2>
              <div className="d-flex align-items-center gap-3">
                <span className="jt-avatar">{initials(job.recruiterName || job.companyName)}</span>
                <div className="small">
                  <div className="fw-semibold text-ink">{job.recruiterName || 'JobTrack recruiter'}</div>
                  <div className="text-muted-soft">{job.companyName}</div>
                </div>
              </div>
              {user?.role === 'RECRUITER' && user?.id === job.recruiterId && (
                <Link className="btn btn-outline-primary w-100 mt-3" to={`/recruiter/jobs/${job.id}/applicants`}>
                  Manage applicants
                </Link>
              )}
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
