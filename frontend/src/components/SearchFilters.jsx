const CATEGORIES = ['', 'CONCERT', 'CONFERENCE', 'SPORTS', 'THEATRE'];

export function SearchFilters({ filters, onChange, onSearch, onClear }) {
  const update = (field) => (e) => {
    onChange({ ...filters, [field]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch();
  };

  const inputClass =
    'w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-slate-900 focus:bg-white focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition';

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-xs"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label htmlFor="filter-name" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
            Event Name
          </label>
          <input
            id="filter-name"
            type="text"
            placeholder="Search by name..."
            value={filters.name}
            onChange={update('name')}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="filter-venue" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
            Venue
          </label>
          <input
            id="filter-venue"
            type="text"
            placeholder="Filter by venue..."
            value={filters.venue}
            onChange={update('venue')}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="filter-category" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
            Category
          </label>
          <select
            id="filter-category"
            value={filters.category}
            onChange={update('category')}
            className={inputClass}
          >
            <option value="">All Categories</option>
            {CATEGORIES.filter(Boolean).map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label htmlFor="filter-min-price" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
              Min ₹
            </label>
            <input
              id="filter-min-price"
              type="number"
              min={0}
              placeholder="0"
              value={filters.minPrice}
              onChange={update('minPrice')}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="filter-max-price" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
              Max ₹
            </label>
            <input
              id="filter-max-price"
              type="number"
              min={0}
              placeholder="Any"
              value={filters.maxPrice}
              onChange={update('maxPrice')}
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label htmlFor="filter-start-date" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
            Start Date
          </label>
          <input
            id="filter-start-date"
            type="date"
            value={filters.startDate}
            onChange={update('startDate')}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="filter-end-date" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
            End Date
          </label>
          <input
            id="filter-end-date"
            type="date"
            value={filters.endDate}
            onChange={update('endDate')}
            className={inputClass}
          />
        </div>

        <div className="sm:col-span-2 flex flex-col sm:flex-row items-stretch sm:items-end gap-2.5">
          <button
            type="submit"
            className="btn-shine flex-1 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 hover:shadow-sm active:scale-[0.97]"
          >
            Apply Filters
          </button>
          <button
            type="button"
            onClick={onClear}
            className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 hover:border-slate-300"
          >
            Clear
          </button>
        </div>
      </div>
    </form>
  );
}
