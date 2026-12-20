import React from 'react';

// Gera a lista de páginas com reticências: 1 … 4 5 6 … 20
const getPages = (current, total) => {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);

  const pages = new Set([1, total, current, current - 1, current + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);

  return sorted.reduce((acc, page, i) => {
    if (i > 0 && page - sorted[i - 1] > 1) acc.push(`gap-${page}`);
    acc.push(page);
    return acc;
  }, []);
};

const Pagination = ({ currentPage, totalPages, onPageChange }) => {
  if (totalPages <= 1) return null;

  return (
    <nav className="lt-pagination" aria-label="Paginação">
      <button
        type="button"
        className="lt-page-btn"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        aria-label="Página anterior"
      >
        <i className="fa-solid fa-chevron-left" aria-hidden="true"></i>
      </button>

      {getPages(currentPage, totalPages).map((page) =>
        typeof page === 'string' ? (
          <span key={page} className="lt-page-gap">…</span>
        ) : (
          <button
            key={page}
            type="button"
            className={`lt-page-btn ${page === currentPage ? 'is-active' : ''}`}
            onClick={() => onPageChange(page)}
            aria-current={page === currentPage ? 'page' : undefined}
          >
            {page}
          </button>
        )
      )}

      <button
        type="button"
        className="lt-page-btn"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        aria-label="Próxima página"
      >
        <i className="fa-solid fa-chevron-right" aria-hidden="true"></i>
      </button>
    </nav>
  );
};

export default Pagination;
