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
    'w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:border-slate-900 focus:bg-white focus:outline-none transition';

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-5 shadow-xs"
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label htmlFor="filter-name" className="block text-xs font-medium text-slate-600 mb-1">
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
          <label htmlFor="filter-venue" className="block text-xs font-medium text-slate-600 mb-1">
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
          <label htmlFor="filter-category" className="block text-xs font-medium text-slate-600 mb-1">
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

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label htmlFor="filter-min-price" className="block text-xs font-medium text-slate-600 mb-1">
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
            <label htmlFor="filter-max-price" className="block text-xs font-medium text-slate-600 mb-1">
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
          <label htmlFor="filter-start-date" className="block text-xs font-medium text-slate-600 mb-1">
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
          <label htmlFor="filter-end-date" className="block text-xs font-medium text-slate-600 mb-1">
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

        <div className="sm:col-span-2 flex items-end gap-2">
          <button
            type="submit"
            className="flex-1 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 transition"
          >
            Apply Filters
          </button>
          <button
            type="button"
            onClick={onClear}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition"
          >
            Clear
          </button>
        </div>
      </div>
    </form>
  );
}
