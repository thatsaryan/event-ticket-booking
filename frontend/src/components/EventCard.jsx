import { CATEGORY_STYLES, formatCurrency, formatDateTime } from '../utils/format.js';

export function EventCard({ event, onBook }) {
  const isSoldOut = event.availableSeats <= 0;
  const hasStarted = new Date(event.dateTime).getTime() <= Date.now();
  const isDisabled = isSoldOut || hasStarted;

  const badgeClass =
    CATEGORY_STYLES[event.category] || 'bg-slate-100 text-slate-700 border-slate-200';

  const seatRatio =
    event.totalSeats > 0 ? Math.round((event.availableSeats / event.totalSeats) * 100) : 0;

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition hover:border-slate-300 hover:shadow-md">
      <div>
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide ${badgeClass}`}>
            {event.category}
          </span>
          <span className="font-mono text-xs text-slate-400">{event.eventCode}</span>
        </div>

        <h3 className="text-lg font-semibold tracking-tight text-slate-900 leading-snug">
          {event.name}
        </h3>
        <p className="mt-1 text-sm text-slate-500">{event.venue}</p>
        <p className="mt-1.5 text-xs font-medium text-indigo-600">{formatDateTime(event.dateTime)}</p>
      </div>

      <div className="mt-5 border-t border-slate-100 pt-4">
        <div className="mb-3 flex items-baseline justify-between">
          <div>
            <span className="text-[11px] uppercase tracking-wider text-slate-400 block">Price</span>
            <span className="text-lg font-bold text-slate-900">{formatCurrency(event.ticketPrice)}</span>
          </div>
          <div className="text-right">
            <span className="text-[11px] uppercase tracking-wider text-slate-400 block">Availability</span>
            <span
              className={`text-sm font-semibold ${
                isSoldOut ? 'text-rose-600' : 'text-emerald-600'
              }`}
            >
              {isSoldOut ? 'Sold Out' : `${event.availableSeats} / ${event.totalSeats} seats`}
            </span>
          </div>
        </div>

        <div className="mb-4 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className={`h-full rounded-full transition-all ${
              isSoldOut ? 'bg-rose-500' : 'bg-slate-900'
            }`}
            style={{ width: `${seatRatio}%` }}
          />
        </div>

        <button
          type="button"
          disabled={isDisabled}
          onClick={() => onBook(event)}
          className="w-full rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
        >
          {hasStarted ? 'Event Started' : isSoldOut ? 'Sold Out' : 'Book Tickets'}
        </button>
      </div>
    </article>
  );
}
