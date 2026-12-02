import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import JobCard from '../components/JobCard';
import { CardSkeleton } from '../components/Spinner';
import { JOB_TYPE_LABELS } from '../lib/format';

const HOW_IT_WORKS = [
  {
    icon: 'bi-person-plus',
    title: 'Create your profile',
    text: 'Tell JobTrack your headline, skills and experience. Your profile powers smarter matching.'
  },
  {
    icon: 'bi-search',
    title: 'Find matching roles',
    text: 'Filter by role, location, work type and salary to see only jobs that fit what you want.'
  },
  {
    icon: 'bi-graph-up-arrow',
    title: 'Track every application',
    text: 'Follow each application from applied to interview to offer — no spreadsheets needed.'
  }
];

export default function Landing() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ q: '', location: '' });

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    api
      .stats(controller.signal)
      .then((data) => {
        if (active) setStats(data);
      })
      .catch(() => {
        if (active) setStats(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  const handleSearch = (event) => {
    event.preventDefault();
    const params = new URLSearchParams();
    if (form.q.trim()) params.set('q', form.q.trim());
    if (form.location.trim()) params.set('location', form.location.trim());
    navigate(`/jobs${params.toString() ? `?${params.toString()}` : ''}`);
  };

  const featured = stats?.featuredJobs?.slice(0, 3) || [];
  const categories = stats?.categories?.slice(0, 8) || [];

  return (
    <>
      <section className="jt-hero">
        <div className="container position-relative">
          <div className="row align-items-center g-5">
            <div className="col-lg-6">
              <span className="jt-hero-badge mb-3">
                <i className="bi bi-stars" aria-hidden="true" />
                Smart matching · Real-time tracking
              </span>
              <h1 className="mb-3">
                Your next role, tracked <span style={{ color: '#7ef0dd' }}>end to end</span>
              </h1>
              <p className="lead mb-4">
                JobTrack connects ambitious candidates with hiring teams that are actually hiring — and keeps
                every application, interview and offer in one organised place.
              </p>

              <form className="jt-search-card" onSubmit={handleSearch}>
                <div className="row g-2">
                  <div className="col-12 col-md-5">
                    <label className="visually-hidden" htmlFor="hero-q">
                      Job title or keyword
                    </label>
                    <div className="input-group">
                      <span className="input-group-text bg-white border-end-0">
                        <i className="bi bi-search text-muted-soft" aria-hidden="true" />
                      </span>
                      <input
                        id="hero-q"
                        className="form-control border-start-0"
                        placeholder="Job title or keyword"
                        value={form.q}
                        onChange={(event) => setForm({ ...form, q: event.target.value })}
                      />
                    </div>
                  </div>
                  <div className="col-12 col-md-4">
                    <label className="visually-hidden" htmlFor="hero-location">
                      Location
                    </label>
                    <div className="input-group">
                      <span className="input-group-text bg-white border-end-0">
                        <i className="bi bi-geo-alt text-muted-soft" aria-hidden="true" />
                      </span>
                      <input
                        id="hero-location"
                        className="form-control border-start-0"
                        placeholder="City or remote"
                        value={form.location}
                        onChange={(event) => setForm({ ...form, location: event.target.value })}
                      />
                    </div>
                  </div>
                  <div className="col-12 col-md-3">
                    <button className="btn btn-primary w-100 h-100" type="submit">
                      Search jobs
                    </button>
                  </div>
                </div>
              </form>

              <div className="jt-stat-strip mt-4">
                <div>
                  <strong>{loading ? '—' : stats?.openJobs ?? 0}</strong>
                  Open roles
                </div>
                <div>
                  <strong>{loading ? '—' : stats?.companies ?? 0}</strong>
                  Hiring companies
                </div>
                <div>
                  <strong>{loading ? '—' : stats?.seekers ?? 0}</strong>
                  Candidates
                </div>
                <div>
                  <strong>{loading ? '—' : stats?.applications ?? 0}</strong>
                  Applications tracked
                </div>
              </div>
            </div>

            <div className="col-lg-6">
              <div className="jt-card p-4 p-lg-4" style={{ background: 'rgba(255,255,255,0.97)' }}>
                <div className="d-flex align-items-center justify-content-between mb-3">
                  <div>
                    <div className="jt-eyebrow">Application pipeline</div>
                    <div className="h6 mb-0 mt-1">Your week at a glance</div>
                  </div>
                  <span className="jt-chip jt-chip-accent">
                    <i className="bi bi-activity" aria-hidden="true" /> Live
                  </span>
                </div>

                {[
                  { label: 'Applied', value: 12, width: '78%', badge: 'applied' },
                  { label: 'In review', value: 6, width: '52%', badge: 'reviewing' },
                  { label: 'Interview', value: 3, width: '34%', badge: 'interview' },
                  { label: 'Offer', value: 1, width: '16%', badge: 'offer' }
                ].map((row) => (
                  <div className="mb-3" key={row.label}>
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <span className="small fw-semibold text-ink">{row.label}</span>
                      <span className={`jt-badge jt-badge-${row.badge}`}>{row.value}</span>
                    </div>
                    <div className="jt-progress">
                      <div className="jt-progress-bar" style={{ width: row.width }} />
                    </div>
                  </div>
                ))}

                <hr className="jt-divider my-3" />

                <div className="d-flex align-items-start gap-3">
                  <span className="jt-company-logo" aria-hidden="true">
                    NS
                  </span>
                  <div className="small">
                    <div className="fw-semibold text-ink">Senior Frontend Engineer</div>
                    <div className="text-muted-soft">Northstar Labs · Remote · $120k – $150k</div>
                    <div className="mt-2">
                      <span className="jt-badge jt-badge-interview">Interview on Thursday</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="jt-section">
        <div className="container">
          <div className="d-flex flex-wrap align-items-end justify-content-between gap-3 mb-4">
            <div>
              <div className="jt-eyebrow mb-1">Fresh opportunities</div>
              <h2 className="jt-section-title mb-0">Featured jobs right now</h2>
            </div>
            <Link className="btn btn-outline-primary" to="/jobs">
              Browse all jobs <i className="bi bi-arrow-right ms-1" aria-hidden="true" />
            </Link>
          </div>

          {loading ? (
            <CardSkeleton count={3} />
          ) : featured.length > 0 ? (
            <div className="row g-4">
              {featured.map((job) => (
                <div className="col-md-6 col-xl-4" key={job.id}>
                  <JobCard job={job} />
                </div>
              ))}
            </div>
          ) : (
            <div className="jt-empty">
              <div className="jt-empty-icon">
                <i className="bi bi-briefcase" aria-hidden="true" />
              </div>
              <h5 className="mb-1">No jobs published yet</h5>
              <p className="text-muted-soft small mb-3">
                Recruiters can publish the first role from the recruiter dashboard.
              </p>
              <Link className="btn btn-primary" to="/register?role=RECRUITER">
                Post a job
              </Link>
            </div>
          )}
        </div>
      </section>

      {categories.length > 0 && (
        <section className="pb-2">
          <div className="container">
            <div className="jt-panel p-4">
              <div className="d-flex flex-wrap align-items-center gap-3">
                <span className="fw-semibold text-ink me-2">
                  <i className="bi bi-grid me-2" aria-hidden="true" />
                  Browse by category
                </span>
                {categories.map((category) => (
                  <Link
                    className="jt-chip"
                    key={category}
                    to={`/jobs?category=${encodeURIComponent(category)}`}
                  >
                    {category}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      <section className="jt-section">
        <div className="container">
          <div className="text-center mb-5">
            <div className="jt-eyebrow mb-1">How JobTrack works</div>
            <h2 className="jt-section-title mb-2">Built for both sides of hiring</h2>
            <p className="text-muted-soft mb-0">
              Candidates get clarity. Recruiters get an organised pipeline. Everyone saves time.
            </p>
          </div>

          <div className="row g-4">
            {HOW_IT_WORKS.map((step, index) => (
              <div className="col-md-4" key={step.title}>
                <div className="jt-card p-4 h-100">
                  <div className="d-flex align-items-center gap-3 mb-3">
                    <span className="jt-step-index">{index + 1}</span>
                    <span className="jt-icon-tile">
                      <i className={`bi ${step.icon}`} aria-hidden="true" />
                    </span>
                  </div>
                  <h3 className="h6">{step.title}</h3>
                  <p className="text-muted-soft small mb-0">{step.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="pb-5">
        <div className="container">
          <div
            className="jt-card p-4 p-lg-5 text-white"
            style={{ background: 'linear-gradient(135deg, #12203c, #1d3d74)' }}
          >
            <div className="row align-items-center g-4">
              <div className="col-lg-8">
                <h2 className="h3 text-white mb-2">Hiring? Publish a role in minutes.</h2>
                <p className="mb-0" style={{ color: 'rgba(255,255,255,0.78)' }}>
                  Create a recruiter account, post your job and manage every applicant through a clear
                  pipeline — from review to offer.
                </p>
              </div>
              <div className="col-lg-4 text-lg-end">
                <Link className="btn btn-accent me-2" to="/register?role=RECRUITER">
                  Start hiring
                </Link>
                <Link className="btn btn-ghost-light" to="/for-recruiters">
                  Learn more
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="pb-5">
        <div className="container">
          <div className="row g-4 text-center">
            <div className="col-md-4">
              <div className="jt-chip jt-chip-plain mb-2">{JOB_TYPE_LABELS.REMOTE} friendly</div>
              <p className="small text-muted-soft mb-0">
                Filter by full time, part time, contract, internship or remote roles.
              </p>
            </div>
            <div className="col-md-4">
              <div className="jt-chip jt-chip-plain mb-2">Transparent salaries</div>
              <p className="small text-muted-soft mb-0">
                See the range before you apply, so there are no surprises later.
              </p>
            </div>
            <div className="col-md-4">
              <div className="jt-chip jt-chip-plain mb-2">Secure by design</div>
              <p className="small text-muted-soft mb-0">
                JWT sessions, role-based access and hashed passwords protect every account.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
