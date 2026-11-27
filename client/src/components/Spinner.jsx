export default function Spinner({ label = 'Loading…', fullscreen = false }) {
  return (
    <div className={`d-flex flex-column align-items-center justify-content-center gap-3 ${fullscreen ? 'vh-100' : 'py-5'}`}>
      <div className="spinner-border text-primary" role="status" aria-hidden="true" />
      <span className="small text-muted-soft">{label}</span>
    </div>
  );
}

export function CardSkeleton({ count = 3 }) {
  return (
    <div className="row g-4" aria-hidden="true">
      {Array.from({ length: count }).map((_, index) => (
        <div className="col-md-6 col-xl-4" key={index}>
          <div className="jt-card p-4">
            <div className="d-flex gap-3 mb-3">
              <div className="jt-skeleton" style={{ width: 48, height: 48 }} />
              <div className="flex-grow-1">
                <div className="jt-skeleton mb-2" style={{ height: 14, width: '70%' }} />
                <div className="jt-skeleton" style={{ height: 12, width: '45%' }} />
              </div>
            </div>
            <div className="jt-skeleton mb-2" style={{ height: 12 }} />
            <div className="jt-skeleton mb-3" style={{ height: 12, width: '80%' }} />
            <div className="d-flex gap-2">
              <div className="jt-skeleton" style={{ height: 24, width: 80, borderRadius: 999 }} />
              <div className="jt-skeleton" style={{ height: 24, width: 64, borderRadius: 999 }} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
