export default function EmptyState({ icon = 'bi-inbox', title, description, action }) {
  return (
    <div className="jt-empty">
      <div className="jt-empty-icon">
        <i className={`bi ${icon}`} aria-hidden="true" />
      </div>
      <h5 className="mb-1">{title}</h5>
      {description && <p className="text-muted-soft mb-3 small" style={{ maxWidth: '26rem', margin: '0 auto' }}>{description}</p>}
      {action}
    </div>
  );
}
