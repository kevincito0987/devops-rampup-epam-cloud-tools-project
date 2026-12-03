const { pool } = require('../config/db');
const { PublicationModel } = require('../models/publicationModel');

function parsePositiveInt(value) {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}

function normalizeOptionalUrl(value) {
  if (value === undefined) return undefined;
  if (value === null || String(value).trim() === '') return null;
  return String(value).trim();
}

async function listPublications(req, res, next) {
  try {
    const nameFilter = (req.query.name || '').trim();
    const createdByFilter = req.query.created_by ? parsePositiveInt(req.query.created_by) : null;

    if (req.query.created_by && !createdByFilter) {
      return res.status(400).json({ message: 'Invalid created_by filter' });
    }

    const conditions = [];
    const params = [];

    if (nameFilter) {
      conditions.push('p.name LIKE ?');
      params.push(`%${nameFilter}%`);
    }

    if (createdByFilter) {
      conditions.push('p.created_by = ?');
      params.push(createdByFilter);
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const [rows] = await pool.query(
      `SELECT
         p.id,
         p.name,
         p.website_url,
         p.avatar_url,
         p.created_by,
         u.display_name AS creator_name,
         p.created_at,
         p.updated_at
       FROM publications p
       LEFT JOIN users u ON u.id = p.created_by
       ${whereClause}
       ORDER BY p.id ASC`,
      params
    );

    return res.status(200).json({
      count: rows.length,
      data: rows,
    });
  } catch (error) {
    next(error);
  }
}

async function getPublicationById(req, res, next) {
  try {
    const publicationId = parsePositiveInt(req.params.id);
    if (!publicationId) {
      return res.status(400).json({ message: 'Invalid publication id' });
    }

    const [rows] = await pool.query(
      `SELECT
         p.id,
         p.name,
         p.website_url,
         p.avatar_url,
         p.created_by,
         u.display_name AS creator_name,
         p.created_at,
         p.updated_at
       FROM publications p
       LEFT JOIN users u ON u.id = p.created_by
       WHERE p.id = ?
       LIMIT 1`,
      [publicationId]
    );

    if (!rows.length) {
      return res.status(404).json({ message: `Publication with id ${publicationId} not found` });
    }

    return res.status(200).json({ data: rows[0] });
  } catch (error) {
    next(error);
  }
}

async function createPublication(req, res, next) {
  try {
    const { name, website_url = null, avatar_url = null } = req.body;

    if (!name || !String(name).trim()) {
      return res.status(400).json({ message: 'name is required' });
    }

    const normalizedName = String(name).trim();
    const [existing] = await pool.query(
      'SELECT id FROM publications WHERE name = ? LIMIT 1',
      [normalizedName]
    );
    if (existing.length) {
      return res.status(409).json({ message: 'Publication name already exists' });
    }

    const cleanWebsiteUrl = normalizeOptionalUrl(website_url) ?? null;
    const cleanAvatarUrl = normalizeOptionalUrl(avatar_url) ?? null;

    const [result] = await pool.query(
      `INSERT INTO publications (name, website_url, avatar_url, created_by)
       VALUES (?, ?, ?, ?)`,
      [normalizedName, cleanWebsiteUrl, cleanAvatarUrl, req.user.id]
    );

    const [createdRows] = await pool.query(
      `SELECT id, name, website_url, avatar_url, created_by, created_at, updated_at
       FROM publications
       WHERE id = ?`,
      [result.insertId]
    );

    return res.status(201).json({
      data: new PublicationModel(createdRows[0]),
    });
  } catch (error) {
    next(error);
  }
}

async function updatePublication(req, res, next) {
  try {
    const publicationId = parsePositiveInt(req.params.id);
    if (!publicationId) {
      return res.status(400).json({ message: 'Invalid publication id' });
    }

    const [existingRows] = await pool.query(
      `SELECT id, name, website_url, avatar_url, created_by
       FROM publications
       WHERE id = ?
       LIMIT 1`,
      [publicationId]
    );

    if (!existingRows.length) {
      return res.status(404).json({ message: `Publication with id ${publicationId} not found` });
    }

    const current = existingRows[0];

    // Estricto: solo el autor de la publicación puede editarla (ni siquiera admin sobre publicaciones ajenas)
    if (current.created_by !== Number(req.user.id)) {
      return res.status(403).json({
        message: 'Forbidden: you can only update your own publications',
      });
    }

    const nextName = req.body.name !== undefined ? String(req.body.name).trim() : current.name;
    if (!nextName) {
      return res.status(400).json({ message: 'name cannot be empty' });
    }

    if (nextName !== current.name) {
      const [nameTaken] = await pool.query(
        'SELECT id FROM publications WHERE name = ? AND id <> ? LIMIT 1',
        [nextName, publicationId]
      );
      if (nameTaken.length) {
        return res.status(409).json({ message: 'Publication name already in use' });
      }
    }

    const nextWebsiteUrl =
      req.body.website_url !== undefined
        ? normalizeOptionalUrl(req.body.website_url)
        : current.website_url;

    const nextAvatarUrl =
      req.body.avatar_url !== undefined
        ? normalizeOptionalUrl(req.body.avatar_url)
        : current.avatar_url;

    await pool.query(
      `UPDATE publications
       SET name = ?, website_url = ?, avatar_url = ?
       WHERE id = ?`,
      [nextName, nextWebsiteUrl, nextAvatarUrl, publicationId]
    );

    const [updatedRows] = await pool.query(
      `SELECT id, name, website_url, avatar_url, created_by, created_at, updated_at
       FROM publications
       WHERE id = ?`,
      [publicationId]
    );

    return res.status(200).json({
      data: new PublicationModel(updatedRows[0]),
    });
  } catch (error) {
    next(error);
  }
}

async function deletePublication(req, res, next) {
  try {
    const publicationId = parsePositiveInt(req.params.id);
    if (!publicationId) {
      return res.status(400).json({ message: 'Invalid publication id' });
    }

    const [existingRows] = await pool.query(
      'SELECT id, created_by FROM publications WHERE id = ? LIMIT 1',
      [publicationId]
    );

    if (!existingRows.length) {
      return res.status(404).json({ message: `Publication with id ${publicationId} not found` });
    }

    // Estricto: solo el autor de la publicación puede eliminarla
    if (existingRows[0].created_by !== Number(req.user.id)) {
      return res.status(403).json({
        message: 'Forbidden: you can only delete your own publications',
      });
    }

    await pool.query('DELETE FROM publications WHERE id = ?', [publicationId]);

    return res.status(200).json({ message: 'Publication deleted successfully' });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  listPublications,
  getPublicationById,
  createPublication,
  updatePublication,
  deletePublication,
};