/** Presentation helpers shared across pages. */

export const JOB_TYPE_LABELS = {
  FULL_TIME: 'Full time',
  PART_TIME: 'Part time',
  CONTRACT: 'Contract',
  INTERNSHIP: 'Internship',
  REMOTE: 'Remote'
};

export const EXPERIENCE_LABELS = {
  ENTRY: 'Entry level',
  JUNIOR: 'Junior',
  MID: 'Mid level',
  SENIOR: 'Senior',
  LEAD: 'Lead / Principal'
};

export const STATUS_LABELS = {
  APPLIED: 'Applied',
  REVIEWING: 'In review',
  SHORTLISTED: 'Shortlisted',
  INTERVIEW: 'Interview',
  OFFER: 'Offer',
  REJECTED: 'Rejected',
  WITHDRAWN: 'Withdrawn'
};

export const APPLICATION_STATUSES = Object.keys(STATUS_LABELS);

export const RECRUITER_STATUSES = ['REVIEWING', 'SHORTLISTED', 'INTERVIEW', 'OFFER', 'REJECTED'];

export const JOB_TYPES = Object.keys(JOB_TYPE_LABELS);
export const EXPERIENCE_LEVELS = Object.keys(EXPERIENCE_LABELS);

export function labelFor(map, value) {
  if (!value) return '—';
  return map[value] || String(value).replaceAll('_', ' ').toLowerCase();
}

export function formatSalary(min, max, currency = 'USD') {
  if (!min && !max) return 'Salary not disclosed';
  const symbol = currency === 'USD' || !currency ? '$' : `${currency} `;
  const fmt = (value) => {
    if (value >= 1000) {
      const thousands = value / 1000;
      return `${symbol}${Number.isInteger(thousands) ? thousands : thousands.toFixed(1)}k`;
    }
    return `${symbol}${value}`;
  };
  if (min && max) return `${fmt(min)} – ${fmt(max)} / year`;
  if (min) return `From ${fmt(min)} / year`;
  return `Up to ${fmt(max)} / year`;
}

export function timeAgo(value) {
  if (!value) return '';
  const then = new Date(value).getTime();
  if (Number.isNaN(then)) return '';
  const seconds = Math.max(0, Math.floor((Date.now() - then) / 1000));
  const units = [
    ['year', 31536000],
    ['month', 2592000],
    ['week', 604800],
    ['day', 86400],
    ['hour', 3600],
    ['minute', 60]
  ];
  for (const [unit, size] of units) {
    const amount = Math.floor(seconds / size);
    if (amount >= 1) {
      return `${amount} ${unit}${amount > 1 ? 's' : ''} ago`;
    }
  }
  return 'Just now';
}

export function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

export function initials(name) {
  if (!name) return 'JT';
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

export function splitSkills(skills) {
  if (!skills) return [];
  return skills
    .split(',')
    .map((skill) => skill.trim())
    .filter(Boolean);
}

export const statusBadgeClass = (status) => `jt-badge jt-badge-${String(status || '').toLowerCase()}`;
