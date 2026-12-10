import { CATEGORY_STYLES, formatCurrency, formatDateTime } from '../utils/format.js';

export function EventCard({ event, onBook }) {
  const isSoldOut = event.availableSeats <= 0;
  const hasStarted = new Date(event.dateTime).getTime() <= Date.now();
  const isDisabled = isSoldOut || hasStarted;

  const badgeClass =
    CATEGORY_STYLES[event.category] || 'bg-slate-700/40 text-slate-300 border-slate-600/40';

  const seatRatio =
    event.totalSeats > 0 ? Math.round((event.availableSeats / event.totalSeats) * 100) : 0;

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/70 p-5 shadow-lg transition hover:border-indigo-500/40 hover:bg-slate-900">
      <div>
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badgeClass}`}>
            {event.category}
          </span>
          <span className="font-mono text-xs text-slate-400">{event.eventCode}</span>
        </div>

        <h3 className="text-lg font-semibold text-white leading-snug">{event.name}</h3>
        <p className="mt-1.5 text-sm text-slate-400">{event.venue}</p>
        <p className="mt-1 text-xs font-medium text-indigo-300">{formatDateTime(event.dateTime)}</p>
      </div>

      <div className="mt-5 border-t border-slate-800 pt-4">
        <div className="mb-3 flex items-baseline justify-between">
          <div>
            <span className="text-xs text-slate-400 block">Ticket Price</span>
            <span className="text-lg font-bold text-white">{formatCurrency(event.ticketPrice)}</span>
          </div>
          <div className="text-right">
            <span className="text-xs text-slate-400 block">Availability</span>
            <span
              className={`text-sm font-semibold ${
                isSoldOut ? 'text-rose-400' : 'text-emerald-400'
              }`}
            >
              {isSoldOut ? 'Sold Out' : `${event.availableSeats} / ${event.totalSeats} seats`}
            </span>
          </div>
        </div>

        <div className="mb-4 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
          <div
            className={`h-full rounded-full transition-all ${
              isSoldOut ? 'bg-rose-500' : 'bg-indigo-500'
            }`}
            style={{ width: `${seatRatio}%` }}
          />
        </div>

        <button
          type="button"
          disabled={isDisabled}
          onClick={() => onBook(event)}
          className="w-full rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-600/20 transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500 disabled:shadow-none"
        >
          {hasStarted ? 'Event Started' : isSoldOut ? 'Sold Out' : 'Book Tickets'}
        </button>
      </div>
    </article>
  );
}
