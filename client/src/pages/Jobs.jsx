import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../api/client';
import JobCard from '../components/JobCard';
import Pagination from '../components/Pagination';
import EmptyState from '../components/EmptyState';
import { CardSkeleton } from '../components/Spinner';
import { useAuth } from '../context/AuthContext';
import { EXPERIENCE_LABELS, EXPERIENCE_LEVELS, JOB_TYPE_LABELS, JOB_TYPES } from '../lib/format';

export default function Jobs() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { isAuthenticated, isSeeker } = useAuth();
  const navigate = useNavigate();

  const query = useMemo(() => Object.fromEntries(searchParams.entries()), [searchParams]);
  const page = Number(query.page || 0);

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [savingId, setSavingId] = useState(null);
  const [draft, setDraft] = useState({
    q: query.q || '',
    location: query.location || '',
    minSalary: query.minSalary || ''
  });

  const searchKey = searchParams.toString();

  useEffect(() => {
    setDraft({
      q: query.q || '',
      location: query.location || '',
      minSalary: query.minSalary || ''
    });
  }, [searchKey, query.q, query.location, query.minSalary]);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    setLoading(true);
    setError('');

    api
      .jobs({ ...query, page, size: 9 }, controller.signal)
      .then((data) => {
        if (active) setResult(data);
      })
      .catch((err) => {
        if (active && err.name !== 'AbortError') {
          setError(err.message || 'Unable to load jobs right now.');
          setResult(null);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [searchKey, page]);

  const updateParams = useCallback(
    (patch) => {
      const next = new URLSearchParams(searchParams);
      Object.entries(patch).forEach(([key, value]) => {
        if (value === undefined || value === null || value === '') {
          next.delete(key);
        } else {
          next.set(key, value);
        }
      });
      if (!('page' in patch)) {
        next.delete('page');
      }
      setSearchParams(next, { replace: true });
    },
    [searchParams, setSearchParams]
  );

  const handleSubmit = (event) => {
    event.preventDefault();
    updateParams({
      q: draft.q.trim(),
      location: draft.location.trim(),
      minSalary: draft.minSalary.trim()
    });
  };

  const resetFilters = () => setSearchParams(new URLSearchParams(), { replace: true });

  const toggleSave = async (job) => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: '/jobs' } });
      return;
    }
    if (!isSeeker) {
      return;
    }
    setSavingId(job.id);
    try {
      if (job.saved) {
        await api.unsaveJob(job.id);
      } else {
        await api.saveJob(job.id);
      }
      setResult((current) =>
        current
          ? {
              ...current,
              content: current.content.map((item) =>
                item.id === job.id ? { ...item, saved: !job.saved } : item
              )
            }
          : current
      );
    } catch (err) {
      setError(err.message || 'Could not update saved jobs.');
    } finally {
      setSavingId(null);
    }
  };

  const jobs = result?.content || [];
  const activeFilters = ['q', 'location', 'category', 'jobType', 'experienceLevel', 'minSalary'].filter(
    (key) => query[key]
  );

  return (
    <>
      <header className="jt-page-header">
        <div className="container">
          <h1>Find your next role</h1>
          <p>
            {result ? `${result.totalElements} open role${result.totalElements === 1 ? '' : 's'} matching your
            search` : 'Search live openings from hiring teams on JobTrack'}
          </p>
        </div>
      </header>

      <div className="container pb-5">
        <div className="row g-4">
          <aside className="col-lg-3">
            <div className="jt-panel p-3 jt-filter-panel">
              <div className="d-flex align-items-center justify-content-between mb-3">
                <h2 className="h6 mb-0">Filters</h2>
                {activeFilters.length > 0 && (
                  <button className="btn btn-sm btn-link text-decoration-none p-0" type="button" onClick={resetFilters}>
                    Clear all
                  </button>
                )}
              </div>

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label" htmlFor="filter-q">
                    Keyword
                  </label>
                  <input
                    id="filter-q"
                    className="form-control"
                    placeholder="e.g. React developer"
                    value={draft.q}
                    onChange={(event) => setDraft({ ...draft, q: event.target.value })}
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label" htmlFor="filter-location">
                    Location
                  </label>
                  <input
                    id="filter-location"
                    className="form-control"
                    placeholder="City or remote"
                    value={draft.location}
                    onChange={(event) => setDraft({ ...draft, location: event.target.value })}
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label" htmlFor="filter-salary">
                    Minimum salary
                  </label>
                  <input
                    id="filter-salary"
                    type="number"
                    min="0"
                    step="1000"
                    className="form-control"
                    placeholder="e.g. 80000"
                    value={draft.minSalary}
                    onChange={(event) => setDraft({ ...draft, minSalary: event.target.value })}
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label" htmlFor="filter-type">
                    Job type
                  </label>
                  <select
                    id="filter-type"
                    className="form-select"
                    value={query.jobType || ''}
                    onChange={(event) => updateParams({ jobType: event.target.value })}
                  >
                    <option value="">All types</option>
                    {JOB_TYPES.map((type) => (
                      <option value={type} key={type}>
                        {JOB_TYPE_LABELS[type]}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mb-3">
                  <label className="form-label" htmlFor="filter-level">
                    Experience
                  </label>
                  <select
                    id="filter-level"
                    className="form-select"
                    value={query.experienceLevel || ''}
                    onChange={(event) => updateParams({ experienceLevel: event.target.value })}
                  >
                    <option value="">Any level</option>
                    {EXPERIENCE_LEVELS.map((level) => (
                      <option value={level} key={level}>
                        {EXPERIENCE_LABELS[level]}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mb-3">
                  <label className="form-label" htmlFor="filter-category">
                    Category
                  </label>
                  <input
                    id="filter-category"
                    className="form-control"
                    placeholder="e.g. Engineering"
                    value={query.category || ''}
                    onChange={(event) => updateParams({ category: event.target.value })}
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label" htmlFor="filter-sort">
                    Sort by
                  </label>
                  <select
                    id="filter-sort"
                    className="form-select"
                    value={query.sort || 'newest'}
                    onChange={(event) => updateParams({ sort: event.target.value })}
                  >
                    <option value="newest">Newest first</option>
                    <option value="oldest">Oldest first</option>
                    <option value="salary">Highest salary</option>
                    <option value="title">Job title (A–Z)</option>
                  </select>
                </div>

                <button className="btn btn-primary w-100" type="submit">
                  Apply filters
                </button>
              </form>
            </div>
          </aside>

          <div className="col-lg-9">
            {activeFilters.length > 0 && (
              <div className="d-flex flex-wrap gap-2 mb-3">
                {activeFilters.map((key) => (
                  <button
                    key={key}
                    type="button"
                    className="jt-chip"
                    onClick={() => updateParams({ [key]: '' })}
                  >
                    {key === 'q' ? 'Keyword' : key.replace(/([A-Z])/g, ' $1')}: {query[key]}
                    <i className="bi bi-x-lg" aria-hidden="true" />
                  </button>
                ))}
              </div>
            )}

            {error && (
              <div className="alert alert-danger" role="alert">
                {error}
              </div>
            )}

            {loading ? (
              <CardSkeleton count={6} />
            ) : jobs.length > 0 ? (
              <>
                <div className="row g-4">
                  {jobs.map((job) => (
                    <div className="col-md-6 col-xl-4" key={job.id}>
                      <JobCard
                        job={job}
                        onToggleSave={isSeeker ? toggleSave : undefined}
                        saving={savingId === job.id}
                      />
                    </div>
                  ))}
                </div>
                <Pagination
                  page={result?.page ?? 0}
                  totalPages={result?.totalPages ?? 0}
                  onChange={(nextPage) => {
                    updateParams({ page: nextPage });
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                />
              </>
            ) : (
              <EmptyState
                icon="bi-search"
                title="No jobs match those filters"
                description="Try a broader keyword, a different location or clear the filters to see every open role."
                action={
                  <button className="btn btn-outline-primary" type="button" onClick={resetFilters}>
                    Clear filters
                  </button>
                }
              />
            )}

            {!isAuthenticated && (
              <div className="jt-panel p-4 mt-4 d-flex flex-wrap align-items-center justify-content-between gap-3">
                <div>
                  <div className="fw-semibold text-ink">Want to save jobs and track applications?</div>
                  <div className="small text-muted-soft">
                    Create a free candidate account to apply in one click.
                  </div>
                </div>
                <div className="d-flex gap-2">
                  <Link className="btn btn-outline-primary" to="/login" state={{ from: '/jobs' }}>
                    Sign in
                  </Link>
                  <Link className="btn btn-primary" to="/register">
                    Create account
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
