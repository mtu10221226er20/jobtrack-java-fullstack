export default function Pagination({ page, totalPages, onChange }) {
  if (!totalPages || totalPages <= 1) {
    return null;
  }

  const pages = [];
  const start = Math.max(0, Math.min(page - 2, totalPages - 5));
  const end = Math.min(totalPages, start + 5);
  for (let index = start; index < end; index += 1) {
    pages.push(index);
  }

  return (
    <nav className="d-flex justify-content-center mt-4" aria-label="Job results pages">
      <ul className="pagination mb-0">
        <li className={`page-item${page === 0 ? ' disabled' : ''}`}>
          <button className="page-link" type="button" onClick={() => onChange(page - 1)} aria-label="Previous page">
            <i className="bi bi-chevron-left" aria-hidden="true" />
          </button>
        </li>
        {pages.map((index) => (
          <li className={`page-item${index === page ? ' active' : ''}`} key={index}>
            <button className="page-link" type="button" onClick={() => onChange(index)}>
              {index + 1}
            </button>
          </li>
        ))}
        <li className={`page-item${page >= totalPages - 1 ? ' disabled' : ''}`}>
          <button className="page-link" type="button" onClick={() => onChange(page + 1)} aria-label="Next page">
            <i className="bi bi-chevron-right" aria-hidden="true" />
          </button>
        </li>
      </ul>
    </nav>
  );
}
