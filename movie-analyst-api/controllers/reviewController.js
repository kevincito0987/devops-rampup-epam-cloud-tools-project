const { pool } = require('../config/db');
const { ReviewModel } = require('../models/reviewModel');

function parsePositiveInt(value) {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}

function normalizeOptionalString(value) {
  if (value === undefined) return undefined;
  if (value === null || String(value).trim() === '') return null;
  return String(value).trim();
}

function formatReviewWithoutIds(row) {
  return {
    movie: {
      title: row.movie_title,
      release_year: row.movie_release_year,
    },
    reviewer: {
      name: row.reviewer_name,
      avatar_url: row.reviewer_avatar_url,
      publication_name: row.publication_name,
    },
    author: row.author_name
      ? {
          display_name: row.author_name,
          role: row.author_role,
        }
      : null,
    score: row.score,
    review_url: row.review_url,
    comment: row.comment,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

async function listReviews(req, res, next) {
  try {
    // Búsqueda principal por nombre de película (?movie=Dune o ?title=Dune), o por movie_id / reviewer_id
    const movieTitleFilter = (req.query.movie || req.query.title || '').trim();
    const movieIdFilter = req.query.movie_id ? parsePositiveInt(req.query.movie_id) : null;
    const reviewerIdFilter = req.query.reviewer_id
      ? parsePositiveInt(req.query.reviewer_id)
      : null;

    if (req.query.movie_id && !movieIdFilter) {
      return res.status(400).json({ message: 'Invalid movie_id filter' });
    }

    if (req.query.reviewer_id && !reviewerIdFilter) {
      return res.status(400).json({ message: 'Invalid reviewer_id filter' });
    }

    const conditions = [];
    const params = [];

    if (movieTitleFilter) {
      conditions.push('m.title LIKE ?');
      params.push(`%${movieTitleFilter}%`);
    }

    if (movieIdFilter) {
      conditions.push('rv.movie_id = ?');
      params.push(movieIdFilter);
    }

    if (reviewerIdFilter) {
      conditions.push('rv.reviewer_id = ?');
      params.push(reviewerIdFilter);
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const [rows] = await pool.query(
      `SELECT
         m.title AS movie_title,
         m.release_year AS movie_release_year,
         r.name AS reviewer_name,
         r.avatar_url AS reviewer_avatar_url,
         p.name AS publication_name,
         rv.score,
         rv.review_url,
         rv.comment,
         u.display_name AS author_name,
         u.role AS author_role,
         rv.created_at,
         rv.updated_at
       FROM reviews rv
       INNER JOIN movies m ON m.id = rv.movie_id
       INNER JOIN reviewers r ON r.id = rv.reviewer_id
       INNER JOIN publications p ON p.id = r.publication_id
       LEFT JOIN users u ON u.id = rv.created_by
       ${whereClause}
       ORDER BY rv.created_at DESC, rv.id DESC`,
      params
    );

    const data = rows.map(formatReviewWithoutIds);

    return res.status(200).json({
      count: data.length,
      data,
    });
  } catch (error) {
    next(error);
  }
}

async function getReviewById(req, res, next) {
  try {
    const reviewId = parsePositiveInt(req.params.id);
    if (!reviewId) {
      return res.status(400).json({ message: 'Invalid review id' });
    }

    const [rows] = await pool.query(
      `SELECT
         m.title AS movie_title,
         m.release_year AS movie_release_year,
         r.name AS reviewer_name,
         r.avatar_url AS reviewer_avatar_url,
         p.name AS publication_name,
         rv.score,
         rv.review_url,
         rv.comment,
         u.display_name AS author_name,
         u.role AS author_role,
         rv.created_at,
         rv.updated_at
       FROM reviews rv
       INNER JOIN movies m ON m.id = rv.movie_id
       INNER JOIN reviewers r ON r.id = rv.reviewer_id
       INNER JOIN publications p ON p.id = r.publication_id
       LEFT JOIN users u ON u.id = rv.created_by
       WHERE rv.id = ?
       LIMIT 1`,
      [reviewId]
    );

    if (!rows.length) {
      return res.status(404).json({ message: 'Review not found' });
    }

    return res.status(200).json({
      data: formatReviewWithoutIds(rows[0]),
    });
  } catch (error) {
    next(error);
  }
}

async function createReview(req, res, next) {
  const conn = await pool.getConnection();
  try {
    const {
      movie_id,
      movie_title,
      publication_id,
      score,
      comment = null,
      review_url = null,
    } = req.body;

    const numericScore = Number(score);
    if (!Number.isInteger(numericScore) || numericScore < 0 || numericScore > 100) {
      return res.status(400).json({
        message: 'score is required and must be an integer between 0 and 100',
      });
    }

    // Resolver la película por movie_id o por movie_title
    let targetMovieId = parsePositiveInt(movie_id);
    if (!targetMovieId && movie_title && String(movie_title).trim()) {
      const [movieByTitle] = await conn.query(
        'SELECT id FROM movies WHERE title LIKE ? ORDER BY id ASC LIMIT 1',
        [`%${String(movie_title).trim()}%`]
      );
      if (movieByTitle.length) {
        targetMovieId = movieByTitle[0].id;
      }
    }

    if (!targetMovieId) {
      return res.status(400).json({
        message: 'A valid movie_id or existing movie_title is required',
      });
    }

    const [movieExists] = await conn.query('SELECT id FROM movies WHERE id = ? LIMIT 1', [
      targetMovieId,
    ]);
    if (!movieExists.length) {
      return res.status(404).json({ message: 'Movie not found' });
    }

    // Obtener datos del usuario autenticado (los críticos son los mismos usuarios)
    const currentUserId = Number(req.user.id);
    const [userRows] = await conn.query(
      'SELECT id, display_name, role FROM users WHERE id = ? LIMIT 1',
      [currentUserId]
    );
    if (!userRows.length) {
      return res.status(404).json({ message: 'Authenticated user not found' });
    }
    const currentUser = userRows[0];

    // Resolver la publicación asociada a la crítica (o la primera del usuario / disponible)
    let targetPublicationId = parsePositiveInt(publication_id);
    if (!targetPublicationId) {
      const [userPubs] = await conn.query(
        'SELECT id, avatar_url FROM publications WHERE created_by = ? ORDER BY id ASC LIMIT 1',
        [currentUserId]
      );
      if (userPubs.length) {
        targetPublicationId = userPubs[0].id;
      } else {
        const [anyPub] = await conn.query(
          'SELECT id FROM publications ORDER BY id ASC LIMIT 1'
        );
        if (anyPub.length) {
          targetPublicationId = anyPub[0].id;
        }
      }
    }

    if (!targetPublicationId) {
      return res.status(400).json({
        message: 'publication_id is required (no publications exist yet)',
      });
    }

    const [pubRows] = await conn.query(
      'SELECT id, avatar_url FROM publications WHERE id = ? LIMIT 1',
      [targetPublicationId]
    );
    if (!pubRows.length) {
      return res.status(404).json({ message: 'Publication not found' });
    }

    await conn.beginTransaction();

    // Buscar o crear automáticamente el perfil de crítico del usuario en esa publicación
    let reviewerId;
    const [existingReviewer] = await conn.query(
      'SELECT id FROM reviewers WHERE publication_id = ? AND name = ? LIMIT 1',
      [targetPublicationId, currentUser.display_name]
    );

    if (existingReviewer.length) {
      reviewerId = existingReviewer[0].id;
    } else {
      const [newReviewer] = await conn.query(
        `INSERT INTO reviewers (publication_id, name, avatar_url)
         VALUES (?, ?, ?)`,
        [targetPublicationId, currentUser.display_name, pubRows[0].avatar_url || null]
      );
      reviewerId = newReviewer.insertId;
    }

    // Evitar duplicar reseña del mismo crítico sobre la misma película
    const [alreadyReviewed] = await conn.query(
      'SELECT id FROM reviews WHERE movie_id = ? AND reviewer_id = ? LIMIT 1',
      [targetMovieId, reviewerId]
    );
    if (alreadyReviewed.length) {
      await conn.rollback();
      return res.status(409).json({
        message: 'You have already reviewed this movie; update your existing review instead',
      });
    }

    const cleanComment = normalizeOptionalString(comment) ?? null;
    const cleanReviewUrl = normalizeOptionalString(review_url) ?? null;

    const [insertRes] = await conn.query(
      `INSERT INTO reviews (movie_id, reviewer_id, score, review_url, comment, created_by)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [targetMovieId, reviewerId, numericScore, cleanReviewUrl, cleanComment, currentUserId]
    );

    await conn.commit();

    const [createdRows] = await pool.query(
      `SELECT
         m.title AS movie_title,
         m.release_year AS movie_release_year,
         r.name AS reviewer_name,
         r.avatar_url AS reviewer_avatar_url,
         p.name AS publication_name,
         rv.score,
         rv.review_url,
         rv.comment,
         u.display_name AS author_name,
         u.role AS author_role,
         rv.created_at,
         rv.updated_at
       FROM reviews rv
       INNER JOIN movies m ON m.id = rv.movie_id
       INNER JOIN reviewers r ON r.id = rv.reviewer_id
       INNER JOIN publications p ON p.id = r.publication_id
       LEFT JOIN users u ON u.id = rv.created_by
       WHERE rv.id = ?`,
      [insertRes.insertId]
    );

    const created = new ReviewModel(createdRows[0]);
    return res.status(201).json({
      data: formatReviewWithoutIds({
        ...createdRows[0],
        score: created.score,
        review_url: created.review_url,
        comment: created.comment,
        created_at: created.created_at,
        updated_at: created.updated_at,
      }),
    });
  } catch (error) {
    try {
      await conn.rollback();
    } catch (_) {
      // Ignorar error secundario
    }
    next(error);
  } finally {
    conn.release();
  }
}

async function updateReview(req, res, next) {
  try {
    const reviewId = parsePositiveInt(req.params.id);
    if (!reviewId) {
      return res.status(400).json({ message: 'Invalid review id' });
    }

    const [existingRows] = await pool.query(
      `SELECT id, movie_id, reviewer_id, score, review_url, comment, created_by
       FROM reviews
       WHERE id = ?
       LIMIT 1`,
      [reviewId]
    );

    if (!existingRows.length) {
      return res.status(404).json({ message: 'Review not found' });
    }

    const current = existingRows[0];

    // Privacidad e integridad de opinión: SOLO el usuario que escribió la crítica puede editarla
    if (current.created_by !== Number(req.user.id)) {
      return res.status(403).json({
        message: 'Forbidden: you can only edit your own reviews/comments',
      });
    }

    let nextScore = current.score;
    if (req.body.score !== undefined) {
      const parsedScore = Number(req.body.score);
      if (!Number.isInteger(parsedScore) || parsedScore < 0 || parsedScore > 100) {
        return res.status(400).json({
          message: 'score must be an integer between 0 and 100',
        });
      }
      nextScore = parsedScore;
    }

    const nextComment =
      req.body.comment !== undefined
        ? normalizeOptionalString(req.body.comment)
        : current.comment;

    const nextReviewUrl =
      req.body.review_url !== undefined
        ? normalizeOptionalString(req.body.review_url)
        : current.review_url;

    await pool.query(
      `UPDATE reviews
       SET score = ?, comment = ?, review_url = ?
       WHERE id = ?`,
      [nextScore, nextComment, nextReviewUrl, reviewId]
    );

    const [updatedRows] = await pool.query(
      `SELECT
         m.title AS movie_title,
         m.release_year AS movie_release_year,
         r.name AS reviewer_name,
         r.avatar_url AS reviewer_avatar_url,
         p.name AS publication_name,
         rv.score,
         rv.review_url,
         rv.comment,
         u.display_name AS author_name,
         u.role AS author_role,
         rv.created_at,
         rv.updated_at
       FROM reviews rv
       INNER JOIN movies m ON m.id = rv.movie_id
       INNER JOIN reviewers r ON r.id = rv.reviewer_id
       INNER JOIN publications p ON p.id = r.publication_id
       LEFT JOIN users u ON u.id = rv.created_by
       WHERE rv.id = ?`,
      [reviewId]
    );

    return res.status(200).json({
      data: formatReviewWithoutIds(updatedRows[0]),
    });
  } catch (error) {
    next(error);
  }
}

async function deleteReview(req, res, next) {
  const conn = await pool.getConnection();
  try {
    const reviewId = parsePositiveInt(req.params.id);
    if (!reviewId) {
      return res.status(400).json({ message: 'Invalid review id' });
    }

    const [existingRows] = await conn.query(
      'SELECT id, created_by FROM reviews WHERE id = ? LIMIT 1',
      [reviewId]
    );

    if (!existingRows.length) {
      return res.status(404).json({ message: 'Review not found' });
    }

    // Solo el autor de la crítica puede eliminar su propio comentario
    if (existingRows[0].created_by !== Number(req.user.id)) {
      return res.status(403).json({
        message: 'Forbidden: you can only delete your own reviews/comments',
      });
    }

    await conn.beginTransaction();

    await conn.query('DELETE FROM reviews WHERE id = ?', [reviewId]);

    // Compactación de IDs solo cuando se elimina una reseña
    await conn.query('UPDATE reviews SET id = id - 1 WHERE id > ? ORDER BY id ASC', [reviewId]);
    await conn.query('ALTER TABLE reviews AUTO_INCREMENT = 1');

    await conn.commit();

    return res.status(200).json({ message: 'Review deleted successfully' });
  } catch (error) {
    try {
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
  listReviews,
  getReviewById,
  createReview,
  updateReview,
  deleteReview,
};