import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';
import Spinner from '../../components/Spinner';
import JobCard from '../../components/JobCard';
import { formatDate, timeAgo } from '../../lib/format';

const PIPELINE = [
  { status: 'APPLIED', label: 'Applied' },
  { status: 'REVIEWING', label: 'In review' },
  { status: 'SHORTLISTED', label: 'Shortlisted' },
  { status: 'INTERVIEW', label: 'Interview' },
  { status: 'OFFER', label: 'Offer' }
];

export default function SeekerDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    api
      .seekerDashboard(controller.signal)
      .then((payload) => {
        if (active) setData(payload);
      })
      .catch((err) => {
        if (active && err.name !== 'AbortError') setError(err.message || 'Unable to load your dashboard.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  if (loading) return <Spinner label="Loading your dashboard…" />;

  if (error) {
    return (
      <div className="container py-5">
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      </div>
    );
  }

  const recent = data?.recentApplications || [];
  const saved = data?.savedJobList || [];
  const maxPipeline = Math.max(1, ...PIPELINE.map((stage) => data?.byStatus?.[stage.status] || 0));

  return (
    <>
      <header className="jt-page-header">
        <div className="container">
          <div className="d-flex flex-wrap justify-content-between align-items-end gap-3">
            <div>
              <div className="jt-eyebrow text-white-50 mb-1">Job seeker dashboard</div>
              <h1 className="mb-1">Hello, {user?.fullName?.split(' ')[0] || 'there'} 👋</h1>
              <p className="mb-0">Here is how your job search is progressing.</p>
            </div>
            <div className="d-flex gap-2">
              <Link className="btn btn-accent" to="/jobs">
                <i className="bi bi-search me-1" aria-hidden="true" /> Find jobs
              </Link>
              <Link className="btn btn-ghost-light" to="/seeker/profile">
                Edit profile
              </Link>
            </div>
          </div>
        </div>
      </header>

      <div className="container pb-5">
        <div className="row g-3 mb-4">
          <div className="col-6 col-xl-3">
            <StatCard label="Total applications" value={data?.totalApplications ?? 0} icon="bi-send" tone="primary" />
          </div>
          <div className="col-6 col-xl-3">
            <StatCard label="In review" value={data?.inReview ?? 0} icon="bi-hourglass-split" tone="amber" />
          </div>
          <div className="col-6 col-xl-3">
            <StatCard label="Interviews" value={data?.interviews ?? 0} icon="bi-camera-video" tone="violet" />
          </div>
          <div className="col-6 col-xl-3">
            <StatCard label="Offers" value={data?.offers ?? 0} icon="bi-award" tone="accent" />
          </div>
        </div>

        <div className="row g-4">
          <div className="col-lg-8">
            <div className="jt-panel p-4 mb-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h2 className="h6 mb-0">Recent applications</h2>
                <Link className="small fw-semibold" to="/seeker/applications">
                  View all
                </Link>
              </div>

              {recent.length === 0 ? (
                <EmptyState
                  icon="bi-send"
                  title="No applications yet"
                  description="Browse open roles and apply to start tracking your pipeline."
                  action={
                    <Link className="btn btn-primary" to="/jobs">
                      Browse jobs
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
                        <th scope="col">Applied</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recent.map((application) => (
                        <tr key={application.id}>
                          <td>
                            <Link className="fw-semibold text-ink text-decoration-none" to={`/jobs/${application.jobId}`}>
                              {application.jobTitle}
                            </Link>
                            <div className="small text-muted-soft">{application.companyName}</div>
                          </td>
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

            <div className="jt-panel p-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h2 className="h6 mb-0">Saved jobs</h2>
                <Link className="small fw-semibold" to="/seeker/saved">
                  Manage
                </Link>
              </div>
              {saved.length === 0 ? (
                <p className="small text-muted-soft mb-0">
                  Bookmark roles you like from the job search page and they will appear here.
                </p>
              ) : (
                <div className="row g-3">
                  {saved.slice(0, 2).map((job) => (
                    <div className="col-md-6" key={job.id}>
                      <JobCard job={job} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <aside className="col-lg-4">
            <div className="jt-panel p-4 mb-4">
              <h2 className="h6 mb-3">Application pipeline</h2>
              {PIPELINE.map((stage) => {
                const count = data?.byStatus?.[stage.status] || 0;
                return (
                  <div className="mb-3" key={stage.status}>
                    <div className="d-flex justify-content-between small mb-1">
                      <span className="text-ink fw-semibold">{stage.label}</span>
                      <span className="text-muted-soft">{count}</span>
                    </div>
                    <div className="jt-progress">
                      <div
                        className="jt-progress-bar"
                        style={{ width: `${Math.round((count / maxPipeline) * 100)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="jt-panel p-4">
              <h2 className="h6 mb-2">Profile strength</h2>
              <div className="d-flex align-items-center gap-2 mb-2">
                <span className="h4 mb-0 text-ink">{data?.profileCompletion ?? 0}%</span>
                <span className="small text-muted-soft">complete</span>
              </div>
              <div className="jt-progress mb-3">
                <div className="jt-progress-bar" style={{ width: `${data?.profileCompletion ?? 0}%` }} />
              </div>
              <p className="small text-muted-soft">
                Add your skills, summary and experience so recruiters can evaluate you faster.
              </p>
              <Link className="btn btn-outline-primary w-100" to="/seeker/profile">
                Complete profile
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
