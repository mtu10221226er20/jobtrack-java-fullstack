import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="container py-5">
      <div className="jt-empty">
        <div className="jt-empty-icon">
          <i className="bi bi-compass" aria-hidden="true" />
        </div>
        <h1 className="h4 mb-1">Page not found</h1>
        <p className="text-muted-soft small mb-3">
          The page you are looking for has moved or never existed.
        </p>
        <div className="d-flex justify-content-center gap-2">
          <Link className="btn btn-primary" to="/">
            Go home
          </Link>
          <Link className="btn btn-outline-primary" to="/jobs">
            Browse jobs
          </Link>
        </div>
      </div>
    </div>
  );
}
