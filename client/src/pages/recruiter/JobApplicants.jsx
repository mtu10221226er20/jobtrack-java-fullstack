import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../../api/client';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';
import Spinner from '../../components/Spinner';
import { RECRUITER_STATUSES, STATUS_LABELS, formatDate, initials, labelFor, splitSkills, timeAgo } from '../../lib/format';

export default function JobApplicants() {
  const { jobId } = useParams();
  const [job, setJob] = useState(null);
  const [applications, setApplications] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('ALL');
  const [busyId, setBusyId] = useState(null);
  const [expanded, setExpanded] = useState(null);

  const load = useCallback(
    (signal) => {
      setLoading(true);
      Promise.all([api.job(jobId, signal), api.jobApplicants(jobId, signal)])
        .then(([jobData, applicationData]) => {
          setJob(jobData);
          setApplications(applicationData || []);
        })
        .catch((err) => {
          if (err.name !== 'AbortError') setError(err.message || 'Could not load applicants.');
        })
        .finally(() => setLoading(false));
    },
    [jobId]
  );

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal);
    return () => controller.abort();
  }, [load]);

  const changeStatus = async (application, status) => {
    setBusyId(application.id);
    setError('');
    try {
      const updated = await api.updateApplicationStatus(application.id, status);
      setApplications((current) =>
        (current || []).map((item) => (item.id === application.id ? { ...item, ...(updated || {}), status } : item))
      );
    } catch (err) {
      setError(err.message || 'Could not update the candidate status.');
    } finally {
      setBusyId(null);
    }
  };

  if (loading) return <Spinner label="Loading applicants…" />;

  const list = applications || [];
  const filtered = filter === 'ALL' ? list : list.filter((item) => item.status === filter);

  return (
    <>
      <header className="jt-page-header">
        <div className="container">
          <div className="d-flex flex-wrap justify-content-between align-items-end gap-3">
            <div>
              <div className="jt-eyebrow text-white-50 mb-1">Applicant pipeline</div>
              <h1 className="mb-1">{job?.title || 'Job applicants'}</h1>
              <p className="mb-0">
                {job?.location} · {list.length} applicant{list.length === 1 ? '' : 's'}
              </p>
            </div>
            <Link className="btn btn-ghost-light" to="/recruiter/jobs">
              Back to postings
            </Link>
          </div>
        </div>
      </header>

      <div className="container pb-5">
        {error && (
          <div className="alert alert-danger py-2 small" role="alert">
            {error}
          </div>
        )}

        <div className="d-flex flex-wrap gap-2 mb-4">
          <button type="button" className={`jt-chip${filter === 'ALL' ? ' jt-chip-accent' : ''}`} onClick={() => setFilter('ALL')}>
            All ({list.length})
          </button>
          {RECRUITER_STATUSES.map((status) => {
            const count = list.filter((item) => item.status === status).length;
            return (
              <button
                type="button"
                key={status}
                className={`jt-chip${filter === status ? ' jt-chip-accent' : ''}`}
                onClick={() => setFilter(status)}
              >
                {labelFor(STATUS_LABELS, status)} ({count})
              </button>
            );
          })}
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon="bi-people"
            title={list.length === 0 ? 'No applicants yet' : 'Nothing in this stage'}
            description={
              list.length === 0
                ? 'Once candidates apply, they will appear here so you can move them through the pipeline.'
                : 'Choose another stage to see the rest of your candidates.'
            }
          />
        ) : (
          <div className="d-grid gap-3">
            {filtered.map((application) => (
              <div className="jt-panel p-4" key={application.id}>
                <div className="d-flex flex-wrap justify-content-between gap-3">
                  <div className="d-flex gap-3">
                    <span className="jt-avatar" style={{ width: 48, height: 48, fontSize: '0.95rem' }}>
                      {initials(application.applicant?.fullName || 'Candidate')}
                    </span>
                    <div>
                      <div className="fw-semibold text-ink">{application.applicant?.fullName}</div>
                      <div className="small text-muted-soft">
                        {application.applicant?.headline || 'Candidate'}
                        {application.applicant?.location ? ` · ${application.applicant.location}` : ''}
                      </div>
                      <div className="small text-muted-soft mt-1">
                        <i className="bi bi-envelope me-1" aria-hidden="true" />
                        {application.applicant?.email}
                        {application.applicant?.experienceYears != null && (
                          <>
                            {' · '}
                            {application.applicant.experienceYears} yrs experience
                          </>
                        )}
                      </div>
                      {splitSkills(application.applicant?.skills).length > 0 && (
                        <div className="d-flex flex-wrap gap-1 mt-2">
                          {splitSkills(application.applicant?.skills)
                            .slice(0, 6)
                            .map((skill) => (
                              <span className="jt-skill-pill" key={skill}>
                                {skill}
                              </span>
                            ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="d-flex flex-column align-items-end gap-2">
                    <StatusBadge status={application.status} />
                    <div className="small text-muted-soft" title={formatDate(application.appliedAt)}>
                      Applied {timeAgo(application.appliedAt)}
                    </div>
                    <div className="d-flex align-items-center gap-2">
                      <label className="small text-muted-soft" htmlFor={`status-${application.id}`}>
                        Stage
                      </label>
                      <select
                        id={`status-${application.id}`}
                        className="form-select form-select-sm"
                        style={{ width: 'auto' }}
                        value={application.status}
                        disabled={busyId === application.id}
                        onChange={(event) => changeStatus(application, event.target.value)}
                      >
                        {RECRUITER_STATUSES.map((status) => (
                          <option key={status} value={status}>
                            {labelFor(STATUS_LABELS, status)}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                <div className="d-flex flex-wrap gap-2 mt-3">
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-secondary"
                    onClick={() => setExpanded(expanded === application.id ? null : application.id)}
                  >
                    {expanded === application.id ? 'Hide cover letter' : 'View cover letter'}
                  </button>
                  {application.resumeLink && (
                    <a className="btn btn-sm btn-outline-primary" href={application.resumeLink} target="_blank" rel="noreferrer">
                      <i className="bi bi-file-earmark-text me-1" aria-hidden="true" /> Resume
                    </a>
                  )}
                  {application.applicant?.email && (
                    <a className="btn btn-sm btn-outline-secondary" href={`mailto:${application.applicant.email}`}>
                      <i className="bi bi-envelope me-1" aria-hidden="true" /> Contact
                    </a>
                  )}
                </div>

                {expanded === application.id && (
                  <div className="mt-3 pt-3 border-top small" style={{ whiteSpace: 'pre-line' }}>
                    {application.coverLetter || 'No cover letter submitted.'}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
