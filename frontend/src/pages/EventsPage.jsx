import { useState, useEffect, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { EventCard } from '../components/EventCard.jsx';
import { SearchFilters } from '../components/SearchFilters.jsx';
import { BookingModal } from '../components/BookingModal.jsx';

const INITIAL_FILTERS = {
  name: '',
  venue: '',
  category: '',
  startDate: '',
  endDate: '',
  minPrice: '',
  maxPrice: '',
};

export function EventsPage() {
  const { user } = useAuth();
  const discoverRef = useRef(null);

  const [events, setEvents] = useState([]);
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [banner, setBanner] = useState('');
  const [selectedEvent, setSelectedEvent] = useState(null);

  const fetchEvents = useCallback(async (activeFilters = INITIAL_FILTERS) => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      Object.entries(activeFilters).forEach(([key, val]) => {
        if (val !== '' && val !== undefined) params.set(key, val);
      });

      const queryString = params.toString();
      const endpoint = queryString ? `/events/search?${queryString}` : '/events';
      const res = await apiRequest(endpoint);
      setEvents(res.data.events || []);
    } catch (err) {
      setError(err.message || 'Failed to load events');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEvents(INITIAL_FILTERS);
  }, [fetchEvents]);

  const handleSearch = () => {
    fetchEvents(filters);
  };

  const handleClear = () => {
    setFilters(INITIAL_FILTERS);
    fetchEvents(INITIAL_FILTERS);
  };

  const handleBooked = (booking) => {
    setBanner(`Booking confirmed for ${booking.tickets} ticket(s)!`);
    fetchEvents(filters);
  };

  const scrollToDiscover = () => {
    discoverRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div>
      {/* Editorial Hero Welcome Section */}
      <section className="border-b border-slate-200/80 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-slate-700">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" aria-hidden="true" />
              Live Seat Availability
            </span>

            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-950 sm:text-5xl lg:text-6xl leading-[1.1]">
              Welcome to EventPulse.
              <span className="block text-slate-500 font-bold mt-1">
                Book your tickets in seconds.
              </span>
            </h1>

            <p className="mt-5 max-w-2xl text-base sm:text-lg text-slate-600 leading-relaxed">
              {user?.name ? `Hi ${user.name}, explore ` : 'Explore '}
              curated concerts, tech conferences, live sports, and theatre performances. Filter by
              venue, date, or budget and lock in your seats with instant confirmation.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={scrollToDiscover}
                className="btn-shine inline-flex items-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white shadow-xs transition-all duration-150 hover:bg-slate-800 hover:shadow-md active:scale-[0.97]"
              >
                Browse Events
                <svg
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                  aria-hidden="true"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 13.5L12 21m0 0l-7.5-7.5M12 21V3" />
                </svg>
              </button>

              <Link
                to="/bookings"
                className="inline-flex items-center rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition-all duration-150 hover:bg-slate-50 hover:border-slate-300 active:scale-[0.97]"
              >
                View My Bookings
              </Link>
            </div>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-4 border-t border-slate-100 pt-8 sm:grid-cols-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Real-Time Inventory
              </p>
              <p className="mt-1 text-sm font-medium text-slate-700">
                Atomic seat locking prevents double-booking.
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Transparent Pricing
              </p>
              <p className="mt-1 text-sm font-medium text-slate-700">
                No hidden fees—locked at booking time.
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Flexible Cancellation
              </p>
              <p className="mt-1 text-sm font-medium text-slate-700">
                Cancel eligible bookings anytime before start.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Search Form & Events Grid Below */}
      <main
        ref={discoverRef}
        className="mx-auto max-w-7xl px-4 py-12 sm:px-6 space-y-8 scroll-mt-16"
      >
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-950">
              Upcoming Events
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Search and filter by name, venue, category, date range, or price.
            </p>
          </div>
          {!loading && (
            <span className="inline-flex items-center rounded-full border border-slate-200 bg-white px-3.5 py-1 text-xs font-semibold text-slate-700">
              {events.length} {events.length === 1 ? 'event' : 'events'} available
            </span>
          )}
        </div>

        <SearchFilters
          filters={filters}
          onChange={setFilters}
          onSearch={handleSearch}
          onClear={handleClear}
        />

        {banner && (
          <div
            role="status"
            className="animate-banner-enter flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
          >
            <span>{banner}</span>
            <button
              type="button"
              onClick={() => setBanner('')}
              className="text-xs font-semibold hover:text-emerald-950"
            >
              Dismiss
            </button>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="animate-banner-enter rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
          >
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white"
              />
            ))}
          </div>
        ) : events.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
            <p className="text-base font-medium text-slate-700">
              No upcoming events match your criteria.
            </p>
            <p className="mt-1 text-sm text-slate-500">Try adjusting or clearing your filters.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((evt, idx) => (
              <EventCard key={evt.id} event={evt} index={idx} onBook={setSelectedEvent} />
            ))}
          </div>
        )}

        <BookingModal
          event={selectedEvent}
          isOpen={Boolean(selectedEvent)}
          onClose={() => setSelectedEvent(null)}
          onBooked={handleBooked}
        />
      </main>
    </div>
  );
}
