const { pool } = require('../config/db');
const { MovieModel } = require('../models/movieModel');

function stripIdsFromMovie(movieObj) {
  const { id, created_by, ...safeMovie } = movieObj;
  return safeMovie;
}

async function listMovies(req, res, next) {
  try {
    const [rows] = await pool.query(`
      SELECT
        m.id,
        m.title,
        m.release_year,
        m.synopsis,
        m.poster_url,
        m.created_at,
        m.updated_at,
        ROUND(AVG(r.score), 1) AS avg_score,
        COUNT(DISTINCT r.id) AS total_reviews
      FROM movies m
      LEFT JOIN reviews r ON r.movie_id = m.id
      GROUP BY
        m.id,
        m.title,
        m.release_year,
        m.synopsis,
        m.poster_url,
        m.created_at,
        m.updated_at
      ORDER BY m.id ASC
    `);

    const data = rows.map((row) => ({
      ...stripIdsFromMovie(new MovieModel(row)),
      avg_score: row.avg_score !== null ? Number(row.avg_score) : null,
      total_reviews: Number(row.total_reviews),
    }));

    res.status(200).json({
      source: 'mysql-3fn',
      count: data.length,
      data,
    });
  } catch (error) {
    next(error);
  }
}

async function findMovieById(req, res, next) {
  try {
    const movieId = Number(req.params.id);

    if (!Number.isInteger(movieId) || movieId <= 0) {
      return res.status(400).json({
        message: 'Invalid movie id',
      });
    }

    const [movieRows] = await pool.query(
      `SELECT
         id,
         title,
         release_year,
         synopsis,
         poster_url,
         created_at,
         updated_at
       FROM movies
       WHERE id = ?`,
      [movieId]
    );

    if (movieRows.length === 0) {
      return res.status(404).json({
        message: 'Movie not found',
      });
    }

    const movie = stripIdsFromMovie(new MovieModel(movieRows[0]));

    const [watchSources] = await pool.query(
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
    );

    const [reviews] = await pool.query(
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
    );

    res.status(200).json({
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

module.exports = {
  listMovies,
  findMovieById,
};