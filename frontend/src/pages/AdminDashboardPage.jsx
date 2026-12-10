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
    setError('');
    try {
      await apiRequest(`/events/${seatModalEvent.id}/add-seats`, {
        method: 'POST',
        body: { seats: Number(seatsToAdd) },
      });
      setBanner(`Added ${seatsToAdd} seats to ${seatModalEvent.name}.`);
      setSeatModalEvent(null);
      await fetchAdminEvents();
    } catch (err) {
      setError(err.message || 'Failed to add seats');
    }
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white">Administrator Dashboard</h1>
        <p className="mt-1 text-sm text-slate-400">
          Create, update, archive events, and manage seat capacities.
        </p>
      </div>

      {banner && (
        <div role="status" className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
          {banner}
        </div>
      )}

      {error && (
        <div role="alert" className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
          {error}
        </div>
      )}

      <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 shadow-lg">
        <h2 className="text-lg font-semibold text-white mb-4">
          {editingId ? 'Edit Event' : 'Create New Event'}
        </h2>
        <form onSubmit={handleSubmitEvent} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="evt-code" className="block text-xs font-medium text-slate-400 mb-1">
              Event Code
            </label>
            <input
              id="evt-code"
              type="text"
              required
              value={form.eventCode}
              onChange={(e) => setForm({ ...form, eventCode: e.target.value })}
              placeholder="TECH2027"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="evt-name" className="block text-xs font-medium text-slate-400 mb-1">
              Event Name
            </label>
            <input
              id="evt-name"
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Tech Conference 2027"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="evt-venue" className="block text-xs font-medium text-slate-400 mb-1">
              Venue
            </label>
            <input
              id="evt-venue"
              type="text"
              required
              value={form.venue}
              onChange={(e) => setForm({ ...form, venue: e.target.value })}
              placeholder="Ahmedabad Convention Centre"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="evt-cat" className="block text-xs font-medium text-slate-400 mb-1">
              Category
            </label>
            <select
              id="evt-cat"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
            >
              <option value="CONFERENCE">CONFERENCE</option>
              <option value="CONCERT">CONCERT</option>
              <option value="SPORTS">SPORTS</option>
              <option value="THEATRE">THEATRE</option>
            </select>
          </div>

          <div>
            <label htmlFor="evt-date" className="block text-xs font-medium text-slate-400 mb-1">
              Date & Time
            </label>
            <input
              id="evt-date"
              type="datetime-local"
              required
              value={form.dateTime}
              onChange={(e) => setForm({ ...form, dateTime: e.target.value })}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="evt-price" className="block text-xs font-medium text-slate-400 mb-1">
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
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="evt-seats" className="block text-xs font-medium text-slate-400 mb-1">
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
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="flex items-end gap-2">
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50 transition"
            >
              {submitting ? 'Saving...' : editingId ? 'Update Event' : 'Create Event'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-xl border border-slate-700 px-3 py-2 text-sm text-slate-300 hover:bg-slate-800"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 shadow-lg overflow-x-auto">
        <h2 className="text-lg font-semibold text-white mb-4">Manage Events</h2>
        {loading ? (
          <p className="text-sm text-slate-400">Loading events...</p>
        ) : events.length === 0 ? (
          <p className="text-sm text-slate-400">No events created yet.</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-800 text-xs uppercase text-slate-400">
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
            <tbody className="divide-y divide-slate-800/70">
              {events.map((evt) => (
                <tr key={evt.id} className="hover:bg-slate-800/30">
                  <td className="py-3 pr-4 font-mono text-xs text-slate-300">{evt.eventCode}</td>
                  <td className="py-3 pr-4">
                    <div className="font-medium text-white">{evt.name}</div>
                    <div className="text-xs text-slate-400">{evt.venue}</div>
                  </td>
                  <td className="py-3 pr-4 text-xs text-slate-300">
                    {formatDateTime(evt.dateTime)}
                  </td>
                  <td className="py-3 pr-4 font-medium text-white">
                    {formatCurrency(evt.ticketPrice)}
                  </td>
                  <td className="py-3 pr-4 text-slate-200">
                    <span className="font-semibold text-emerald-400">{evt.availableSeats}</span> /{' '}
                    {evt.totalSeats}
                  </td>
                  <td className="py-3 pr-4">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        evt.isArchived
                          ? 'bg-amber-500/15 text-amber-300'
                          : 'bg-emerald-500/15 text-emerald-300'
                      }`}
                    >
                      {evt.isArchived ? 'Archived' : 'Active'}
                    </span>
                  </td>
                  <td className="py-3 text-right space-x-2 whitespace-nowrap">
                    {!evt.isArchived && (
                      <>
                        <button
                          type="button"
                          onClick={() => startEdit(evt)}
                          className="rounded-lg border border-slate-700 px-2.5 py-1 text-xs font-medium text-slate-300 hover:bg-slate-800"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setSeatModalEvent(evt);
                            setSeatsToAdd(10);
                          }}
                          className="rounded-lg border border-indigo-500/40 bg-indigo-500/10 px-2.5 py-1 text-xs font-medium text-indigo-300 hover:bg-indigo-500/20"
                        >
                          + Seats
                        </button>
                        <button
                          type="button"
                          onClick={() => handleArchive(evt.id)}
                          className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-2.5 py-1 text-xs font-medium text-rose-300 hover:bg-rose-500/20"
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
        )}
      </section>

      <Modal
        isOpen={Boolean(seatModalEvent)}
        onClose={() => setSeatModalEvent(null)}
        title={`Add Seats — ${seatModalEvent?.name || ''}`}
      >
        <form onSubmit={handleAddSeats} className="space-y-4">
          <div>
            <label htmlFor="add-seats-input" className="block text-sm font-medium text-slate-300 mb-1.5">
              Seats to Add
            </label>
            <input
              id="add-seats-input"
              type="number"
              min={1}
              step={1}
              required
              value={seatsToAdd}
              onChange={(e) => setSeatsToAdd(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-white focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setSeatModalEvent(null)}
              className="flex-1 rounded-xl border border-slate-700 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
            >
              Add Seats
            </button>
          </div>
        </form>
      </Modal>
    </main>
  );
}
