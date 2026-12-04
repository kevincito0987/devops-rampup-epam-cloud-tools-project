const request = require('supertest');
const assert = require('assert');
const app = require('../../index');
const { closePool, useMockDb } = require('../../config/db');

const TOKEN = process.env.TEST_JWT_TOKEN || '';

function authHeader(token = TOKEN) {
  return token ? { Authorization: `Bearer ${token}` } : {};
}

describe('Integration Tests - Movie Analyst API Modules', function () {
  this.timeout(10000);

  after(async function () {
    await closePool();
  });

  it('GET /health should return status ok', async function () {
    const res = await request(app).get('/health');
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.status, 'ok');
  });

  const protectedGetRoutes = [
    '/api/movies',
    '/api/movie-watch-sources',
    '/api/reviews',
    '/api/publications',
    '/api/reviewers',
    '/api/users',
  ];

  for (const route of protectedGetRoutes) {
    it(`GET ${route} without token should return 401`, async function () {
      const res = await request(app).get(route);
      assert.strictEqual(res.status, 401);
    });
  }

  it('GET /api/movies and search by title should work with valid token', async function () {
    if (!TOKEN || useMockDb) this.skip();

    const listRes = await request(app).get('/api/movies').set(authHeader());
    assert.strictEqual(listRes.status, 200);
    assert.strictEqual(Array.isArray(listRes.body.data), true);

    if (listRes.body.data.length > 0) {
      assert.strictEqual('id' in listRes.body.data[0], false);
    }

    const searchRes = await request(app)
      .get('/api/movies')
      .query({ title: 'dune' })
      .set(authHeader());
    assert.strictEqual(searchRes.status, 200);
    assert.strictEqual(Array.isArray(searchRes.body.data), true);
  });

  it('GET /api/movie-watch-sources should support filtering by movie name', async function () {
    if (!TOKEN || useMockDb) this.skip();

    const res = await request(app)
      .get('/api/movie-watch-sources')
      .query({ movie: 'dune' })
      .set(authHeader());
    assert.strictEqual(res.status, 200);
    assert.strictEqual(Array.isArray(res.body.data), true);
  });

  it('GET /api/reviews should support filtering by movie name', async function () {
    if (!TOKEN || useMockDb) this.skip();

    const res = await request(app)
      .get('/api/reviews')
      .query({ movie: 'dune' })
      .set(authHeader());
    assert.strictEqual(res.status, 200);
    assert.strictEqual(Array.isArray(res.body.data), true);
  });

  it('GET /api/publications should support filtering by name', async function () {
    if (!TOKEN || useMockDb) this.skip();

    const res = await request(app)
      .get('/api/publications')
      .query({ name: 'cine' })
      .set(authHeader());
    assert.strictEqual(res.status, 200);
    assert.strictEqual(Array.isArray(res.body.data), true);
  });

  it('GET /api/reviewers and GET /api/users should respond 200 with valid token', async function () {
    if (!TOKEN || useMockDb) this.skip();

    const reviewersRes = await request(app).get('/api/reviewers').set(authHeader());
    assert.strictEqual(reviewersRes.status, 200);
    assert.strictEqual(Array.isArray(reviewersRes.body.data), true);

    const usersRes = await request(app).get('/api/users').set(authHeader());
    assert.strictEqual(usersRes.status, 200);
    assert.strictEqual(Array.isArray(usersRes.body.data), true);
  });
});