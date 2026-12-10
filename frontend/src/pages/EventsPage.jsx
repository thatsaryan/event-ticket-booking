import { useState, useEffect, useCallback } from 'react';
import { apiRequest } from '../api/client.js';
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

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Upcoming Events</h1>
          <p className="mt-1 text-sm text-slate-400">
            Discover concerts, conferences, sports, and theatre near you.
          </p>
        </div>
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
          className="flex items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300"
        >
          <span>{banner}</span>
          <button
            type="button"
            onClick={() => setBanner('')}
            className="text-xs font-semibold hover:text-white"
          >
            Dismiss
          </button>
        </div>
      )}

      {error && (
        <div role="alert" className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-64 animate-pulse rounded-2xl border border-slate-800 bg-slate-900/50"
            />
          ))}
        </div>
      ) : events.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 py-16 text-center">
          <p className="text-base font-medium text-slate-300">No upcoming events match your criteria.</p>
          <p className="mt-1 text-sm text-slate-500">Try adjusting or clearing your filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((evt) => (
            <EventCard key={evt.id} event={evt} onBook={setSelectedEvent} />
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
  );
}
