import { CATEGORY_STYLES, formatCurrency, formatDateTime } from '../utils/format.js';

export function EventCard({ event, onBook, index = 0 }) {
  const isSoldOut = event.availableSeats <= 0;
  const hasStarted = new Date(event.dateTime).getTime() <= Date.now();
  const isDisabled = isSoldOut || hasStarted;

  const badgeClass =
    CATEGORY_STYLES[event.category] || 'bg-slate-100 text-slate-700 border-slate-200';

  const seatRatio =
    event.totalSeats > 0 ? Math.round((event.availableSeats / event.totalSeats) * 100) : 0;

  return (
    <article
      style={{ animationDelay: `${Math.min(index * 60, 360)}ms` }}
      className="animate-card-enter group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs transition-all duration-250 ease-out hover:-translate-y-1.5 hover:border-slate-400/80 hover:shadow-[0_18px_36px_-12px_rgba(15,23,42,0.14)]"
    >
      {/* Top Ticket Body */}
      <div className="p-5 sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-2">
          <span
            className={`rounded-full border px-3 py-1 text-xs font-semibold tracking-wide ${badgeClass}`}
          >
            {event.category}
          </span>
          <span className="rounded-md bg-slate-100 px-2.5 py-0.5 font-mono text-xs font-medium text-slate-600">
            {event.eventCode}
          </span>
        </div>

        <h3 className="text-xl font-bold tracking-tight text-slate-950 leading-snug transition-colors group-hover:text-slate-700">
          {event.name}
        </h3>

        <div className="mt-3 space-y-1.5 text-sm text-slate-600">
          <p className="flex items-center gap-2">
            <svg
              className="h-4 w-4 shrink-0 text-slate-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.8}
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z"
              />
            </svg>
            <span className="font-medium text-slate-700">{event.venue}</span>
          </p>

          <p className="flex items-center gap-2">
            <svg
              className="h-4 w-4 shrink-0 text-slate-500"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.8}
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5"
              />
            </svg>
            <span className="font-semibold text-slate-700">{formatDateTime(event.dateTime)}</span>
          </p>
        </div>

        <div className="mt-5">
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <span className="font-medium text-slate-500">Availability</span>
            <span
              className={`inline-flex items-center gap-1.5 font-semibold ${
                isSoldOut ? 'text-rose-600' : 'text-emerald-700'
              }`}
            >
              {!isSoldOut && !hasStarted && (
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" aria-hidden="true" />
              )}
              {isSoldOut ? 'Sold Out' : `${event.availableSeats} / ${event.totalSeats} seats`}
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className={`h-full rounded-full transition-all duration-500 ease-out ${
                isSoldOut ? 'bg-rose-500' : 'bg-slate-900'
              }`}
              style={{ width: `${seatRatio}%` }}
            />
          </div>
        </div>
      </div>

      {/* Perforated Ticket Divider with Side Notches */}
      <div className="relative flex items-center">
        <span
          className="absolute -left-2.5 h-5 w-5 rounded-full border border-slate-200/90 bg-slate-50"
          aria-hidden="true"
        />
        <div className="w-full border-t border-dashed border-slate-200 mx-3" />
        <span
          className="absolute -right-2.5 h-5 w-5 rounded-full border border-slate-200/90 bg-slate-50"
          aria-hidden="true"
        />
      </div>

      {/* Bottom Ticket Stub */}
      <div className="flex items-center justify-between gap-4 bg-slate-50/70 px-5 py-4 sm:px-6">
        <div>
          <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Ticket Price
          </span>
          <span className="text-xl font-extrabold tracking-tight text-slate-950">
            {formatCurrency(event.ticketPrice)}
          </span>
        </div>

        <button
          type="button"
          disabled={isDisabled}
          onClick={() => onBook(event)}
          className="btn-shine rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-all duration-150 hover:bg-slate-800 hover:shadow-md active:scale-[0.97] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none"
        >
          {hasStarted ? 'Event Started' : isSoldOut ? 'Sold Out' : 'Book Tickets'}
        </button>
      </div>
    </article>
  );
}
