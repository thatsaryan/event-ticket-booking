import { describe, it, expect, beforeEach, afterAll } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import app from '../../src/app.js';
import { env } from '../../src/config/env.js';
import { resetDatabase, closeDatabase } from '../helpers/dbHelper.js';

describe('Auth API Integration (/api/auth)', () => {
  beforeEach(async () => {
    await resetDatabase();
  });

  afterAll(async () => {
    await closeDatabase();
  });

  describe('POST /api/auth/register', () => {
    it('registers a new USER and never returns password hash', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Aryan',
          email: 'aryan@example.com',
          password: 'Secure@Password123',
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.user).toMatchObject({
        name: 'Aryan',
        email: 'aryan@example.com',
        role: 'USER',
      });
      expect(res.body.data.user.id).toBeDefined();
      expect(res.body.data.user.password_hash).toBeUndefined();
      expect(res.body.data.user.password).toBeUndefined();
    });

    it('forces USER role even if client sends role: ADMIN', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Sneaky User',
          email: 'sneaky@example.com',
          password: 'Secure@Password123',
          role: 'ADMIN',
        });

      expect(res.status).toBe(201);
      expect(res.body.data.user.role).toBe('USER');
    });

    it('rejects duplicate email with 409', async () => {
      await request(app).post('/api/auth/register').send({
        name: 'Aryan',
        email: 'aryan@example.com',
        password: 'Secure@Password123',
      });

      const res = await request(app).post('/api/auth/register').send({
        name: 'Aryan Two',
        email: 'aryan@example.com',
        password: 'Secure@Password123',
      });

      expect(res.status).toBe(409);
      expect(res.body.success).toBe(false);
    });

    it('rejects weak password or invalid email with 400', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Aryan',
        email: 'bad-email',
        password: 'weak',
      });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      await request(app).post('/api/auth/register').send({
        name: 'Aryan',
        email: 'aryan@example.com',
        password: 'Secure@Password123',
      });
    });

    it('logs in with valid credentials and returns signed JWT without password hash', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'aryan@example.com',
        password: 'Secure@Password123',
      });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.token).toBeDefined();
      expect(res.body.data.user).toMatchObject({
        name: 'Aryan',
        email: 'aryan@example.com',
        role: 'USER',
      });
      expect(res.body.data.user.password_hash).toBeUndefined();

      const decoded = jwt.verify(res.body.data.token, env.jwt.secret);
      expect(decoded.userId).toBe(res.body.data.user.id);
      expect(decoded.role).toBe('USER');
      expect(decoded.password).toBeUndefined();
      expect(decoded.password_hash).toBeUndefined();
    });

    it('rejects invalid password with 401', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'aryan@example.com',
        password: 'Wrong@Password123',
      });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('rejects unknown email with 401', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'nobody@example.com',
        password: 'Secure@Password123',
      });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });
  });

  describe('JWT & Role Middleware Protection', () => {
    it('returns 401 when Authorization header is missing', async () => {
      const res = await request(app).get('/api/auth/me');
      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('returns 401 for invalid JWT', async () => {
      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', 'Bearer invalid.token.here');
      expect(res.status).toBe(401);
    });

    it('returns 401 for expired JWT', async () => {
      const expiredToken = jwt.sign(
        { userId: '00000000-0000-0000-0000-000000000001', role: 'USER' },
        env.jwt.secret,
        { expiresIn: '-1s' }
      );
      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${expiredToken}`);
      expect(res.status).toBe(401);
    });

    it('returns 403 when USER accesses admin-only endpoint', async () => {
      const reg = await request(app).post('/api/auth/register').send({
        name: 'Aryan',
        email: 'aryan@example.com',
        password: 'Secure@Password123',
      });
      const login = await request(app).post('/api/auth/login').send({
        email: 'aryan@example.com',
        password: 'Secure@Password123',
      });

      const res = await request(app)
        .get('/api/auth/admin-check')
        .set('Authorization', `Bearer ${login.body.data.token}`);
      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
    });
  });
});
