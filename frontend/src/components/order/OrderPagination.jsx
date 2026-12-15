export default function OrderPagination({
  page,
  limit,
  totalItems,
  totalPages,
  onPageChange,
  onLimitChange,
}) {
  //   if (totalItems === 0 || totalPages <= 1) {
  //     return null;
  //   }
  if (totalItems === 0) return null;

  const startItem = (page - 1) * limit + 1;
  const endItem = Math.min(page * limit, totalItems);

  const getPageNumbers = () => {
    const maxVisiblePages = 5;
    const pages = [];

    let startPage = Math.max(1, page - 2);
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

    if (endPage - startPage + 1 < maxVisiblePages) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }

    return pages;
  };

  return (
    <div className="pagination-container">
      <div className="pagination-info">
        <span>
          Showing{" "}
          <strong>
            {startItem}–{endItem}
          </strong>{" "}
          of <strong>{totalItems}</strong> orders
        </span>

        <label className="page-size-selector">
          Rows per page
          <select
            value={limit}
            onChange={(event) => onLimitChange(Number(event.target.value))}
          >
            <option value={3}>3</option>
            <option value={10}>10</option>
            <option value={20}>20</option>
          </select>
        </label>
      </div>
      {totalPages > 1 && (
        <div className="pagination-controls">
          {/* Desktop controls */}
          <div className="pagination-desktop">
            <button
              type="button"
              disabled={page === 1}
              onClick={() => onPageChange(1)}
            >
              First
            </button>

            <button
              type="button"
              disabled={page === 1}
              onClick={() => onPageChange(page - 1)}
            >
              Previous
            </button>

            {getPageNumbers().map((pageNumber) => (
              <button
                type="button"
                key={pageNumber}
                className={pageNumber === page ? "active" : ""}
                aria-current={pageNumber === page ? "page" : undefined}
                onClick={() => onPageChange(pageNumber)}
              >
                {pageNumber}
              </button>
            ))}

            <button
              type="button"
              disabled={page === totalPages}
              onClick={() => onPageChange(page + 1)}
            >
              Next
            </button>

            <button
              type="button"
              disabled={page === totalPages}
              onClick={() => onPageChange(totalPages)}
            >
              Last
            </button>
          </div>

          {/* Mobile controls */}
          <div className="pagination-mobile">
            <button
              type="button"
              disabled={page === 1}
              onClick={() => onPageChange(1)}
              aria-label="First page"
            >
              <span aria-hidden="true">«</span>
            </button>

            <button
              type="button"
              disabled={page === 1}
              onClick={() => onPageChange(page - 1)}
              aria-label="Previous page"
            >
              <span aria-hidden="true">‹</span>
            </button>

            <span className="mobile-page-indicator">
              {page} / {totalPages}
            </span>

            <button
              type="button"
              disabled={page === totalPages}
              onClick={() => onPageChange(page + 1)}
              aria-label="Next page"
            >
              <span aria-hidden="true">›</span>
            </button>

            <button
              type="button"
              disabled={page === totalPages}
              onClick={() => onPageChange(totalPages)}
              aria-label="Last page"
            >
              <span aria-hidden="true">»</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
