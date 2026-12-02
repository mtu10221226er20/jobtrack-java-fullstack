import { Link } from 'react-router-dom';
import { EXPERIENCE_LABELS, JOB_TYPE_LABELS, formatSalary, initials, labelFor, splitSkills, timeAgo } from '../lib/format';

export default function JobCard({ job, onToggleSave, saving = false, showStatus = false }) {
  const skills = splitSkills(job.skills).slice(0, 3);

  return (
    <article className="jt-card jt-card-hover h-100 p-4 d-flex flex-column">
      <div className="d-flex align-items-start gap-3 mb-3">
        <span className="jt-company-logo" aria-hidden="true">
          {initials(job.companyName)}
        </span>
        <div className="flex-grow-1 min-w-0">
          <h3 className="h6 mb-1">
            <Link to={`/jobs/${job.id}`} className="stretched-link text-decoration-none text-ink">
              {job.title}
            </Link>
          </h3>
          <div className="small text-muted-soft text-truncate">
            {job.companyName || 'Company'} · {job.location}
          </div>
        </div>
        {onToggleSave && (
          <button
            type="button"
            className="btn btn-sm btn-link text-decoration-none position-relative"
            style={{ zIndex: 2 }}
            aria-label={job.saved ? 'Remove from saved jobs' : 'Save job'}
            aria-pressed={Boolean(job.saved)}
            disabled={saving}
            onClick={(event) => {
              event.preventDefault();
              onToggleSave(job);
            }}
          >
            <i className={`bi ${job.saved ? 'bi-bookmark-fill text-primary' : 'bi-bookmark text-muted'}`} aria-hidden="true" />
          </button>
        )}
      </div>

      <p className="small text-muted-soft jt-clamp-2 mb-3">{job.description}</p>

      <div className="d-flex flex-wrap gap-2 mb-3">
        <span className="jt-chip">{labelFor(JOB_TYPE_LABELS, job.jobType)}</span>
        <span className="jt-chip jt-chip-plain">{labelFor(EXPERIENCE_LABELS, job.experienceLevel)}</span>
        {job.category && <span className="jt-chip jt-chip-accent">{job.category}</span>}
        {showStatus && (
          <span className={`jt-badge jt-badge-${job.status === 'OPEN' ? 'open' : 'closed'}`}>{job.status}</span>
        )}
        {job.applied && <span className="jt-chip jt-chip-amber">Applied</span>}
      </div>

      {skills.length > 0 && (
        <div className="mb-3">
          {skills.map((skill) => (
            <span className="jt-skill-pill" key={skill}>
              {skill}
            </span>
          ))}
        </div>
      )}

      <div className="mt-auto d-flex align-items-end justify-content-between pt-2">
        <div>
          <div className="fw-semibold text-ink small">{formatSalary(job.salaryMin, job.salaryMax, job.currency)}</div>
          <div className="small text-muted-soft">{timeAgo(job.createdAt)}</div>
        </div>
        <Link to={`/jobs/${job.id}`} className="btn btn-sm btn-outline-primary position-relative" style={{ zIndex: 2 }}>
          View role
        </Link>
      </div>
    </article>
  );
}
