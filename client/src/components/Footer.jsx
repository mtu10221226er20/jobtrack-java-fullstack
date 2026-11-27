import { Link } from 'react-router-dom';

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="jt-footer">
      <div className="container">
        <div className="row g-4">
          <div className="col-lg-4">
            <div className="d-flex align-items-center gap-2 mb-3">
              <span className="jt-brand-mark">
                <i className="bi bi-briefcase-fill" aria-hidden="true" />
              </span>
              <span className="fs-5 fw-bold text-white">JobTrack</span>
            </div>
            <p className="small mb-3" style={{ maxWidth: '22rem' }}>
              A smart job portal that connects candidates with great teams and gives recruiters a clear,
              organised hiring pipeline.
            </p>
            <div className="d-flex gap-2">
              <span className="jt-chip jt-chip-plain">
                <i className="bi bi-shield-check" aria-hidden="true" /> JWT secured
              </span>
              <span className="jt-chip jt-chip-plain">
                <i className="bi bi-database" aria-hidden="true" /> MySQL
              </span>
            </div>
          </div>

          <div className="col-6 col-lg-2">
            <h6>Candidates</h6>
            <ul className="list-unstyled d-grid gap-2 small mb-0">
              <li>
                <Link to="/jobs">Browse jobs</Link>
              </li>
              <li>
                <Link to="/register">Create account</Link>
              </li>
              <li>
                <Link to="/seeker/applications">My applications</Link>
              </li>
              <li>
                <Link to="/seeker/saved">Saved jobs</Link>
              </li>
            </ul>
          </div>

          <div className="col-6 col-lg-2">
            <h6>Recruiters</h6>
            <ul className="list-unstyled d-grid gap-2 small mb-0">
              <li>
                <Link to="/for-recruiters">Why JobTrack</Link>
              </li>
              <li>
                <Link to="/register?role=RECRUITER">Post a job</Link>
              </li>
              <li>
                <Link to="/recruiter">Recruiter dashboard</Link>
              </li>
            </ul>
          </div>

          <div className="col-lg-4">
            <h6>Platform</h6>
            <ul className="list-unstyled d-grid gap-2 small mb-0">
              <li>
                <i className="bi bi-hdd-network me-2" aria-hidden="true" />
                Spring Boot REST API · Spring Data JPA · Hibernate
              </li>
              <li>
                <i className="bi bi-lock me-2" aria-hidden="true" />
                Spring Security with stateless JWT sessions
              </li>
              <li>
                <i className="bi bi-phone me-2" aria-hidden="true" />
                Responsive React UI built on Bootstrap 5
              </li>
            </ul>
          </div>
        </div>

        <hr className="border-secondary opacity-25 my-4" />
        <div className="d-flex flex-column flex-md-row justify-content-between gap-2 small">
          <span>© {year} JobTrack. Built as a full-stack reference application.</span>
          <span>Made with React, Bootstrap, Spring Boot and MySQL.</span>
        </div>
      </div>
    </footer>
  );
}
