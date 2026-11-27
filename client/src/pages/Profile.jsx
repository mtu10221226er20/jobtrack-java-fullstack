import { useEffect, useState } from 'react';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import Spinner from '../../components/Spinner';

export default function Profile() {
  const { user, isRecruiter, refresh } = useAuth();
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) return;
    setForm({
      fullName: user.fullName || '',
      headline: user.headline || '',
      location: user.location || '',
      phone: user.phone || '',
      bio: user.bio || '',
      companyName: user.companyName || '',
      companyWebsite: user.companyWebsite || '',
      skills: user.skills || '',
      experienceYears: user.experienceYears ?? ''
    });
  }, [user]);

  if (!form) {
    return <Spinner label="Loading your profile…" />;
  }

  const update = (key) => (event) => setForm({ ...form, [key]: event.target.value });

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setMessage('');
    setError('');
    try {
      await api.updateProfile({
        fullName: form.fullName.trim(),
        headline: form.headline.trim() || null,
        location: form.location.trim() || null,
        phone: form.phone.trim() || null,
        bio: form.bio.trim() || null,
        companyName: isRecruiter ? form.companyName.trim() || null : null,
        companyWebsite: isRecruiter ? form.companyWebsite.trim() || null : null,
        skills: isRecruiter ? null : form.skills.trim() || null,
        experienceYears: !isRecruiter && form.experienceYears !== '' ? Number(form.experienceYears) : null
      });
      await refresh();
      setMessage('Profile updated successfully.');
    } catch (err) {
      setError(err.message || 'Could not save your profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <header className="jt-page-header">
        <div className="container">
          <h1>Profile settings</h1>
          <p>Keep your details current so recruiters and matches stay accurate.</p>
        </div>
      </header>

      <div className="container pb-5">
        <div className="row g-4">
          <div className="col-lg-4">
            <div className="jt-panel p-4 text-center">
              <span className="jt-avatar mx-auto mb-3" style={{ width: 72, height: 72, fontSize: '1.4rem' }}>
                {form.fullName
                  .split(' ')
                  .filter(Boolean)
                  .slice(0, 2)
                  .map((part) => part[0].toUpperCase())
                  .join('') || 'JT'}
              </span>
              <div className="fw-semibold text-ink">{form.fullName || 'Your name'}</div>
              <div className="small text-muted-soft">{user?.email}</div>
              <div className="mt-3">
                <span className="jt-chip jt-chip-plain">{isRecruiter ? 'Recruiter' : 'Job seeker'}</span>
              </div>
              {form.headline && <p className="small text-muted-soft mt-3 mb-0">{form.headline}</p>}
            </div>
          </div>

          <div className="col-lg-8">
            <div className="jt-panel p-4">
              {message && (
                <div className="alert alert-success py-2 small" role="status">
                  {message}
                </div>
              )}
              {error && (
                <div className="alert alert-danger py-2 small" role="alert">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="profile-name">
                      Full name
                    </label>
                    <input id="profile-name" className="form-control" required value={form.fullName} onChange={update('fullName')} />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="profile-headline">
                      {isRecruiter ? 'Job title' : 'Headline'}
                    </label>
                    <input
                      id="profile-headline"
                      className="form-control"
                      value={form.headline}
                      onChange={update('headline')}
                      placeholder={isRecruiter ? 'Talent Acquisition Lead' : 'Frontend Developer'}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="profile-location">
                      Location
                    </label>
                    <input id="profile-location" className="form-control" value={form.location} onChange={update('location')} />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="profile-phone">
                      Phone
                    </label>
                    <input id="profile-phone" className="form-control" value={form.phone} onChange={update('phone')} />
                  </div>

                  {isRecruiter ? (
                    <>
                      <div className="col-md-6">
                        <label className="form-label" htmlFor="profile-company">
                          Company name
                        </label>
                        <input id="profile-company" className="form-control" value={form.companyName} onChange={update('companyName')} />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label" htmlFor="profile-website">
                          Company website
                        </label>
                        <input
                          id="profile-website"
                          className="form-control"
                          value={form.companyWebsite}
                          onChange={update('companyWebsite')}
                          placeholder="https://company.com"
                        />
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="col-md-8">
                        <label className="form-label" htmlFor="profile-skills">
                          Skills
                        </label>
                        <input
                          id="profile-skills"
                          className="form-control"
                          value={form.skills}
                          onChange={update('skills')}
                          placeholder="React, TypeScript, Node.js"
                        />
                        <div className="form-text">Comma separated — used to match you with relevant roles.</div>
                      </div>
                      <div className="col-md-4">
                        <label className="form-label" htmlFor="profile-experience">
                          Years of experience
                        </label>
                        <input
                          id="profile-experience"
                          type="number"
                          min="0"
                          max="60"
                          className="form-control"
                          value={form.experienceYears}
                          onChange={update('experienceYears')}
                        />
                      </div>
                    </>
                  )}

                  <div className="col-12">
                    <label className="form-label" htmlFor="profile-bio">
                      {isRecruiter ? 'About you' : 'Professional summary'}
                    </label>
                    <textarea
                      id="profile-bio"
                      className="form-control"
                      rows="5"
                      maxLength={2000}
                      value={form.bio}
                      onChange={update('bio')}
                    />
                  </div>
                </div>

                <div className="d-flex justify-content-end mt-4">
                  <button className="btn btn-primary" type="submit" disabled={saving}>
                    {saving ? 'Saving…' : 'Save changes'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
