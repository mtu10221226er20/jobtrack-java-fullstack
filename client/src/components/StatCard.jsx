export default function StatCard({ label, value, icon = 'bi-graph-up', tone = 'primary', hint }) {
  const tones = {
    primary: { background: '#eef3ff', color: '#2f5bea' },
    accent: { background: '#e6f7f4', color: '#0b7c6f' },
    amber: { background: '#fef4e3', color: '#9a6414' },
    violet: { background: '#efe9ff', color: '#5b3ec8' },
    slate: { background: '#f2f4f8', color: '#40506f' }
  };
  const style = tones[tone] || tones.primary;

  return (
    <div className="jt-stat-card">
      <div className="d-flex align-items-start justify-content-between mb-2">
        <span className="jt-stat-label">{label}</span>
        <span className="jt-stat-icon" style={style} aria-hidden="true">
          <i className={`bi ${icon}`} />
        </span>
      </div>
      <div className="jt-stat-value">{value}</div>
      {hint && <div className="small text-muted-soft mt-1">{hint}</div>}
    </div>
  );
}
