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
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-8">
      {/* Compact Welcome Banner */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-slate-700">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" aria-hidden="true" />
              Live Seat Availability
            </span>
            <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-4xl leading-tight">
              Welcome to EventPulse — Book your tickets.
            </h1>
            <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
              {user?.name ? `Hi ${user.name}, discover ` : 'Discover '}
              concerts, conferences, sports, and theatre with instant seat confirmation.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={scrollToDiscover}
              className="btn-shine inline-flex justify-center items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-all duration-150 hover:bg-slate-800 active:scale-[0.97]"
            >
              Browse Events ↓
            </button>
            <Link
              to="/bookings"
              className="inline-flex justify-center items-center rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 active:scale-[0.97]"
            >
              View My Bookings
            </Link>
          </div>
        </div>
      </section>

      {/* Search & Ticket-Stub Events Grid */}
      <section ref={discoverRef} className="space-y-6 scroll-mt-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-950">Upcoming Events</h2>
            <p className="mt-1 text-sm text-slate-500">
              Filter by name, venue, category, date range, or price.
            </p>
          </div>
          {!loading && (
            <span className="inline-flex w-fit items-center rounded-full border border-slate-200 bg-white px-3.5 py-1 text-xs font-semibold text-slate-700">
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
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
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
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {events.map((evt, idx) => (
              <EventCard key={evt.id} event={evt} index={idx} onBook={setSelectedEvent} />
            ))}
          </div>
        )}
      </section>

      <BookingModal
        event={selectedEvent}
        isOpen={Boolean(selectedEvent)}
        onClose={() => setSelectedEvent(null)}
        onBooked={handleBooked}
      />
    </main>
  );
}
