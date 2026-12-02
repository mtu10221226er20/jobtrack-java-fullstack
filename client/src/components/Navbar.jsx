import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { initials } from '../lib/format';

const navLinkClass = ({ isActive }) => `nav-link${isActive ? ' active' : ''}`;

export default function Navbar() {
  const { user, isAuthenticated, isRecruiter, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const dashboardPath = isRecruiter ? '/recruiter' : '/seeker';

  return (
    <nav className="navbar navbar-expand-lg jt-navbar sticky-top py-2">
      <div className="container">
        <Link className="navbar-brand" to="/">
          <span className="jt-brand-mark">
            <i className="bi bi-briefcase-fill" aria-hidden="true" />
          </span>
          JobTrack
        </Link>

        <button
          className="navbar-toggler border-0 shadow-none"
          type="button"
          aria-controls="jt-main-nav"
          aria-expanded={open}
          aria-label="Toggle navigation"
          onClick={() => setOpen((value) => !value)}
        >
          <i className="bi bi-list fs-2 text-ink" aria-hidden="true" />
        </button>

        <div className={`collapse navbar-collapse${open ? ' show' : ''}`} id="jt-main-nav">
          <ul className="navbar-nav ms-lg-4 me-auto gap-lg-1">
            <li className="nav-item">
              <NavLink to="/" end className={navLinkClass}>
                Home
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink to="/jobs" className={navLinkClass}>
                Find jobs
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink to="/for-recruiters" className={navLinkClass}>
                For recruiters
              </NavLink>
            </li>
          </ul>

          <div className="d-flex flex-column flex-lg-row align-items-lg-center gap-2 mt-3 mt-lg-0">
            {!isAuthenticated && (
              <>
                <Link className="btn btn-link text-decoration-none text-ink fw-semibold" to="/login">
                  Sign in
                </Link>
                <Link className="btn btn-primary" to="/register">
                  Get started
                </Link>
              </>
            )}

            {isAuthenticated && (
              <div className="dropdown">
                <button
                  className="btn btn-outline-primary d-flex align-items-center gap-2 dropdown-toggle"
                  type="button"
                  data-bs-toggle="dropdown"
                  aria-expanded="false"
                >
                  <span className="jt-avatar">{initials(user?.fullName)}</span>
                  <span className="d-none d-sm-inline">{user?.fullName?.split(' ')[0] || 'Account'}</span>
                </button>
                <ul className="dropdown-menu dropdown-menu-end shadow-sm border-0 mt-2">
                  <li>
                    <span className="dropdown-item-text small text-muted-soft">
                      {isRecruiter ? 'Recruiter workspace' : 'Job seeker'}
                    </span>
                  </li>
                  <li>
                    <Link className="dropdown-item" to={dashboardPath}>
                      <i className="bi bi-speedometer2 me-2" aria-hidden="true" />
                      Dashboard
                    </Link>
                  </li>
                  {isRecruiter ? (
                    <li>
                      <Link className="dropdown-item" to="/recruiter/jobs">
                        <i className="bi bi-briefcase me-2" aria-hidden="true" />
                        Manage jobs
                      </Link>
                    </li>
                  ) : (
                    <>
                      <li>
                        <Link className="dropdown-item" to="/seeker/applications">
                          <i className="bi bi-send me-2" aria-hidden="true" />
                          My applications
                        </Link>
                      </li>
                      <li>
                        <Link className="dropdown-item" to="/seeker/saved">
                          <i className="bi bi-bookmark me-2" aria-hidden="true" />
                          Saved jobs
                        </Link>
                      </li>
                    </>
                  )}
                  <li>
                    <Link className="dropdown-item" to={`${dashboardPath}/profile`}>
                      <i className="bi bi-person-gear me-2" aria-hidden="true" />
                      Profile
                    </Link>
                  </li>
                  <li>
                    <hr className="dropdown-divider" />
                  </li>
                  <li>
                    <button className="dropdown-item text-danger" type="button" onClick={handleLogout}>
                      <i className="bi bi-box-arrow-right me-2" aria-hidden="true" />
                      Sign out
                    </button>
                  </li>
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
