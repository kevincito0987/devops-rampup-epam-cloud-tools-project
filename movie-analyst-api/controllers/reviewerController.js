const { pool } = require('../config/db');

function parsePositiveInt(value) {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}

async function attachReviewsToReviewers(reviewerRows) {
  if (!reviewerRows.length) return [];

  const reviewerIds = reviewerRows.map((r) => r.id);
  const placeholders = reviewerIds.map(() => '?').join(',');

  const [reviewRows] = await pool.query(
    `SELECT
       rv.id,
       rv.movie_id,
       m.title AS movie_title,
       m.release_year AS movie_release_year,
       rv.reviewer_id,
       rv.score,
       rv.review_url,
       rv.comment,
       rv.created_by,
       rv.created_at,
       rv.updated_at
     FROM reviews rv
     INNER JOIN movies m ON m.id = rv.movie_id
     WHERE rv.reviewer_id IN (${placeholders})
     ORDER BY rv.created_at DESC, rv.id DESC`,
    reviewerIds
  );

  const reviewsByReviewer = new Map();
  for (const rev of reviewRows) {
    if (!reviewsByReviewer.has(rev.reviewer_id)) {
      reviewsByReviewer.set(rev.reviewer_id, []);
    }
    reviewsByReviewer.get(rev.reviewer_id).push({
      id: rev.id,
      movie_id: rev.movie_id,
      movie_title: rev.movie_title,
      movie_release_year: rev.movie_release_year,
      score: rev.score,
      review_url: rev.review_url,
      comment: rev.comment,
      created_by: rev.created_by,
      created_at: rev.created_at,
      updated_at: rev.updated_at,
    });
  }

  return reviewerRows.map((row) => ({
    id: row.id,
    name: row.name,
    avatar_url: row.avatar_url,
    publication: {
      id: row.publication_id,
      name: row.publication_name,
      website_url: row.publication_website_url,
      avatar_url: row.publication_avatar_url,
    },
    reviews_count: (reviewsByReviewer.get(row.id) || []).length,
    reviews: reviewsByReviewer.get(row.id) || [],
    created_at: row.created_at,
    updated_at: row.updated_at,
  }));
}

async function listReviewers(req, res, next) {
  try {
    const nameFilter = (req.query.name || '').trim();
    const publicationIdFilter = req.query.publication_id
      ? parsePositiveInt(req.query.publication_id)
      : null;

    if (req.query.publication_id && !publicationIdFilter) {
      return res.status(400).json({ message: 'Invalid publication_id filter' });
    }

    const conditions = [];
    const params = [];

    if (nameFilter) {
      conditions.push('r.name LIKE ?');
      params.push(`%${nameFilter}%`);
    }

    if (publicationIdFilter) {
      conditions.push('r.publication_id = ?');
      params.push(publicationIdFilter);
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const [rows] = await pool.query(
      `SELECT
         r.id,
         r.publication_id,
         r.name,
         r.avatar_url,
         r.created_at,
         r.updated_at,
         p.name AS publication_name,
         p.website_url AS publication_website_url,
         p.avatar_url AS publication_avatar_url
       FROM reviewers r
       INNER JOIN publications p ON p.id = r.publication_id
       ${whereClause}
       ORDER BY r.name ASC, r.id ASC`,
      params
    );

    const data = await attachReviewsToReviewers(rows);

    return res.status(200).json({
      count: data.length,
      data,
    });
  } catch (error) {
    next(error);
  }
}

async function getReviewerById(req, res, next) {
  try {
    const reviewerId = parsePositiveInt(req.params.id);
    if (!reviewerId) {
      return res.status(400).json({ message: 'Invalid reviewer id' });
    }

    const [rows] = await pool.query(
      `SELECT
         r.id,
         r.publication_id,
         r.name,
         r.avatar_url,
         r.created_at,
         r.updated_at,
         p.name AS publication_name,
         p.website_url AS publication_website_url,
         p.avatar_url AS publication_avatar_url
       FROM reviewers r
       INNER JOIN publications p ON p.id = r.publication_id
       WHERE r.id = ?
       LIMIT 1`,
      [reviewerId]
    );

    if (!rows.length) {
      return res.status(404).json({ message: `Reviewer with id ${reviewerId} not found` });
    }

    const [enriched] = await attachReviewsToReviewers(rows);

    return res.status(200).json({
      data: enriched,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  listReviewers,
  getReviewerById,
};