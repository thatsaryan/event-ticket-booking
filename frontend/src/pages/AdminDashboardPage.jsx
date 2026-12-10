import { useState, useEffect, useCallback } from 'react';
import { apiRequest } from '../api/client.js';
import { Modal } from '../components/Modal.jsx';
import { formatCurrency, formatDateTime } from '../utils/format.js';

const EMPTY_FORM = {
  eventCode: '',
  name: '',
  venue: '',
  category: 'CONFERENCE',
  dateTime: '',
  ticketPrice: '',
  totalSeats: '',
};

function toLocalDateTimeInput(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  const offset = d.getTimezoneOffset();
  const local = new Date(d.getTime() - offset * 60000);
  return local.toISOString().slice(0, 16);
}

export function AdminDashboardPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [seatModalEvent, setSeatModalEvent] = useState(null);
  const [seatsToAdd, setSeatsToAdd] = useState(10);
  const [seatError, setSeatError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [banner, setBanner] = useState('');

  const fetchAdminEvents = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest('/events/admin/all');
      setEvents(res.data.events || []);
    } catch (err) {
      setError(err.message || 'Failed to load admin events');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAdminEvents();
  }, [fetchAdminEvents]);

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
  };

  const handleSubmitEvent = async (e) => {
    e.preventDefault();
    setError('');
    setBanner('');
    setSubmitting(true);

    const payload = {
      eventCode: form.eventCode.trim(),
      name: form.name.trim(),
      venue: form.venue.trim(),
      category: form.category,
      dateTime: new Date(form.dateTime).toISOString(),
      ticketPrice: Number(form.ticketPrice),
      totalSeats: Number(form.totalSeats),
    };

    try {
      if (editingId) {
        await apiRequest(`/events/${editingId}`, { method: 'PUT', body: payload });
        setBanner('Event updated successfully.');
      } else {
        await apiRequest('/events', { method: 'POST', body: payload });
        setBanner('Event created successfully.');
      }
      resetForm();
      await fetchAdminEvents();
    } catch (err) {
      setError(err.message || 'Operation failed');
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = (evt) => {
    setEditingId(evt.id);
    setForm({
      eventCode: evt.eventCode,
      name: evt.name,
      venue: evt.venue,
      category: evt.category,
      dateTime: toLocalDateTimeInput(evt.dateTime),
      ticketPrice: String(evt.ticketPrice),
      totalSeats: String(evt.totalSeats),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleArchive = async (id) => {
    setError('');
    setBanner('');
    try {
      await apiRequest(`/events/${id}`, { method: 'DELETE' });
      setBanner('Event archived successfully.');
      await fetchAdminEvents();
    } catch (err) {
      setError(err.message || 'Failed to archive event');
    }
  };

  const handleAddSeats = async (e) => {
    e.preventDefault();
    if (!seatModalEvent) return;
    setSeatError('');
    const num = Number(seatsToAdd);
    if (!Number.isInteger(num) || num <= 0) {
      setSeatError('Seats to add must be a positive whole number.');
      return;
    }
    try {
      await apiRequest(`/events/${seatModalEvent.id}/add-seats`, {
        method: 'POST',
        body: { seats: num },
      });
      setBanner(`Added ${num} seats to ${seatModalEvent.name}.`);
      setSeatModalEvent(null);
      await fetchAdminEvents();
    } catch (err) {
      setSeatError(err.message || 'Failed to add seats');
    }
  };

  const inputClass =
    'w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:bg-white focus:outline-none transition';

  const activeEvents = events.filter((e) => !e.isArchived);
  const totalAvailableSeats = activeEvents.reduce((sum, e) => sum + e.availableSeats, 0);

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b border-slate-200/80 pb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-950">Administrator Dashboard</h1>
          <p className="mt-1 text-sm text-slate-500">
            Create, update, archive events, and manage seat capacities.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
          <span className="rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-slate-700">
            {activeEvents.length} Active Events
          </span>
          <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-emerald-700">
            {totalAvailableSeats} Available Seats
          </span>
        </div>
      </div>

      {banner && (
        <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {banner}
        </div>
      )}

      {error && (
        <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
        <h2 className="text-lg font-semibold text-slate-900 mb-4">
          {editingId ? 'Edit Event' : 'Create New Event'}
        </h2>
        <form onSubmit={handleSubmitEvent} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="evt-code" className="block text-xs font-medium text-slate-600 mb-1">
              Event Code
            </label>
            <input
              id="evt-code"
              type="text"
              required
              value={form.eventCode}
              onChange={(e) => setForm({ ...form, eventCode: e.target.value })}
              placeholder="TECH2027"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="evt-name" className="block text-xs font-medium text-slate-600 mb-1">
              Event Name
            </label>
            <input
              id="evt-name"
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Tech Conference 2027"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="evt-venue" className="block text-xs font-medium text-slate-600 mb-1">
              Venue
            </label>
            <input
              id="evt-venue"
              type="text"
              required
              value={form.venue}
              onChange={(e) => setForm({ ...form, venue: e.target.value })}
              placeholder="Ahmedabad Convention Centre"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="evt-cat" className="block text-xs font-medium text-slate-600 mb-1">
              Category
            </label>
            <select
              id="evt-cat"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className={inputClass}
            >
              <option value="CONFERENCE">CONFERENCE</option>
              <option value="CONCERT">CONCERT</option>
              <option value="SPORTS">SPORTS</option>
              <option value="THEATRE">THEATRE</option>
            </select>
          </div>

          <div>
            <label htmlFor="evt-date" className="block text-xs font-medium text-slate-600 mb-1">
              Date & Time
            </label>
            <input
              id="evt-date"
              type="datetime-local"
              required
              value={form.dateTime}
              onChange={(e) => setForm({ ...form, dateTime: e.target.value })}
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="evt-price" className="block text-xs font-medium text-slate-600 mb-1">
              Ticket Price (₹)
            </label>
            <input
              id="evt-price"
              type="number"
              min={0}
              step="0.01"
              required
              value={form.ticketPrice}
              onChange={(e) => setForm({ ...form, ticketPrice: e.target.value })}
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="evt-seats" className="block text-xs font-medium text-slate-600 mb-1">
              Total Seats
            </label>
            <input
              id="evt-seats"
              type="number"
              min={1}
              step={1}
              required
              value={form.totalSeats}
              onChange={(e) => setForm({ ...form, totalSeats: e.target.value })}
              className={inputClass}
            />
          </div>

          <div className="flex items-end gap-2">
            <button
              type="submit"
              disabled={submitting}
              className="btn-shine flex-1 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 active:scale-[0.97] disabled:opacity-50 transition-all duration-150"
            >
              {submitting ? 'Saving...' : editingId ? 'Update Event' : 'Create Event'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-xs">
        <h2 className="text-lg font-semibold text-slate-900 mb-4">Manage Events</h2>
        {loading ? (
          <p className="text-sm text-slate-500">Loading events...</p>
        ) : events.length === 0 ? (
          <p className="text-sm text-slate-500">No events created yet.</p>
        ) : (
          <>
            {/* Mobile & Tablet Card Layout */}
            <div className="space-y-3 lg:hidden">
              {events.map((evt) => (
                <div
                  key={evt.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="font-mono text-xs text-slate-500">{evt.eventCode}</span>
                      <h3 className="font-semibold text-slate-900">{evt.name}</h3>
                      <p className="text-xs text-slate-500">{evt.venue}</p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                        evt.isArchived
                          ? 'border-amber-200 bg-amber-50 text-amber-700'
                          : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                      }`}
                    >
                      {evt.isArchived ? 'Archived' : 'Active'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs text-slate-600 border-t border-slate-200/70 pt-2.5">
                    <div>
                      <span className="block text-slate-400">Date</span>
                      <span className="font-medium text-slate-800">{formatDateTime(evt.dateTime)}</span>
                    </div>
                    <div>
                      <span className="block text-slate-400">Price</span>
                      <span className="font-semibold text-slate-900">{formatCurrency(evt.ticketPrice)}</span>
                    </div>
                    <div className="col-span-2">
                      <span className="text-slate-400">Seats: </span>
                      <span className="font-semibold text-emerald-600">{evt.availableSeats}</span> / {evt.totalSeats}
                    </div>
                  </div>

                  {!evt.isArchived && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => startEdit(evt)}
                        className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSeatModalEvent(evt);
                          setSeatsToAdd(10);
                          setSeatError('');
                        }}
                        className="flex-1 rounded-lg border border-slate-300 bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-200"
                      >
                        + Seats
                      </button>
                      <button
                        type="button"
                        onClick={() => handleArchive(evt.id)}
                        className="flex-1 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100"
                      >
                        Archive
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Desktop Table Layout */}
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="py-3 pr-4">Code</th>
                <th className="py-3 pr-4">Event</th>
                <th className="py-3 pr-4">Date</th>
                <th className="py-3 pr-4">Price</th>
                <th className="py-3 pr-4">Seats (Avail / Total)</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {events.map((evt) => (
                <tr key={evt.id} className="hover:bg-slate-50/80">
                  <td className="py-3.5 pr-4 font-mono text-xs text-slate-500">{evt.eventCode}</td>
                  <td className="py-3.5 pr-4">
                    <div className="font-medium text-slate-900">{evt.name}</div>
                    <div className="text-xs text-slate-500">{evt.venue}</div>
                  </td>
                  <td className="py-3.5 pr-4 text-xs text-slate-600">
                    {formatDateTime(evt.dateTime)}
                  </td>
                  <td className="py-3.5 pr-4 font-medium text-slate-900">
                    {formatCurrency(evt.ticketPrice)}
                  </td>
                  <td className="py-3.5 pr-4 text-slate-700">
                    <span className="font-semibold text-emerald-600">{evt.availableSeats}</span> /{' '}
                    {evt.totalSeats}
                  </td>
                  <td className="py-3.5 pr-4">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                        evt.isArchived
                          ? 'border-amber-200 bg-amber-50 text-amber-700'
                          : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                      }`}
                    >
                      {evt.isArchived ? 'Archived' : 'Active'}
                    </span>
                  </td>
                  <td className="py-3.5 text-right space-x-2 whitespace-nowrap">
                    {!evt.isArchived && (
                      <>
                        <button
                          type="button"
                          onClick={() => startEdit(evt)}
                          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setSeatModalEvent(evt);
                            setSeatsToAdd(10);
                            setSeatError('');
                          }}
                          className="rounded-lg border border-slate-300 bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-800 hover:bg-slate-200 active:scale-95 transition"
                        >
                          + Seats
                        </button>
                        <button
                          type="button"
                          onClick={() => handleArchive(evt.id)}
                          className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-100"
                        >
                          Archive
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
            </div>
          </>
        )}
      </section>

      <Modal
        isOpen={Boolean(seatModalEvent)}
        onClose={() => setSeatModalEvent(null)}
        title={`Add Seats — ${seatModalEvent?.name || ''}`}
      >
        <form onSubmit={handleAddSeats} noValidate className="space-y-4">
          <div>
            <label htmlFor="add-seats-input" className="block text-sm font-medium text-slate-700 mb-1.5">
              Seats to Add
            </label>
            <input
              id="add-seats-input"
              type="number"
              min={1}
              step={1}
              value={seatsToAdd}
              onChange={(e) => {
                setSeatsToAdd(e.target.value);
                if (seatError) setSeatError('');
              }}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-slate-900 focus:border-slate-900 focus:outline-none"
            />
          </div>
          {seatError && (
            <div role="alert" className="animate-banner-enter rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm font-medium text-rose-700">
              {seatError}
            </div>
          )}
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setSeatModalEvent(null)}
              className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
            >
              Add Seats
            </button>
          </div>
        </form>
      </Modal>
    </main>
  );
}
