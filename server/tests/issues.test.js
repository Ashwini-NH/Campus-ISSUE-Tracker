import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { app } from '../src/app.js';

// Tests run against a throwaway in-memory MongoDB, so they never touch real data.
let mongod;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

// Clear every collection before each test so tests are independent.
beforeEach(async () => {
  for (const collection of await mongoose.connection.db.collections()) {
    await collection.deleteMany({});
  }
});

const registerUser = async (email) => {
  const res = await request(app)
    .post('/api/auth/register')
    .send({ name: 'Test User', email, password: 'password123' });
  return res.body;
};

const createIssue = (token, overrides = {}) =>
  request(app)
    .post('/api/issues')
    .set('Authorization', `Bearer ${token}`)
    .send({ title: 'Broken fan in lab', category: 'electrical', priority: 'high', ...overrides });

describe('authentication', () => {
  it('rejects protected routes without a token', async () => {
    const res = await request(app).get('/api/issues');
    expect(res.status).toBe(401);
  });

  it('rejects duplicate registration with 409', async () => {
    await registerUser('dup@test.com');
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Again', email: 'dup@test.com', password: 'password123' });
    expect(res.status).toBe(409);
  });
});

describe('issues', () => {
  it('creates an issue with defaults and lists it with the reporter name', async () => {
    const { token } = await registerUser('a@test.com');
    const created = await createIssue(token, { title: 'Printer jam', priority: undefined });
    expect(created.status).toBe(201);
    expect(created.body.status).toBe('open');
    expect(created.body.priority).toBe('medium'); // undefined is dropped from JSON, so the schema default applies

    const list = await request(app).get('/api/issues').set('Authorization', `Bearer ${token}`);
    expect(list.body.total).toBe(1);
    expect(list.body.items[0].reporter.name).toBe('Test User');
  });

  it('filters by search text and priority', async () => {
    const { token } = await registerUser('b@test.com');
    await createIssue(token, { title: 'Wifi outage', priority: 'critical' });
    await createIssue(token, { title: 'Broken door', priority: 'low' });

    const res = await request(app)
      .get('/api/issues?q=wifi&priority=critical')
      .set('Authorization', `Bearer ${token}`);
    expect(res.body.total).toBe(1);
    expect(res.body.items[0].title).toBe('Wifi outage');
  });

  it('enforces the status workflow', async () => {
    const { token } = await registerUser('c@test.com');
    const { body: issue } = await createIssue(token);
    const patch = (status) =>
      request(app)
        .patch(`/api/issues/${issue.id}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ status });

    expect((await patch('resolved')).status).toBe(422); // open -> resolved is not allowed
    expect((await patch('in_progress')).status).toBe(200);
  });

  it('returns summary counts', async () => {
    const { token } = await registerUser('d@test.com');
    await createIssue(token, { priority: 'critical' });
    await createIssue(token, { priority: 'low' });

    const res = await request(app).get('/api/issues/stats').set('Authorization', `Bearer ${token}`);
    expect(res.body.total).toBe(2);
    expect(res.body.byStatus.open).toBe(2);
    expect(res.body.byPriority.critical).toBe(1);
    expect(res.body.unresolved).toBe(2);
  });

  it('blocks other users from deleting an issue they did not report', async () => {
    const owner = await registerUser('owner@test.com');
    const other = await registerUser('other@test.com');
    const { body: issue } = await createIssue(owner.token);

    const forbidden = await request(app)
      .delete(`/api/issues/${issue.id}`)
      .set('Authorization', `Bearer ${other.token}`);
    expect(forbidden.status).toBe(403);

    const allowed = await request(app)
      .delete(`/api/issues/${issue.id}`)
      .set('Authorization', `Bearer ${owner.token}`);
    expect(allowed.status).toBe(204);
  });
});
