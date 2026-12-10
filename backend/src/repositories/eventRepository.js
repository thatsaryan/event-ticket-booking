import { query, withTransaction } from '../db/pool.js';

export function mapEventRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    eventCode: row.event_code,
    name: row.name,
    venue: row.venue,
    category: row.category,
    dateTime: row.date_time,
    ticketPrice: Number(row.ticket_price),
    totalSeats: row.total_seats,
    availableSeats: row.available_seats,
    isArchived: row.is_archived,
    deletedAt: row.deleted_at,
    createdAt: row.created_at,
  };
}

export async function findEventById(id) {
  const { rows } = await query(
    `SELECT * FROM events WHERE id = $1 LIMIT 1`,
    [id]
  );
  return mapEventRow(rows[0]);
}

export async function findEventByCode(eventCode) {
  const { rows } = await query(
    `SELECT * FROM events WHERE event_code = $1 LIMIT 1`,
    [eventCode]
  );
  return mapEventRow(rows[0]);
}

export async function createEventRecord({
  eventCode,
  name,
  venue,
  category,
  dateTime,
  ticketPrice,
  totalSeats,
}) {
  const { rows } = await query(
    `INSERT INTO events (event_code, name, venue, category, date_time, ticket_price, total_seats, available_seats)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $7)
     RETURNING *`,
    [eventCode, name, venue, category, dateTime, ticketPrice, totalSeats]
  );
  return mapEventRow(rows[0]);
}

export async function findUpcomingEvents({
  name,
  venue,
  category,
  startDate,
  endDate,
  minPrice,
  maxPrice,
  page = 1,
  limit = 20,
} = {}) {
  const conditions = ['is_archived = FALSE', 'date_time > NOW()'];
  const params = [];

  if (name) {
    params.push(`%${name.trim()}%`);
    conditions.push(`name ILIKE $${params.length}`);
  }

  if (venue) {
    params.push(`%${venue.trim()}%`);
    conditions.push(`venue ILIKE $${params.length}`);
  }

  if (category) {
    params.push(category.trim().toUpperCase());
    conditions.push(`category = $${params.length}`);
  }

  if (startDate) {
    params.push(new Date(startDate).toISOString());
    conditions.push(`date_time >= $${params.length}`);
  }

  if (endDate) {
    params.push(new Date(endDate).toISOString());
    conditions.push(`date_time <= $${params.length}`);
  }

  if (minPrice !== undefined && minPrice !== '') {
    params.push(Number(minPrice));
    conditions.push(`ticket_price >= $${params.length}`);
  }

  if (maxPrice !== undefined && maxPrice !== '') {
    params.push(Number(maxPrice));
    conditions.push(`ticket_price <= $${params.length}`);
  }

  const whereClause = conditions.join(' AND ');
  const offset = (page - 1) * limit;

  const countResult = await query(
    `SELECT COUNT(*)::int AS total FROM events WHERE ${whereClause}`,
    params
  );
  const total = countResult.rows[0].total;

  const listParams = [...params, limit, offset];
  const { rows } = await query(
    `SELECT * FROM events
     WHERE ${whereClause}
     ORDER BY date_time ASC
     LIMIT $${listParams.length - 1} OFFSET $${listParams.length}`,
    listParams
  );

  return {
    events: rows.map(mapEventRow),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

export async function findAllEventsForAdmin({ includeArchived = false } = {}) {
  const whereClause = includeArchived ? '' : 'WHERE is_archived = FALSE';
  const { rows } = await query(
    `SELECT * FROM events ${whereClause} ORDER BY date_time ASC`
  );
  return rows.map(mapEventRow);
}

export async function updateEventWithLock(id, updateFn) {
  return withTransaction(async (client) => {
    const { rows } = await client.query(
      `SELECT * FROM events WHERE id = $1 FOR UPDATE`,
      [id]
    );
    const current = rows[0];
    if (!current) return null;

    const updates = await updateFn(mapEventRow(current), client);
    const { rows: updatedRows } = await client.query(
      `UPDATE events
       SET event_code = $1,
           name = $2,
           venue = $3,
           category = $4,
           date_time = $5,
           ticket_price = $6,
           total_seats = $7,
           available_seats = $8
       WHERE id = $9
       RETURNING *`,
      [
        updates.eventCode,
        updates.name,
        updates.venue,
        updates.category,
        updates.dateTime,
        updates.ticketPrice,
        updates.totalSeats,
        updates.availableSeats,
        id,
      ]
    );
    return mapEventRow(updatedRows[0]);
  });
}

export async function addSeatsWithLock(id, seatsToAdd) {
  return withTransaction(async (client) => {
    const { rows } = await client.query(
      `SELECT * FROM events WHERE id = $1 FOR UPDATE`,
      [id]
    );
    const current = rows[0];
    if (!current || current.is_archived) return current ? { archived: true } : null;

    const { rows: updatedRows } = await client.query(
      `UPDATE events
       SET total_seats = total_seats + $1,
           available_seats = available_seats + $1
       WHERE id = $2
       RETURNING *`,
      [seatsToAdd, id]
    );
    return mapEventRow(updatedRows[0]);
  });
}

export async function archiveEventById(id) {
  const { rows } = await query(
    `UPDATE events
     SET is_archived = TRUE,
         deleted_at = NOW()
     WHERE id = $1 AND is_archived = FALSE
     RETURNING *`,
    [id]
  );
  return mapEventRow(rows[0]);
}
