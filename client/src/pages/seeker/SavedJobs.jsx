import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/client';
import JobCard from '../../components/JobCard';
import EmptyState from '../../components/EmptyState';
import { CardSkeleton } from '../../components/Spinner';

export default function SavedJobs() {
  const [jobs, setJobs] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    api
      .savedJobs(controller.signal)
      .then((data) => {
        if (active) setJobs(data || []);
      })
      .catch((err) => {
        if (active && err.name !== 'AbortError') setError(err.message || 'Could not load saved jobs.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  const remove = async (job) => {
    setBusyId(job.id);
    try {
      await api.unsaveJob(job.id);
      setJobs((current) => (current || []).filter((item) => item.id !== job.id));
    } catch (err) {
      setError(err.message || 'Could not remove the saved job.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <>
      <header className="jt-page-header">
        <div className="container">
          <h1>Saved jobs</h1>
          <p>Your shortlist — revisit roles before you apply.</p>
        </div>
      </header>

      <div className="container pb-5">
        {error && (
          <div className="alert alert-danger" role="alert">
            {error}
          </div>
        )}

        {loading ? (
          <CardSkeleton count={3} />
        ) : (jobs || []).length === 0 ? (
          <EmptyState
            icon="bi-bookmark"
            title="No saved jobs yet"
            description="Tap the bookmark icon on any job card to keep it here for later."
            action={
              <Link className="btn btn-primary" to="/jobs">
                Find jobs
              </Link>
            }
          />
        ) : (
          <div className="row g-4">
            {(jobs || []).map((job) => (
              <div className="col-md-6 col-xl-4" key={job.id}>
                <JobCard
                  job={{ ...job, saved: true }}
                  saving={busyId === job.id}
                  onToggleSave={remove}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
