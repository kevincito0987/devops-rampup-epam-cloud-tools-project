const request = require('supertest');
const assert = require('assert');
const app = require('../index');

describe('Movie Analyst API', function () {
  it('GET /health should return status ok', async function () {
    const res = await request(app).get('/health');
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.status, 'ok');
  });

  it('GET /api/movies should return mock movies', async function () {
    const res = await request(app).get('/api/movies');
    assert.strictEqual(res.status, 200);
    assert.strictEqual(Array.isArray(res.body.data), true);
    assert.ok(res.body.data.length > 0);
  });
});