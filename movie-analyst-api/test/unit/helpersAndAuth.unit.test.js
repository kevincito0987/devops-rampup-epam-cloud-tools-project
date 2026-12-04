const assert = require('assert');
const { MovieModel } = require('../../models/movieModel');
const { ReviewModel } = require('../../models/reviewModel');
const { PublicationModel } = require('../../models/publicationModel');
const { MovieWatchSourceModel } = require('../../models/movieWatchSourceModel');

function normalizeSearchTerm(rawInput) {
  if (!rawInput) return '';
  return String(rawInput)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function isAdminUser(user) {
  return Boolean(user && user.role === 'admin');
}

function canModifyOwnedResource(user, createdBy) {
  if (!user || user.id === undefined || user.id === null) return false;
  return Number(createdBy) === Number(user.id);
}

describe('Unit Tests - Normalization, Models & Access Rules', function () {
  it('should normalize uppercase, accents and special characters for agile search', function () {
    assert.strictEqual(normalizeSearchTerm('  DUNE: Part Two  '), 'DUNE Part Two');
    assert.strictEqual(normalizeSearchTerm('El Señor de los Anillos'), 'El Senor de los Anillos');
    assert.strictEqual(normalizeSearchTerm('spider-man!!!'), 'spider man');
    assert.strictEqual(normalizeSearchTerm(''), '');
    assert.strictEqual(normalizeSearchTerm(null), '');
  });

  it('should allow admin role and block non-admin roles for admin-only mutations', function () {
    assert.strictEqual(isAdminUser({ id: 1, role: 'admin' }), true);
    assert.strictEqual(isAdminUser({ id: 2, role: 'analyst' }), false);
    assert.strictEqual(isAdminUser({ id: 3, role: 'user' }), false);
    assert.strictEqual(isAdminUser(null), false);
    assert.strictEqual(isAdminUser(undefined), false);
  });

  it('should allow resource owner and block other users', function () {
    assert.strictEqual(canModifyOwnedResource({ id: 4, role: 'user' }, 4), true);
    assert.strictEqual(canModifyOwnedResource({ id: 4, role: 'user' }, 9), false);
    assert.strictEqual(canModifyOwnedResource(null, 4), false);
  });

  it('should instantiate 3FN models with expected defaults', function () {
    const movie = new MovieModel({ title: 'Inception', release_year: 2010 });
    assert.strictEqual(movie.title, 'Inception');
    assert.strictEqual(movie.release_year, 2010);
    assert.strictEqual(movie.synopsis, null);
    assert.strictEqual(movie.poster_url, null);

    const review = new ReviewModel({ movie_id: 1, reviewer_id: 1, score: 90 });
    assert.strictEqual(review.score, 90);
    assert.strictEqual(review.comment, null);
    assert.strictEqual(review.review_url, null);

    const pub = new PublicationModel({ name: 'CineRadar' });
    assert.strictEqual(pub.name, 'CineRadar');
    assert.strictEqual(pub.website_url, null);
    assert.strictEqual(pub.avatar_url, null);

    const source = new MovieWatchSourceModel({
      movie_id: 1,
      source_type: 'streaming_site',
      provider_name: 'CineStream',
      watch_url: 'https://example.com/watch',
    });
    assert.strictEqual(source.source_type, 'streaming_site');
    assert.strictEqual(source.provider_name, 'CineStream');
    assert.strictEqual(source.watch_url, 'https://example.com/watch');
  });
});