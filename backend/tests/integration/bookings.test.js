import { describe, it, expect, beforeEach, afterAll, vi } from 'vitest';
import request from 'supertest';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import app from '../../src/app.js';
import { env } from '../../src/config/env.js';
import { pool } from '../../src/db/pool.js';
import * as bookingRepository from '../../src/repositories/bookingRepository.js';
import { resetDatabase, closeDatabase } from '../helpers/dbHelper.js';

async function createUser(role, email, name = 'Test User') {
  const hash = await bcrypt.hash('Secure@Password123', 6);
  const { rows } = await pool.query(
    `INSERT INTO users (name, email, password_hash, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, email, role`,
    [name, email, hash, role]
  );
  const user = rows[0];
  const token = jwt.sign({ userId: user.id, role: user.role }, env.jwt.secret, { expiresIn: '1h' });
  return { user, token };
}

async function createEventRecord({
  eventCode = 'EVT100',
  name = 'Live Concert',
  venue = 'Main Arena',
  category = 'CONCERT',
  dateTime = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
  ticketPrice = 1000,
  totalSeats = 100,
  availableSeats = 100,
  isArchived = false,
} = {}) {
  const { rows } = await pool.query(
    `INSERT INTO events (event_code, name, venue, category, date_time, ticket_price, total_seats, available_seats, is_archived)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     RETURNING *`,
    [eventCode, name, venue, category, dateTime, ticketPrice, totalSeats, availableSeats, isArchived]
  );
  return rows[0];
}

