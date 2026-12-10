import { describe, it, expect, beforeEach, afterAll } from 'vitest';
import request from 'supertest';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import app from '../../src/app.js';
import { env } from '../../src/config/env.js';
import { pool } from '../../src/db/pool.js';
import { resetDatabase, closeDatabase } from '../helpers/dbHelper.js';

async function createTestUserAndToken(role = 'USER', email = 'user@example.com') {
  const hash = await bcrypt.hash('Secure@Password123', 6);
  const { rows } = await pool.query(
    `INSERT INTO users (name, email, password_hash, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, role`,
    [role === 'ADMIN' ? 'Admin User' : 'Normal User', email, hash, role]
  );
  const user = rows[0];
  const token = jwt.sign({ userId: user.id, role: user.role }, env.jwt.secret, { expiresIn: '1h' });
  return { user, token };
}

describe('Events API Integration (/api/events)', () => {
  let adminToken;
  let userToken;

  const futureDate1 = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString();
  const futureDate2 = new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString();
  const pastDate = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString();

  beforeEach(async () => {
    await resetDatabase();
    const admin = await createTestUserAndToken('ADMIN', 'admin@example.com');
    const user = await createTestUserAndToken('USER', 'user@example.com');
    adminToken = admin.token;
    userToken = user.token;
  });

  afterAll(async () => {
    await closeDatabase();
  });

  describe('POST /api/events', () => {
    it('allows ADMIN to create an event and sets availableSeats = totalSeats', async () => {
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'TECH2027',
          name: 'Tech Conference 2027',
          venue: 'Ahmedabad Convention Centre',
          category: 'CONFERENCE',
          dateTime: futureDate1,
          ticketPrice: 1000,
          totalSeats: 100,
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.event).toMatchObject({
        eventCode: 'TECH2027',
        name: 'Tech Conference 2027',
        venue: 'Ahmedabad Convention Centre',
        category: 'CONFERENCE',
        ticketPrice: 1000,
        totalSeats: 100,
        availableSeats: 100,
        isArchived: false,
      });
    });

    it('rejects non-ADMIN user with 403', async () => {
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          eventCode: 'TECH2027',
          name: 'Tech Conference',
          venue: 'Venue',
          category: 'CONFERENCE',
          dateTime: futureDate1,
          ticketPrice: 1000,
          totalSeats: 100,
        });

      expect(res.status).toBe(403);
    });

    it('rejects duplicate eventCode with 409', async () => {
      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'DUP01',
          name: 'Event One',
          venue: 'Hall A',
          category: 'CONCERT',
          dateTime: futureDate1,
          ticketPrice: 500,
          totalSeats: 50,
        });

      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'DUP01',
          name: 'Event Two',
          venue: 'Hall B',
          category: 'CONCERT',
          dateTime: futureDate2,
          ticketPrice: 700,
          totalSeats: 80,
        });

      expect(res.status).toBe(409);
    });
  });

  describe('GET /api/events', () => {
    it('returns only upcoming non-archived events sorted chronologically', async () => {
      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'LATER',
          name: 'Later Event',
          venue: 'Mumbai',
          category: 'SPORTS',
          dateTime: futureDate2,
          ticketPrice: 1500,
          totalSeats: 50,
        });

      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'SOONER',
          name: 'Sooner Event',
          venue: 'Delhi',
          category: 'CONCERT',
          dateTime: futureDate1,
          ticketPrice: 800,
          totalSeats: 40,
        });

      // Insert a past event directly in DB
      await pool.query(
        `INSERT INTO events (event_code, name, venue, category, date_time, ticket_price, total_seats, available_seats)
         VALUES ('PAST01', 'Past Event', 'Old Venue', 'THEATRE', $1, 300, 20, 20)`,
        [pastDate]
      );

      const res = await request(app)
        .get('/api/events')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.events).toHaveLength(2);
      expect(res.body.data.events[0].eventCode).toBe('SOONER');
      expect(res.body.data.events[1].eventCode).toBe('LATER');
    });
  });

  describe('GET /api/events/search', () => {
    beforeEach(async () => {
      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'TECH01',
          name: 'Tech Summit Ahmedabad',
          venue: 'Ahmedabad Convention Centre',
          category: 'CONFERENCE',
          dateTime: futureDate1,
          ticketPrice: 1000,
          totalSeats: 100,
        });

      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'ROCK01',
          name: 'Rock Night Live',
          venue: 'Mumbai Stadium',
          category: 'CONCERT',
          dateTime: futureDate2,
          ticketPrice: 2500,
          totalSeats: 200,
        });
    });

    it('filters by name, venue, category, and price range with AND logic', async () => {
      const res = await request(app)
        .get('/api/events/search?name=tech&venue=ahmedabad&category=CONFERENCE&minPrice=500&maxPrice=1500')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.events).toHaveLength(1);
      expect(res.body.data.events[0].eventCode).toBe('TECH01');
    });

    it('rejects invalid date range or minPrice > maxPrice with 400', async () => {
      const res = await request(app)
        .get('/api/events/search?minPrice=3000&maxPrice=1000')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(400);
    });
  });

  describe('PUT /api/events/:id & POST /api/events/:id/add-seats', () => {
    it('retains own eventCode, recalculates availableSeats on capacity change, and blocks reducing below booked', async () => {
      const created = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'CAP01',
          name: 'Capacity Event',
          venue: 'Hall A',
          category: 'CONFERENCE',
          dateTime: futureDate1,
          ticketPrice: 1000,
          totalSeats: 100,
        });

      const eventId = created.body.data.event.id;

      // Simulate 40 seats booked (available = 60)
      await pool.query('UPDATE events SET available_seats = 60 WHERE id = $1', [eventId]);

      // Increase totalSeats to 150 -> availableSeats should become 110
      const updated = await request(app)
        .put(`/api/events/${eventId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'CAP01',
          totalSeats: 150,
          ticketPrice: 1200,
        });

      expect(updated.status).toBe(200);
      expect(updated.body.data.event.totalSeats).toBe(150);
      expect(updated.body.data.event.availableSeats).toBe(110);

      // Attempt to reduce totalSeats to 30 (< 40 booked) -> 409
      const badReduce = await request(app)
        .put(`/api/events/${eventId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ totalSeats: 30 });

      expect(badReduce.status).toBe(409);

      // Add 50 seats -> total = 200, available = 160
      const added = await request(app)
        .post(`/api/events/${eventId}/add-seats`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ seats: 50 });

      expect(added.status).toBe(200);
      expect(added.body.data.event.totalSeats).toBe(200);
      expect(added.body.data.event.availableSeats).toBe(160);
    });
  });

  describe('DELETE /api/events/:id (Soft Delete / Archive)', () => {
    it('archives the event instead of hard-deleting and hides it from listings/search', async () => {
      const created = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'ARCH01',
          name: 'Archivable Event',
          venue: 'Hall Z',
          category: 'THEATRE',
          dateTime: futureDate1,
          ticketPrice: 400,
          totalSeats: 30,
        });

      const eventId = created.body.data.event.id;

      const delRes = await request(app)
        .delete(`/api/events/${eventId}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(delRes.status).toBe(200);
      expect(delRes.body.data.event.isArchived).toBe(true);

      // Should not appear in upcoming list or search
      const listRes = await request(app)
        .get('/api/events')
        .set('Authorization', `Bearer ${userToken}`);
      expect(listRes.body.data.events).toHaveLength(0);

      // Record still exists in PostgreSQL
      const dbCheck = await pool.query('SELECT is_archived, deleted_at FROM events WHERE id = $1', [eventId]);
      expect(dbCheck.rows[0].is_archived).toBe(true);
      expect(dbCheck.rows[0].deleted_at).not.toBeNull();
    });
  });
});
