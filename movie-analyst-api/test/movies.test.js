const request = require('supertest');
const assert = require('assert');
const app = require('../index');

describe('Movie Analyst API', function () {
  it('GET /health should return status ok', async function () {
    const res = await request(app).get('/health');
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.status, 'ok');
  });

  it('GET /api/movies should return movies from 3FN database', async function () {
    const res = await request(app).get('/api/movies');
    assert.strictEqual(res.status, 200);
    assert.strictEqual(Array.isArray(res.body.data), true);
    assert.ok(res.body.data.length > 0);
    assert.ok('title' in res.body.data[0]);
    assert.ok('release_year' in res.body.data[0]);
  });

  it('GET /api/movies/:id should return movie details with watch_sources and reviews', async function () {
    const listRes = await request(app).get('/api/movies');
    const firstMovieId = listRes.body.data[0].id;

    const res = await request(app).get(`/api/movies/${firstMovieId}`);
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.data.id, firstMovieId);
    assert.strictEqual(Array.isArray(res.body.data.watch_sources), true);
    assert.strictEqual(Array.isArray(res.body.data.reviews), true);
  });
});