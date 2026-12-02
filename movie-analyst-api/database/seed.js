require('dotenv').config();
const crypto = require('crypto');
const { pool } = require('../config/db');

function hashPassword(plain) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(plain, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

async function getOrCreateUser(conn, { email, password, displayName, role, isActive = true }) {
  const [rows] = await conn.query('SELECT id FROM users WHERE email = ? LIMIT 1', [email]);
  if (rows.length > 0) return rows[0].id;

  const [res] = await conn.query(
    `INSERT INTO users (email, password_hash, display_name, role, is_active)
     VALUES (?, ?, ?, ?, ?)`,
    [email, hashPassword(password), displayName, role, isActive]
  );
  return res.insertId;
}

async function getOrCreatePublication(conn, { name, websiteUrl, avatarUrl, createdBy }) {
  const [rows] = await conn.query('SELECT id FROM publications WHERE name = ? LIMIT 1', [name]);
  if (rows.length > 0) return rows[0].id;

  const [res] = await conn.query(
    `INSERT INTO publications (name, website_url, avatar_url, created_by)
     VALUES (?, ?, ?, ?)`,
    [name, websiteUrl, avatarUrl, createdBy]
  );
  return res.insertId;
}

async function getOrCreateReviewer(conn, { publicationId, name, avatarUrl }) {
  const [rows] = await conn.query(
    'SELECT id FROM reviewers WHERE publication_id = ? AND name = ? LIMIT 1',
    [publicationId, name]
  );
  if (rows.length > 0) return rows[0].id;

  const [res] = await conn.query(
    `INSERT INTO reviewers (publication_id, name, avatar_url)
     VALUES (?, ?, ?)`,
    [publicationId, name, avatarUrl]
  );
  return res.insertId;
}

async function getOrCreateMovie(conn, { title, releaseYear, synopsis, posterUrl, createdBy }) {
  const [rows] = await conn.query(
    'SELECT id FROM movies WHERE title = ? AND release_year = ? LIMIT 1',
    [title, releaseYear]
  );
  if (rows.length > 0) return rows[0].id;

  const [res] = await conn.query(
    `INSERT INTO movies (title, release_year, synopsis, poster_url, created_by)
     VALUES (?, ?, ?, ?, ?)`,
    [title, releaseYear, synopsis, posterUrl, createdBy]
  );
  return res.insertId;
}

async function getOrCreateWatchSource(conn, { movieId, sourceType, providerName, watchUrl, createdBy }) {
  const [rows] = await conn.query(
    'SELECT id FROM movie_watch_sources WHERE movie_id = ? AND provider_name = ? AND watch_url = ? LIMIT 1',
    [movieId, providerName, watchUrl]
  );
  if (rows.length > 0) return rows[0].id;

  const [res] = await conn.query(
    `INSERT INTO movie_watch_sources (movie_id, source_type, provider_name, watch_url, created_by)
     VALUES (?, ?, ?, ?, ?)`,
    [movieId, sourceType, providerName, watchUrl, createdBy]
  );
  return res.insertId;
}

async function getOrCreateReview(conn, { movieId, reviewerId, score, reviewUrl, comment, createdBy }) {
  const [rows] = await conn.query(
    'SELECT id FROM reviews WHERE movie_id = ? AND reviewer_id = ? LIMIT 1',
    [movieId, reviewerId]
  );
  if (rows.length > 0) return rows[0].id;

  const [res] = await conn.query(
    `INSERT INTO reviews (movie_id, reviewer_id, score, review_url, comment, created_by)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [movieId, reviewerId, score, reviewUrl, comment, createdBy]
  );
  return res.insertId;
}

async function runSeed() {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const adminId = await getOrCreateUser(conn, {
      email: 'kevin.admin@movieanalyst.local',
      password: 'ChangeMeAdmin123!',
      displayName: 'Kevin',
      role: 'admin',
      isActive: true,
    });

    const cineRadarId = await getOrCreatePublication(conn, {
      name: 'CineRadar',
      websiteUrl: 'https://cineradar.example.com',
      avatarUrl: 'https://cineradar.example.com/assets/avatar.png',
      createdBy: adminId,
    });

    const elenaId = await getOrCreateReviewer(conn, {
      publicationId: cineRadarId,
      name: 'Elena Rojas',
      avatarUrl: 'https://cineradar.example.com/assets/reviewers/elena-rojas.png',
    });

    const duneId = await getOrCreateMovie(conn, {
      title: 'Dune: Part Two',
      releaseYear: 2024,
      synopsis: 'Paul Atreides se une a Chani y a los Fremen mientras busca venganza contra los conspiradores que destruyeron a su familia.',
      posterUrl: 'https://assets.movieanalyst.example.com/posters/dune-part-two.jpg',
      createdBy: adminId,
    });

    await getOrCreateWatchSource(conn, {
      movieId: duneId,
      sourceType: 'streaming_site',
      providerName: 'CineStream Oficial',
      watchUrl: 'https://cinestream.example.com/watch/dune-part-two',
      createdBy: adminId,
    });

    await getOrCreateReview(conn, {
      movieId: duneId,
      reviewerId: elenaId,
      score: 92,
      reviewUrl: 'https://cineradar.example.com/reviews/dune-part-two',
      comment: 'Escala épica, diseño sonoro sobresaliente y dirección sólida.',
      createdBy: adminId,
    });

    await conn.commit();
    console.log('Seed 3FN completado con éxito.');
  } catch (err) {
    await conn.rollback();
    console.error('Error ejecutando el seed 3FN:', err);
    process.exitCode = 1;
  } finally {
    conn.release();
    await pool.end();
  }
}

runSeed();