describe('Bookings & Cancellation API Integration', () => {
  let adminToken;
  let user1Token;
  let user2Token;

  beforeEach(async () => {
    await resetDatabase();
    adminToken = (await createUser('ADMIN', 'admin@example.com', 'Admin')).token;
    user1Token = (await createUser('USER', 'u1@example.com', 'User One')).token;
    user2Token = (await createUser('USER', 'u2@example.com', 'User Two')).token;
  });

  afterAll(async () => {
    await closeDatabase();
  });

  describe('POST /api/events/:id/book', () => {
    it('books tickets atomically, deducts availableSeats, and stores unitPrice and totalPrice', async () => {
      const event = await createEventRecord({ ticketPrice: 1000, totalSeats: 100, availableSeats: 100 });

      const res = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({ tickets: 2 });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.booking).toMatchObject({
        eventId: event.id,
        tickets: 2,
        unitPrice: 1000,
        totalPrice: 2000,
        status: 'CONFIRMED',
      });

      const dbEvent = await pool.query('SELECT available_seats FROM events WHERE id = $1', [event.id]);
      expect(dbEvent.rows[0].available_seats).toBe(98);
    });

    it('rejects zero, negative, and decimal ticket quantities without modifying seats', async () => {
      const event = await createEventRecord({ totalSeats: 10, availableSeats: 10 });

      for (const bad of [0, -1, 1.5]) {
        const res = await request(app)
          .post(`/api/events/${event.id}/book`)
          .set('Authorization', `Bearer ${user1Token}`)
          .send({ tickets: bad });
        expect(res.status).toBe(400);
      }

      const dbEvent = await pool.query('SELECT available_seats FROM events WHERE id = $1', [event.id]);
      expect(dbEvent.rows[0].available_seats).toBe(10);
    });

    it('rejects booking when insufficient seats, sold out, past event, or archived event', async () => {
      const lowSeats = await createEventRecord({ eventCode: 'LOW', totalSeats: 10, availableSeats: 1 });
      const soldOut = await createEventRecord({ eventCode: 'SOLD', totalSeats: 10, availableSeats: 0 });
      const past = await createEventRecord({
        eventCode: 'PAST',
        dateTime: new Date(Date.now() - 3600 * 1000).toISOString(),
      });
      const archived = await createEventRecord({ eventCode: 'ARCH', isArchived: true });

      const r1 = await request(app)
        .post(`/api/events/${lowSeats.id}/book`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({ tickets: 2 });
      expect(r1.status).toBe(409);

      const r2 = await request(app)
        .post(`/api/events/${soldOut.id}/book`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({ tickets: 1 });
      expect(r2.status).toBe(409);

      const r3 = await request(app)
        .post(`/api/events/${past.id}/book`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({ tickets: 1 });
      expect(r3.status).toBe(409);

      const r4 = await request(app)
        .post(`/api/events/${archived.id}/book`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({ tickets: 1 });
      expect(r4.status).toBe(409);
    });

    it('prevents overselling under simultaneous booking requests (SELECT FOR UPDATE)', async () => {
      const event = await createEventRecord({ eventCode: 'RACE01', totalSeats: 10, availableSeats: 2 });

      const [res1, res2] = await Promise.all([
        request(app)
          .post(`/api/events/${event.id}/book`)
          .set('Authorization', `Bearer ${user1Token}`)
          .send({ tickets: 2 }),
        request(app)
          .post(`/api/events/${event.id}/book`)
          .set('Authorization', `Bearer ${user2Token}`)
          .send({ tickets: 2 }),
      ]);

      const statuses = [res1.status, res2.status].sort();
      expect(statuses).toEqual([201, 409]);

      const dbEvent = await pool.query('SELECT available_seats FROM events WHERE id = $1', [event.id]);
      expect(dbEvent.rows[0].available_seats).toBe(0);
    });

    it('preserves historical unitPrice and totalPrice if event price changes later', async () => {
      const event = await createEventRecord({ ticketPrice: 1000, totalSeats: 50, availableSeats: 50 });

      const booked = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({ tickets: 2 });
      expect(booked.status).toBe(201);

      // Admin raises price to 1500
      await request(app)
        .put(`/api/events/${event.id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ ticketPrice: 1500 });

      const myBookings = await request(app)
        .get('/api/bookings/me')
        .set('Authorization', `Bearer ${user1Token}`);

      expect(myBookings.status).toBe(200);
      expect(myBookings.body.data.bookings[0].unitPrice).toBe(1000);
      expect(myBookings.body.data.bookings[0].totalPrice).toBe(2000);
    });

    it('rolls back seat deduction if booking insert fails midway through transaction', async () => {
      const event = await createEventRecord({ eventCode: 'ROLLBACK', totalSeats: 20, availableSeats: 20 });

      const spy = vi
        .spyOn(bookingRepository, 'insertBookingRecord')
        .mockRejectedValueOnce(new Error('Simulated DB failure'));

      const res = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({ tickets: 3 });

      spy.mockRestore();

      expect(res.status).toBe(500);

      const dbEvent = await pool.query('SELECT available_seats FROM events WHERE id = $1', [event.id]);
      expect(dbEvent.rows[0].available_seats).toBe(20);
    });
  });

  describe('GET /api/bookings/me & POST /api/bookings/:id/cancel', () => {
    it('returns only the logged-in user bookings and restores seats on cancellation', async () => {
      const event = await createEventRecord({ totalSeats: 100, availableSeats: 100 });

      const book1 = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({ tickets: 3 });
      const bookingId = book1.body.data.booking.id;

      await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${user2Token}`)
        .send({ tickets: 2 });

      // User 1 sees only their own booking
      const list1 = await request(app)
        .get('/api/bookings/me')
        .set('Authorization', `Bearer ${user1Token}`);
      expect(list1.status).toBe(200);
      expect(list1.body.data.bookings).toHaveLength(1);

      // User 2 cannot cancel User 1's booking -> 403
      const forbidden = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${user2Token}`);
      expect(forbidden.status).toBe(403);

      // User 1 cancels -> 200, restores 3 seats (95 -> 98)
      const cancelled = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${user1Token}`);
      expect(cancelled.status).toBe(200);
      expect(cancelled.body.data.booking.status).toBe('CANCELLED');

      const dbEvent = await pool.query('SELECT available_seats FROM events WHERE id = $1', [event.id]);
      expect(dbEvent.rows[0].available_seats).toBe(98);

      // Double cancellation -> 409
      const doubleCancel = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${user1Token}`);
      expect(doubleCancel.status).toBe(409);
    });

    it('returns 404 for unknown booking and 409 when cancelling after event start', async () => {
      const res404 = await request(app)
        .post('/api/bookings/00000000-0000-0000-0000-000000000099/cancel')
        .set('Authorization', `Bearer ${user1Token}`);
      expect(res404.status).toBe(404);

      const event = await createEventRecord({ totalSeats: 50, availableSeats: 50 });
      const book = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({ tickets: 2 });

      // Move event start time into the past
      await pool.query(
        `UPDATE events SET date_time = NOW() - INTERVAL '1 hour' WHERE id = $1`,
        [event.id]
      );

      const res409 = await request(app)
        .post(`/api/bookings/${book.body.data.booking.id}/cancel`)
        .set('Authorization', `Bearer ${user1Token}`);
      expect(res409.status).toBe(409);
    });
  });
});
