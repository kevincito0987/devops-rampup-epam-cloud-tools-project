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

function formatPublicationWithoutIds(row) {
  return {
    name: row.name,
    website_url: row.website_url,
    avatar_url: row.avatar_url,
    creator_name: row.creator_name || null,
    creator_avatar_url: row.creator_avatar_url || null,
    creator: row.creator_name
      ? {
          display_name: row.creator_name,
          email: row.creator_email,
          role: row.creator_role,
          avatar_url: row.creator_avatar_url || null,
        }
      : null,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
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
         p.name,
         p.website_url,
         p.avatar_url,
         u.display_name AS creator_name,
         u.email AS creator_email,
         u.role AS creator_role,
         (
           SELECT p2.avatar_url
           FROM publications p2
           WHERE p2.created_by = u.id AND p2.avatar_url IS NOT NULL
           ORDER BY p2.id ASC
           LIMIT 1
         ) AS creator_avatar_url,
         p.created_at,
         p.updated_at
       FROM publications p
       LEFT JOIN users u ON u.id = p.created_by
       ${whereClause}
       ORDER BY p.id ASC`,
      params
    );

    const data = rows.map(formatPublicationWithoutIds);

    return res.status(200).json({
      count: data.length,
      data,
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
         p.name,
         p.website_url,
         p.avatar_url,
         u.display_name AS creator_name,
         u.email AS creator_email,
         u.role AS creator_role,
         (
           SELECT p2.avatar_url
           FROM publications p2
           WHERE p2.created_by = u.id AND p2.avatar_url IS NOT NULL
           ORDER BY p2.id ASC
           LIMIT 1
         ) AS creator_avatar_url,
         p.created_at,
         p.updated_at
       FROM publications p
       LEFT JOIN users u ON u.id = p.created_by
       WHERE p.id = ?
       LIMIT 1`,
      [publicationId]
    );

    if (!rows.length) {
      return res.status(404).json({ message: 'Publication not found' });
    }

    return res.status(200).json({
      data: formatPublicationWithoutIds(rows[0]),
    });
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
      `SELECT p.name, p.website_url, p.avatar_url, p.created_at, p.updated_at,
              u.display_name AS creator_name, u.email AS creator_email, u.role AS creator_role
       FROM publications p
       LEFT JOIN users u ON u.id = p.created_by
       WHERE p.id = ?`,
      [result.insertId]
    );

    const created = new PublicationModel(createdRows[0]);
    return res.status(201).json({
      data: formatPublicationWithoutIds({
        ...created,
        creator_name: createdRows[0].creator_name,
        creator_email: createdRows[0].creator_email,
        creator_role: createdRows[0].creator_role,
        creator_avatar_url: created.avatar_url,
      }),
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
      return res.status(404).json({ message: 'Publication not found' });
    }

    const current = existingRows[0];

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
      `SELECT p.name, p.website_url, p.avatar_url, p.created_at, p.updated_at,
              u.display_name AS creator_name, u.email AS creator_email, u.role AS creator_role
       FROM publications p
       LEFT JOIN users u ON u.id = p.created_by
       WHERE p.id = ?`,
      [publicationId]
    );

    return res.status(200).json({
      data: formatPublicationWithoutIds(updatedRows[0]),
    });
  } catch (error) {
    next(error);
  }
}

async function deletePublication(req, res, next) {
  const conn = await pool.getConnection();
  try {
    const publicationId = parsePositiveInt(req.params.id);
    if (!publicationId) {
      return res.status(400).json({ message: 'Invalid publication id' });
    }

    const [existingRows] = await conn.query(
      'SELECT id, created_by FROM publications WHERE id = ? LIMIT 1',
      [publicationId]
    );

    if (!existingRows.length) {
      return res.status(404).json({ message: 'Publication not found' });
    }

    if (existingRows[0].created_by !== Number(req.user.id)) {
      return res.status(403).json({
        message: 'Forbidden: you can only delete your own publications',
      });
    }

    await conn.beginTransaction();

    await conn.query('DELETE FROM publications WHERE id = ?', [publicationId]);

    await conn.query('SET FOREIGN_KEY_CHECKS = 0');
    await conn.query(
      'UPDATE publications SET id = id - 1 WHERE id > ? ORDER BY id ASC',
      [publicationId]
    );
    await conn.query('ALTER TABLE publications AUTO_INCREMENT = 1');
    await conn.query('SET FOREIGN_KEY_CHECKS = 1');

    await conn.commit();

    return res.status(200).json({ message: 'Publication deleted successfully' });
  } catch (error) {
    try {
      await conn.query('SET FOREIGN_KEY_CHECKS = 1');
      await conn.rollback();
    } catch (_) {
      // Ignorar errores secundarios si ya falló la conexión
    }
    next(error);
  } finally {
    conn.release();
  }
}

module.exports = {
  listPublications,
  getPublicationById,
  createPublication,
  updatePublication,
  deletePublication,
};