import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import app from '../app.js';
import { config } from '../config/env.js';

describe('Medi Maps Backend API Integration Tests', () => {
  beforeAll(async () => {
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(config.mongoUri);
    }
  });

  afterAll(async () => {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  });

  it('GET /health should return 200 and status ok', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.timestamp).toBeDefined();
  });

  it('GET /api/v1/locations should return paginated campus locations', async () => {
    const res = await request(app).get('/api/v1/locations?limit=10');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.locations).toBeInstanceOf(Array);
    expect(res.body.data.locations.length).toBeGreaterThan(0);
    expect(res.body.data.pagination).toBeDefined();
  });

  it('GET /api/v1/locations?category=food should filter food/canteen spots', async () => {
    const res = await request(app).get('/api/v1/locations?category=food');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.locations.length).toBeGreaterThan(0);
    res.body.data.locations.forEach((loc) => {
      expect(['Food', 'Canteen']).toContain(loc.category.name);
    });
  });

  it('POST /api/v1/navigation/route should calculate Dijkstra path between Main Gate and Block V', async () => {
    const payload = {
      origin: { x: 345, y: 274 },
      destination: { x: 875, y: 652 },
    };
    const res = await request(app)
      .post('/api/v1/navigation/route')
      .send(payload);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.route).toBeInstanceOf(Array);
    expect(res.body.data.route.length).toBeGreaterThan(3);
    expect(res.body.data.distanceMeters).toBeGreaterThan(400);
    expect(res.body.data.distanceLabel).toContain('m');
    expect(res.body.data.etaLabel).toContain('min walk');
  });

  it('POST /api/v1/auth/login should reject incorrect password with 401', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'admin@medimaps.edu', password: 'WrongPassword123' });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toContain('Invalid');
  });

  it('POST /api/v1/auth/login should authenticate admin user successfully', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'admin@medimaps.edu', password: 'Admin@123456' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.accessToken).toBeDefined();
    expect(res.body.data.user).toBeDefined();
    expect(res.body.data.user.role).toBe('admin');
  });
});
