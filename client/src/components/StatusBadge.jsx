import { STATUS_LABELS, statusBadgeClass } from '../lib/format';

export default function StatusBadge({ status, className = '' }) {
  const dotColors = {
    APPLIED: '#2446b8',
    REVIEWING: '#92600f',
    SHORTLISTED: '#1d5fbf',
    INTERVIEW: '#5b3ec8',
    OFFER: '#0a7a6d',
    REJECTED: '#b3352f',
    WITHDRAWN: '#5c6a83',
    OPEN: '#0a7a6d',
    CLOSED: '#5c6a83'
  };

  return (
    <span className={`${statusBadgeClass(status)} ${className}`}>
      <span
        aria-hidden="true"
        style={{
          width: 6,
          height: 6,
          borderRadius: '50%',
          background: dotColors[status] || '#5c6a83',
          display: 'inline-block'
        }}
      />
      {STATUS_LABELS[status] || status}
    </span>
  );
}
