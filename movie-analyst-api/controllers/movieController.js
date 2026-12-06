const { pool } = require('../config/db');
const { MovieModel } = require('../models/movieModel');

const MOVIE_BASE_COLUMNS = `
  id,
  title,
  release_year,
  synopsis,
  poster_url,
  created_by,
  created_at,
  updated_at
`;

function stripIdsFromMovie(movieObj) {
  const { id, created_by, ...safeMovie } = movieObj;
  return safeMovie;
}

function parsePositiveInt(value) {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}

function normalizeOptionalString(value) {
  if (value === undefined) return undefined;
  if (value === null || String(value).trim() === '') return null;
  return String(value).trim();
}

// Normaliza mayúsculas, tildes y caracteres especiales para búsquedas ágiles y limpias
function normalizeSearchTerm(rawInput) {
  if (!rawInput) return '';
  return String(rawInput)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function requireAdmin(req, res) {
  if (!req.user || req.user.role !== 'admin') {
    res.status(403).json({
      message: "Forbidden: only 'admin' role can manage movies",
    });
    return false;
  }
  return true;
}

async function listMovies(req, res, next) {
  try {
    const rawQuery = req.query.title ?? req.query.search ?? req.query.q ?? '';
    const cleanQuery = normalizeSearchTerm(rawQuery);

    const params = [];
    let whereClause = '';

    if (cleanQuery) {
      const tokens = cleanQuery.split(' ').filter(Boolean);
      const tokenConditions = tokens.map(() => 'title LIKE ?');
      whereClause = `WHERE (${tokenConditions.join(' AND ')})`;
      for (const token of tokens) {
        params.push(`%${token}%`);
      }
    }

    const [rows] = await pool.query(
      `
      WITH filtered_movies AS (
        SELECT
          id,
          title,
          release_year,
          synopsis,
          poster_url,
          created_by,
          created_at,
          updated_at
        FROM movies
        ${whereClause}
      ),
      review_metrics AS (
        SELECT
          r.movie_id,
          ROUND(AVG(r.score), 1) AS avg_score,
          COUNT(*) AS total_reviews
        FROM reviews r
        INNER JOIN filtered_movies fm ON fm.id = r.movie_id
        GROUP BY r.movie_id
      )
      SELECT
        fm.id,
        fm.title,
        fm.release_year,
        fm.synopsis,
        fm.poster_url,
        fm.created_by,
        fm.created_at,
        fm.updated_at,
        rm.avg_score,
        COALESCE(rm.total_reviews, 0) AS total_reviews
      FROM filtered_movies fm
      LEFT JOIN review_metrics rm ON rm.movie_id = fm.id
      ORDER BY fm.id ASC
      `,
      params
    );

    const data = rows.map((row) => ({
      ...stripIdsFromMovie(new MovieModel(row)),
      avg_score: row.avg_score !== null ? Number(row.avg_score) : null,
      total_reviews: Number(row.total_reviews),
    }));

    return res.status(200).json({
      source: 'mysql-3fn',
      filter: cleanQuery || null,
      count: data.length,
      data,
    });
  } catch (error) {
    next(error);
  }
}

async function findMovieById(req, res, next) {
  try {
    const movieId = parsePositiveInt(req.params.id);

    if (!movieId) {
      return res.status(400).json({
        message: 'Invalid movie id',
      });
    }

    const [movieRows] = await pool.query(
      `SELECT ${MOVIE_BASE_COLUMNS}
       FROM movies
       WHERE id = ?
       LIMIT 1`,
      [movieId]
    );

    if (movieRows.length === 0) {
      return res.status(404).json({
        message: 'Movie not found',
      });
    }

    const movie = stripIdsFromMovie(new MovieModel(movieRows[0]));

    const [[watchSources], [reviews]] = await Promise.all([
      pool.query(
        `SELECT
           source_type,
           provider_name,
           watch_url,
           created_at,
           updated_at
         FROM movie_watch_sources
         WHERE movie_id = ?
         ORDER BY id ASC`,
        [movieId]
      ),
      pool.query(
        `SELECT
           r.score,
           r.review_url,
           r.comment,
           r.created_at,
           r.updated_at,
           rv.name AS reviewer_name,
           rv.avatar_url AS reviewer_avatar_url,
           p.name AS publication_name,
           p.website_url AS publication_website_url,
           p.avatar_url AS publication_avatar_url
         FROM reviews r
         INNER JOIN reviewers rv ON rv.id = r.reviewer_id
         INNER JOIN publications p ON p.id = rv.publication_id
         WHERE r.movie_id = ?
         ORDER BY r.id ASC`,
        [movieId]
      ),
    ]);

    return res.status(200).json({
      data: {
        ...movie,
        watch_sources: watchSources,
        reviews,
      },
    });
  } catch (error) {
    next(error);
  }
}

async function createMovie(req, res, next) {
  try {
    if (!requireAdmin(req, res)) return;

    const { title, release_year, synopsis = null, poster_url = null } = req.body;
    const cleanTitle = title !== undefined && title !== null ? String(title).trim() : '';
    const numericYear = Number(release_year);

    if (!cleanTitle) {
      return res.status(400).json({ message: 'title is required' });
    }

    if (!Number.isInteger(numericYear) || numericYear < 1888 || numericYear > 2100) {
      return res.status(400).json({
        message: 'release_year is required and must be a valid integer year',
      });
    }

    const cleanSynopsis = normalizeOptionalString(synopsis) ?? null;
    const cleanPosterUrl = normalizeOptionalString(poster_url) ?? null;
    const adminId = Number(req.user.id);

    const [insertRes] = await pool.query(
      `INSERT INTO movies (title, release_year, synopsis, poster_url, created_by)
       VALUES (?, ?, ?, ?, ?)`,
      [cleanTitle, numericYear, cleanSynopsis, cleanPosterUrl, adminId]
    );

    const [createdRows] = await pool.query(
      `SELECT ${MOVIE_BASE_COLUMNS}
       FROM movies
       WHERE id = ?
       LIMIT 1`,
      [insertRes.insertId]
    );

    return res.status(201).json({
      data: stripIdsFromMovie(new MovieModel(createdRows[0])),
    });
  } catch (error) {
    next(error);
  }
}

async function updateMovie(req, res, next) {
  try {
    if (!requireAdmin(req, res)) return;

    const movieId = parsePositiveInt(req.params.id);
    if (!movieId) {
      return res.status(400).json({ message: 'Invalid movie id' });
    }

    const [existingRows] = await pool.query(
      `SELECT id, title, release_year, synopsis, poster_url
       FROM movies
       WHERE id = ?
       LIMIT 1`,
      [movieId]
    );

    if (!existingRows.length) {
      return res.status(404).json({ message: 'Movie not found' });
    }

    const current = existingRows[0];

    let nextTitle = current.title;
    if (req.body.title !== undefined) {
      const trimmed = String(req.body.title).trim();
      if (!trimmed) {
        return res.status(400).json({ message: 'title cannot be empty' });
      }
      nextTitle = trimmed;
    }

    let nextReleaseYear = current.release_year;
    if (req.body.release_year !== undefined) {
      const parsedYear = Number(req.body.release_year);
      if (!Number.isInteger(parsedYear) || parsedYear < 1888 || parsedYear > 2100) {
        return res.status(400).json({
          message: 'release_year must be a valid integer year',
        });
      }
      nextReleaseYear = parsedYear;
    }

    const nextSynopsis =
      req.body.synopsis !== undefined
        ? normalizeOptionalString(req.body.synopsis)
        : current.synopsis;

    const nextPosterUrl =
      req.body.poster_url !== undefined
        ? normalizeOptionalString(req.body.poster_url)
        : current.poster_url;

    await pool.query(
      `UPDATE movies
       SET title = ?, release_year = ?, synopsis = ?, poster_url = ?
       WHERE id = ?`,
      [nextTitle, nextReleaseYear, nextSynopsis, nextPosterUrl, movieId]
    );

    const [updatedRows] = await pool.query(
      `SELECT ${MOVIE_BASE_COLUMNS}
       FROM movies
       WHERE id = ?
       LIMIT 1`,
      [movieId]
    );

    return res.status(200).json({
      data: stripIdsFromMovie(new MovieModel(updatedRows[0])),
    });
  } catch (error) {
    next(error);
  }
}

async function deleteMovie(req, res, next) {
  const conn = await pool.getConnection();
  try {
    if (!requireAdmin(req, res)) return;

    const movieId = parsePositiveInt(req.params.id);
    if (!movieId) {
      return res.status(400).json({ message: 'Invalid movie id' });
    }

    const [existingRows] = await conn.query(
      'SELECT id FROM movies WHERE id = ? LIMIT 1',
      [movieId]
    );

    if (!existingRows.length) {
      return res.status(404).json({ message: 'Movie not found' });
    }

    await conn.beginTransaction();

    await conn.query('DELETE FROM movies WHERE id = ?', [movieId]);

    // Compactación ordenada de IDs y reinicio de AUTO_INCREMENT al eliminar
    await conn.query('SET FOREIGN_KEY_CHECKS = 0');
    await conn.query('UPDATE movies SET id = id - 1 WHERE id > ? ORDER BY id ASC', [movieId]);
    await conn.query('ALTER TABLE movies AUTO_INCREMENT = 1');
    await conn.query('SET FOREIGN_KEY_CHECKS = 1');

    await conn.commit();

    return res.status(200).json({ message: 'Movie deleted successfully' });
  } catch (error) {
    try {
      await conn.query('SET FOREIGN_KEY_CHECKS = 1');
      await conn.rollback();
    } catch (_) {
      // Ignorar error secundario
    }
    next(error);
  } finally {
    conn.release();
  }
}

module.exports = {
  listMovies,
  findMovieById,
  createMovie,
  updateMovie,
  deleteMovie,
};