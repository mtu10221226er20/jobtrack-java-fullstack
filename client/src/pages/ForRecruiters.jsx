import { Link } from 'react-router-dom';

const FEATURES = [
  {
    icon: 'bi-megaphone',
    title: 'Post roles in minutes',
    text: 'Publish a structured job post with salary range, work type, experience level and required skills.'
  },
  {
    icon: 'bi-kanban',
    title: 'A clear applicant pipeline',
    text: 'Move candidates through review, shortlist, interview and offer stages with a single click.'
  },
  {
    icon: 'bi-people',
    title: 'Full candidate profiles',
    text: 'See headline, skills, experience and cover letters without leaving the applicants table.'
  },
  {
    icon: 'bi-graph-up',
    title: 'Hiring analytics',
    text: 'Track active roles, total applicants, new applications and hires on your recruiter dashboard.'
  }
];

export default function ForRecruiters() {
  return (
    <>
      <header className="jt-page-header">
        <div className="container">
          <span className="jt-hero-badge mb-3">
            <i className="bi bi-building" aria-hidden="true" /> For hiring teams
          </span>
          <h1>Hire with a pipeline you can actually read</h1>
          <p className="mb-4" style={{ maxWidth: '40rem' }}>
            JobTrack gives recruiters a focused workspace: publish roles, review applicants and move people
            through every stage — all backed by a secured Spring Boot API.
          </p>
          <div className="d-flex flex-wrap gap-2">
            <Link className="btn btn-accent" to="/register?role=RECRUITER">
              Create recruiter account
            </Link>
            <Link className="btn btn-ghost-light" to="/login">
              Sign in
            </Link>
          </div>
        </div>
      </header>

      <div className="container pb-5">
        <div className="row g-4 mb-5">
          {FEATURES.map((feature) => (
            <div className="col-md-6" key={feature.title}>
              <div className="jt-card p-4 h-100">
                <span className="jt-icon-tile mb-3">
                  <i className={`bi ${feature.icon}`} aria-hidden="true" />
                </span>
                <h2 className="h6">{feature.title}</h2>
                <p className="text-muted-soft small mb-0">{feature.text}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="jt-panel p-4 p-lg-5">
          <div className="row g-4 align-items-center">
            <div className="col-lg-7">
              <div className="jt-eyebrow mb-1">How it works</div>
              <h2 className="jt-section-title mb-3">From posting to offer in one place</h2>
              <ol className="list-unstyled d-grid gap-3 mb-0">
                {[
                  'Register a recruiter account with your company details.',
                  'Publish a job with salary, skills and closing date.',
                  'Review applicants and update their pipeline stage.',
                  'Close the role once you have made your hire.'
                ].map((step, index) => (
                  <li className="d-flex gap-3" key={step}>
                    <span className="jt-step-index" style={{ width: 32, height: 32, fontSize: '0.85rem' }}>
                      {index + 1}
                    </span>
                    <span className="text-muted-soft small pt-1">{step}</span>
                  </li>
                ))}
              </ol>
            </div>
            <div className="col-lg-5">
              <div className="jt-card p-4">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <span className="jt-eyebrow">Pipeline snapshot</span>
                  <span className="jt-badge jt-badge-open">Live</span>
                </div>
                {[
                  ['New applications', 18, 'applied'],
                  ['In review', 9, 'reviewing'],
                  ['Shortlisted', 5, 'shortlisted'],
                  ['Interviewing', 3, 'interview'],
                  ['Offers', 1, 'offer']
                ].map(([label, value, badge]) => (
                  <div className="d-flex justify-content-between align-items-center py-2 border-bottom" key={label}>
                    <span className="small text-ink fw-semibold">{label}</span>
                    <span className={`jt-badge jt-badge-${badge}`}>{value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
