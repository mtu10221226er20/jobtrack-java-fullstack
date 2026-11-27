import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/client';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';
import Spinner from '../../components/Spinner';
import { EXPERIENCE_LEVELS, JOB_TYPES, formatSalary, labelFor } from '../../lib/format';

const EMPTY_FORM = {
  title: '',
  description: '',
  location: '',
  category: '',
  jobType: 'FULL_TIME',
  experienceLevel: 'MID',
  skills: '',
  salaryMin: '',
  salaryMax: '',
  currency: 'USD',
  openings: '1',
  closingDate: ''
};

const toForm = (job) => ({
  title: job.title || '',
  description: job.description || '',
  location: job.location || '',
  category: job.category || '',
  jobType: job.jobType || 'FULL_TIME',
  experienceLevel: job.experienceLevel || 'MID',
  skills: job.skills || '',
  salaryMin: job.salaryMin ?? '',
  salaryMax: job.salaryMax ?? '',
  currency: job.currency || 'USD',
  openings: job.openings ?? '1',
  closingDate: job.closingDate || ''
});

export default function RecruiterJobs() {
  const [jobs, setJobs] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState(null);

  const load = () => {
    setLoading(true);
    api
      .recruiterJobs()
      .then((data) => setJobs(data || []))
      .catch((err) => setError(err.message || 'Could not load your job postings.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const update = (key) => (event) => setForm({ ...form, [key]: event.target.value });

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setShowForm(true);
    setError('');
    setNotice('');
  };

  const openEdit = (job) => {
    setEditingId(job.id);
    setForm(toForm(job));
    setShowForm(true);
    setError('');
    setNotice('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setNotice('');

    if (form.description.trim().length < 30) {
      setError('The job description must be at least 30 characters long.');
      return;
    }

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      location: form.location.trim(),
      category: form.category.trim(),
      jobType: form.jobType,
      experienceLevel: form.experienceLevel,
      skills: form.skills.trim() || null,
      salaryMin: form.salaryMin === '' ? null : Number(form.salaryMin),
      salaryMax: form.salaryMax === '' ? null : Number(form.salaryMax),
      currency: form.currency.trim() || 'USD',
      openings: form.openings === '' ? 1 : Number(form.openings),
      closingDate: form.closingDate || null
    };

    setSaving(true);
    try {
      if (editingId) {
        await api.updateJob(editingId, payload);
        setNotice('Job posting updated.');
      } else {
        await api.createJob(payload);
        setNotice('Job posting published.');
      }
      setShowForm(false);
      setEditingId(null);
      setForm(EMPTY_FORM);
      load();
    } catch (err) {
      setError(err.message || 'Could not save the job posting.');
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (job) => {
    const next = job.status === 'OPEN' ? 'CLOSED' : 'OPEN';
    setBusyId(job.id);
    try {
      await api.changeJobStatus(job.id, next);
      setJobs((current) => (current || []).map((item) => (item.id === job.id ? { ...item, status: next } : item)));
    } catch (err) {
      setError(err.message || 'Could not change the job status.');
    } finally {
      setBusyId(null);
    }
  };

  const remove = async (job) => {
    if (!window.confirm(`Delete “${job.title}”? Applications for this role will also be removed.`)) return;
    setBusyId(job.id);
    try {
      await api.deleteJob(job.id);
      setJobs((current) => (current || []).filter((item) => item.id !== job.id));
      setNotice('Job posting deleted.');
    } catch (err) {
      setError(err.message || 'Could not delete the job posting.');
    } finally {
      setBusyId(null);
    }
  };

  const stats = useMemo(() => {
    const list = jobs || [];
    return {
      total: list.length,
      open: list.filter((job) => job.status === 'OPEN').length,
      applicants: list.reduce((sum, job) => sum + (job.applicantCount || 0), 0)
    };
  }, [jobs]);

  return (
    <>
      <header className="jt-page-header">
        <div className="container">
          <div className="d-flex flex-wrap justify-content-between align-items-end gap-3">
            <div>
              <h1>Job postings</h1>
              <p className="mb-0">
                {stats.total} posting{stats.total === 1 ? '' : 's'} · {stats.open} open · {stats.applicants} applicants
              </p>
            </div>
            <button className="btn btn-accent" type="button" onClick={openCreate}>
              <i className="bi bi-plus-lg me-1" aria-hidden="true" /> New job
            </button>
          </div>
        </div>
      </header>

      <div className="container pb-5">
        {notice && (
          <div className="alert alert-success py-2 small" role="status">
            {notice}
          </div>
        )}
        {error && (
          <div className="alert alert-danger py-2 small" role="alert">
            {error}
          </div>
        )}

        {showForm && (
          <div className="jt-panel p-4 mb-4">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h2 className="h6 mb-0">{editingId ? 'Edit job posting' : 'Create a job posting'}</h2>
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary"
                onClick={() => {
                  setShowForm(false);
                  setEditingId(null);
                }}
              >
                Cancel
              </button>
            </div>

            <form onSubmit={submit}>
              <div className="row g-3">
                <div className="col-md-8">
                  <label className="form-label" htmlFor="job-title">
                    Job title
                  </label>
                  <input id="job-title" className="form-control" required maxLength={160} value={form.title} onChange={update('title')} placeholder="Senior React Developer" />
                </div>
                <div className="col-md-4">
                  <label className="form-label" htmlFor="job-category">
                    Category
                  </label>
                  <input id="job-category" className="form-control" required maxLength={80} value={form.category} onChange={update('category')} placeholder="Engineering" />
                </div>

                <div className="col-md-6">
                  <label className="form-label" htmlFor="job-location">
                    Location
                  </label>
                  <input id="job-location" className="form-control" required maxLength={160} value={form.location} onChange={update('location')} placeholder="Remote · EU" />
                </div>
                <div className="col-md-3">
                  <label className="form-label" htmlFor="job-type">
                    Work type
                  </label>
                  <select id="job-type" className="form-select" value={form.jobType} onChange={update('jobType')}>
                    {JOB_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {labelFor({ FULL_TIME: 'Full time', PART_TIME: 'Part time', CONTRACT: 'Contract', INTERNSHIP: 'Internship', REMOTE: 'Remote' }, type)}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-md-3">
                  <label className="form-label" htmlFor="job-level">
                    Experience
                  </label>
                  <select id="job-level" className="form-select" value={form.experienceLevel} onChange={update('experienceLevel')}>
                    {EXPERIENCE_LEVELS.map((level) => (
                      <option key={level} value={level}>
                        {labelFor({ ENTRY: 'Entry level', JUNIOR: 'Junior', MID: 'Mid level', SENIOR: 'Senior', LEAD: 'Lead / Principal' }, level)}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-md-3">
                  <label className="form-label" htmlFor="job-salary-min">
                    Salary min
                  </label>
                  <input id="job-salary-min" type="number" min="0" className="form-control" value={form.salaryMin} onChange={update('salaryMin')} placeholder="60000" />
                </div>
                <div className="col-md-3">
                  <label className="form-label" htmlFor="job-salary-max">
                    Salary max
                  </label>
                  <input id="job-salary-max" type="number" min="0" className="form-control" value={form.salaryMax} onChange={update('salaryMax')} placeholder="90000" />
                </div>
                <div className="col-md-2">
                  <label className="form-label" htmlFor="job-currency">
                    Currency
                  </label>
                  <input id="job-currency" className="form-control" maxLength={8} value={form.currency} onChange={update('currency')} />
                </div>
                <div className="col-md-2">
                  <label className="form-label" htmlFor="job-openings">
                    Openings
                  </label>
                  <input id="job-openings" type="number" min="1" className="form-control" value={form.openings} onChange={update('openings')} />
                </div>
                <div className="col-md-2">
                  <label className="form-label" htmlFor="job-closing">
                    Closing date
                  </label>
                  <input id="job-closing" type="date" className="form-control" value={form.closingDate} onChange={update('closingDate')} />
                </div>

                <div className="col-12">
                  <label className="form-label" htmlFor="job-skills">
                    Required skills
                  </label>
                  <input id="job-skills" className="form-control" maxLength={240} value={form.skills} onChange={update('skills')} placeholder="React, TypeScript, REST APIs" />
                  <div className="form-text">Comma separated — shown as skill pills on the job card.</div>
                </div>

                <div className="col-12">
                  <label className="form-label" htmlFor="job-description">
                    Description
                  </label>
                  <textarea id="job-description" className="form-control" rows="8" required minLength={30} maxLength={6000} value={form.description} onChange={update('description')} placeholder="Describe the role, responsibilities, team and what makes it a great opportunity." />
                </div>
              </div>

              <div className="d-flex justify-content-end gap-2 mt-4">
                <button className="btn btn-primary" type="submit" disabled={saving}>
                  {saving ? 'Saving…' : editingId ? 'Save changes' : 'Publish job'}
                </button>
              </div>
            </form>
          </div>
        )}

        {loading ? (
          <Spinner label="Loading your postings…" />
        ) : (jobs || []).length === 0 ? (
          <EmptyState
            icon="bi-briefcase"
            title="No job postings yet"
            description="Create your first posting and start building your candidate pipeline."
            action={
              <button className="btn btn-primary" type="button" onClick={openCreate}>
                Create a job post
              </button>
            }
          />
        ) : (
          <div className="jt-panel p-3 p-md-4">
            <div className="table-responsive">
              <table className="table jt-table align-middle mb-0">
                <thead>
                  <tr>
                    <th scope="col">Role</th>
                    <th scope="col">Type</th>
                    <th scope="col">Salary</th>
                    <th scope="col">Status</th>
                    <th scope="col">Applicants</th>
                    <th scope="col" className="text-end">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {(jobs || []).map((job) => (
                    <tr key={job.id}>
                      <td>
                        <Link className="fw-semibold text-ink text-decoration-none" to={`/jobs/${job.id}`}>
                          {job.title}
                        </Link>
                        <div className="small text-muted-soft">
                          {job.location} · {job.category}
                        </div>
                      </td>
                      <td className="small">{labelFor({ FULL_TIME: 'Full time', PART_TIME: 'Part time', CONTRACT: 'Contract', INTERNSHIP: 'Internship', REMOTE: 'Remote' }, job.jobType)}</td>
                      <td className="small">{formatSalary(job.salaryMin, job.salaryMax, job.currency)}</td>
                      <td>
                        <StatusBadge status={job.status} />
                      </td>
                      <td className="fw-semibold">{job.applicantCount ?? 0}</td>
                      <td className="text-end">
                        <div className="d-flex flex-wrap justify-content-end gap-2">
                          <Link className="btn btn-sm btn-outline-primary" to={`/recruiter/jobs/${job.id}/applicants`}>
                            Applicants
                          </Link>
                          <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => openEdit(job)}>
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-secondary"
                            disabled={busyId === job.id}
                            onClick={() => toggleStatus(job)}
                          >
                            {job.status === 'OPEN' ? 'Close' : 'Reopen'}
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger"
                            disabled={busyId === job.id}
                            onClick={() => remove(job)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
