import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';
import Spinner from '../../components/Spinner';
import { STATUS_LABELS, formatDate, labelFor, timeAgo } from '../../lib/format';

const PIPELINE = ['APPLIED', 'REVIEWING', 'SHORTLISTED', 'INTERVIEW', 'OFFER'];

export default function RecruiterDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    api
      .recruiterDashboard(controller.signal)
      .then((payload) => {
        if (active) setData(payload);
      })
      .catch((err) => {
        if (active && err.name !== 'AbortError') setError(err.message || 'Unable to load the recruiter dashboard.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  if (loading) return <Spinner label="Loading your hiring overview…" />;

  if (error) {
    return (
      <div className="container py-5">
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      </div>
    );
  }

  const jobs = data?.jobs || [];
  const recent = data?.recentApplications || [];
  const maxPipeline = Math.max(1, ...PIPELINE.map((status) => data?.byStatus?.[status] || 0));

  return (
    <>
      <header className="jt-page-header">
        <div className="container">
          <div className="d-flex flex-wrap justify-content-between align-items-end gap-3">
            <div>
              <div className="jt-eyebrow text-white-50 mb-1">Recruiter dashboard</div>
              <h1 className="mb-1">{user?.companyName || 'Your company'}</h1>
              <p className="mb-0">Your open roles and candidate pipeline at a glance.</p>
            </div>
            <div className="d-flex gap-2">
              <Link className="btn btn-accent" to="/recruiter/jobs">
                <i className="bi bi-plus-lg me-1" aria-hidden="true" /> Post a job
              </Link>
              <Link className="btn btn-ghost-light" to="/recruiter/profile">
                Company profile
              </Link>
            </div>
          </div>
        </div>
      </header>

      <div className="container pb-5">
        <div className="row g-3 mb-4">
          <div className="col-6 col-xl-3">
            <StatCard label="Total jobs" value={data?.totalJobs ?? 0} icon="bi-briefcase" tone="primary" />
          </div>
          <div className="col-6 col-xl-3">
            <StatCard label="Active postings" value={data?.activeJobs ?? 0} icon="bi-broadcast" tone="accent" />
          </div>
          <div className="col-6 col-xl-3">
            <StatCard label="Total applicants" value={data?.totalApplicants ?? 0} icon="bi-people" tone="violet" />
          </div>
          <div className="col-6 col-xl-3">
            <StatCard label="New / unreviewed" value={data?.newApplicants ?? 0} icon="bi-bell" tone="amber" />
          </div>
        </div>

        <div className="row g-4">
          <div className="col-lg-7">
            <div className="jt-panel p-4 mb-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h2 className="h6 mb-0">Your job postings</h2>
                <Link className="small fw-semibold" to="/recruiter/jobs">
                  Manage all
                </Link>
              </div>

              {jobs.length === 0 ? (
                <EmptyState
                  icon="bi-megaphone"
                  title="No job postings yet"
                  description="Publish your first role to start receiving applications."
                  action={
                    <Link className="btn btn-primary" to="/recruiter/jobs">
                      Create a job post
                    </Link>
                  }
                />
              ) : (
                <div className="table-responsive">
                  <table className="table jt-table align-middle mb-0">
                    <thead>
                      <tr>
                        <th scope="col">Role</th>
                        <th scope="col">Status</th>
                        <th scope="col">Applicants</th>
                        <th scope="col" className="text-end">
                          Pipeline
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {jobs.slice(0, 6).map((job) => (
                        <tr key={job.id}>
                          <td>
                            <div className="fw-semibold text-ink">{job.title}</div>
                            <div className="small text-muted-soft">
                              {job.location} · {job.category}
                            </div>
                          </td>
                          <td>
                            <StatusBadge status={job.status} />
                          </td>
                          <td className="fw-semibold">{job.applicantCount ?? 0}</td>
                          <td className="text-end">
                            <Link className="btn btn-sm btn-outline-primary" to={`/recruiter/jobs/${job.id}/applicants`}>
                              Review
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="jt-panel p-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h2 className="h6 mb-0">Latest applications</h2>
              </div>
              {recent.length === 0 ? (
                <p className="small text-muted-soft mb-0">No applications have arrived yet.</p>
              ) : (
                <div className="table-responsive">
                  <table className="table jt-table align-middle mb-0">
                    <thead>
                      <tr>
                        <th scope="col">Candidate</th>
                        <th scope="col">Role</th>
                        <th scope="col">Status</th>
                        <th scope="col">When</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recent.slice(0, 6).map((application) => (
                        <tr key={application.id}>
                          <td>
                            <div className="fw-semibold text-ink">{application.applicant?.fullName}</div>
                            <div className="small text-muted-soft">{application.applicant?.headline || 'Candidate'}</div>
                          </td>
                          <td className="small">{application.jobTitle}</td>
                          <td>
                            <StatusBadge status={application.status} />
                          </td>
                          <td className="small text-muted-soft" title={formatDate(application.appliedAt)}>
                            {timeAgo(application.appliedAt)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          <aside className="col-lg-5">
            <div className="jt-panel p-4 mb-4">
              <h2 className="h6 mb-3">Pipeline breakdown</h2>
              {PIPELINE.map((status) => {
                const count = data?.byStatus?.[status] || 0;
                return (
                  <div className="mb-3" key={status}>
                    <div className="d-flex justify-content-between small mb-1">
                      <span className="text-ink fw-semibold">{labelFor(STATUS_LABELS, status)}</span>
                      <span className="text-muted-soft">{count}</span>
                    </div>
                    <div className="jt-progress">
                      <div className="jt-progress-bar" style={{ width: `${Math.round((count / maxPipeline) * 100)}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="jt-panel p-4">
              <h2 className="h6 mb-2">Hires confirmed</h2>
              <div className="d-flex align-items-baseline gap-2">
                <span className="h2 mb-0 text-ink">{data?.hires ?? 0}</span>
                <span className="small text-muted-soft">candidates marked as hired</span>
              </div>
              <p className="small text-muted-soft mt-3 mb-0">
                Move candidates through review, shortlist, interview and offer directly from each job&apos;s applicant list.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
