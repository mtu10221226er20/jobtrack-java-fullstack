import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/client';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';
import Spinner from '../../components/Spinner';
import { APPLICATION_STATUSES, STATUS_LABELS, formatDate, labelFor, timeAgo } from '../../lib/format';

export default function MyApplications() {
  const [applications, setApplications] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [expanded, setExpanded] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const load = useCallback((signal) => {
    setLoading(true);
    api
      .myApplications(signal)
      .then((data) => setApplications(data || []))
      .catch((err) => {
        if (err.name !== 'AbortError') setError(err.message || 'Could not load your applications.');
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal);
    return () => controller.abort();
  }, [load]);

  const withdraw = async (application) => {
    if (!window.confirm(`Withdraw your application for ${application.jobTitle}?`)) return;
    setBusyId(application.id);
    try {
      await api.withdraw(application.id);
      setApplications((current) =>
        (current || []).map((item) =>
          item.id === application.id ? { ...item, status: 'WITHDRAWN', updatedAt: new Date().toISOString() } : item
        )
      );
    } catch (err) {
      setError(err.message || 'Could not withdraw the application.');
    } finally {
      setBusyId(null);
    }
  };

  if (loading) return <Spinner label="Loading your applications…" />;

  const list = applications || [];
  const filtered = statusFilter === 'ALL' ? list : list.filter((item) => item.status === statusFilter);

  return (
    <>
      <header className="jt-page-header">
        <div className="container">
          <h1>My applications</h1>
          <p>Every role you have applied to, with its current pipeline stage.</p>
        </div>
      </header>

      <div className="container pb-5">
        {error && (
          <div className="alert alert-danger" role="alert">
            {error}
          </div>
        )}

        <div className="d-flex flex-wrap gap-2 mb-4">
          <button
            type="button"
            className={`jt-chip${statusFilter === 'ALL' ? ' jt-chip-accent' : ''}`}
            onClick={() => setStatusFilter('ALL')}
          >
            All ({list.length})
          </button>
          {APPLICATION_STATUSES.map((status) => {
            const count = list.filter((item) => item.status === status).length;
            return (
              <button
                type="button"
                key={status}
                className={`jt-chip${statusFilter === status ? ' jt-chip-accent' : ''}`}
                onClick={() => setStatusFilter(status)}
              >
                {labelFor(STATUS_LABELS, status)} ({count})
              </button>
            );
          })}
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon="bi-send"
            title={list.length === 0 ? 'No applications yet' : 'Nothing in this stage'}
            description={
              list.length === 0
                ? 'Apply to your first role and it will show up here with live status updates.'
                : 'Try another filter to see the rest of your applications.'
            }
            action={
              <Link className="btn btn-primary" to="/jobs">
                Browse jobs
              </Link>
            }
          />
        ) : (
          <div className="jt-panel p-3 p-md-4">
            <div className="table-responsive">
              <table className="table jt-table align-middle mb-0">
                <thead>
                  <tr>
                    <th scope="col">Role</th>
                    <th scope="col">Status</th>
                    <th scope="col">Applied</th>
                    <th scope="col">Updated</th>
                    <th scope="col" className="text-end">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((application) => (
                    <>
                      <tr key={application.id}>
                        <td>
                          <Link
                            className="fw-semibold text-ink text-decoration-none"
                            to={`/jobs/${application.jobId}`}
                          >
                            {application.jobTitle}
                          </Link>
                          <div className="small text-muted-soft">
                            {application.companyName} · {application.location}
                          </div>
                        </td>
                        <td>
                          <StatusBadge status={application.status} />
                        </td>
                        <td className="small text-muted-soft" title={formatDate(application.appliedAt)}>
                          {timeAgo(application.appliedAt)}
                        </td>
                        <td className="small text-muted-soft" title={formatDate(application.updatedAt)}>
                          {timeAgo(application.updatedAt)}
                        </td>
                        <td className="text-end">
                          <div className="d-flex justify-content-end gap-2">
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-primary"
                              onClick={() => setExpanded(expanded === application.id ? null : application.id)}
                            >
                              {expanded === application.id ? 'Hide' : 'Details'}
                            </button>
                            {application.status !== 'WITHDRAWN' && (
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-danger"
                                disabled={busyId === application.id}
                                onClick={() => withdraw(application)}
                              >
                                Withdraw
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                      {expanded === application.id && (
                        <tr key={`${application.id}-details`}>
                          <td colSpan="5" className="bg-canvas">
                            <div className="row g-3 small">
                              <div className="col-md-6">
                                <div className="text-muted-soft mb-1">Cover letter</div>
                                <div style={{ whiteSpace: 'pre-line' }}>
                                  {application.coverLetter || 'No cover letter submitted.'}
                                </div>
                              </div>
                              <div className="col-md-6">
                                <div className="text-muted-soft mb-1">Resume</div>
                                {application.resumeLink ? (
                                  <a href={application.resumeLink} target="_blank" rel="noreferrer">
                                    {application.resumeLink}
                                  </a>
                                ) : (
                                  <div>Not provided</div>
                                )}
                                <div className="text-muted-soft mt-3 mb-1">Applied on</div>
                                <div>{formatDate(application.appliedAt)}</div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
