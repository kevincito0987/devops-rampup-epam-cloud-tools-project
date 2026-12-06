const { pool } = require('../config/db');
const { PublicationModel } = require('../models/publicationModel');

const PUBLICATION_BASE_SELECT = `
  SELECT
    p.id,
    p.name,
    p.website_url,
    p.avatar_url,
    p.created_by,
    p.created_at,
    p.updated_at,
    u.display_name AS creator_name,
    u.email AS creator_email,
    u.role AS creator_role
  FROM publications p
  LEFT JOIN users u ON u.id = p.created_by
`;

function parsePositiveInt(value) {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}

function normalizeOptionalUrl(value) {
  if (value === undefined) return undefined;
  if (value === null || String(value).trim() === '') return null;
  return String(value).trim();
}

function normalizeSearchTerm(rawInput) {
  if (!rawInput) return '';
  return String(rawInput)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function formatPublicationWithoutIds(row, creatorAvatarUrl = null) {
  const resolvedCreatorAvatar =
    creatorAvatarUrl !== undefined
      ? creatorAvatarUrl
      : (row.creator_avatar_url ?? null);

  return {
    name: row.name,
    website_url: row.website_url,
    avatar_url: row.avatar_url,
    creator_name: row.creator_name || null,
    creator_avatar_url: resolvedCreatorAvatar,
    creator: row.creator_name
      ? {
          display_name: row.creator_name,
          email: row.creator_email,
          role: row.creator_role,
          avatar_url: resolvedCreatorAvatar,
        }
      : null,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

async function getFirstAvatarByCreatorIds(executor, creatorIds) {
  const uniqueIds = [...new Set(creatorIds.filter((id) => Number.isInteger(id) && id > 0))];
  const avatarMap = new Map();
  if (!uniqueIds.length) return avatarMap;

  const placeholders = uniqueIds.map(() => '?').join(',');
  const [avatarRows] = await executor.query(
    `SELECT created_by, avatar_url
     FROM publications
     WHERE created_by IN (${placeholders})
       AND avatar_url IS NOT NULL
     ORDER BY id ASC`,
    uniqueIds
  );

  for (const row of avatarRows) {
    if (!avatarMap.has(row.created_by)) {
      avatarMap.set(row.created_by, row.avatar_url);
    }
  }

  return avatarMap;
}

async function fetchHydratedPublicationById(executor, publicationId) {
  const [rows] = await executor.query(
    `${PUBLICATION_BASE_SELECT} WHERE p.id = ? LIMIT 1`,
    [publicationId]
  );
  if (!rows.length) return null;

  const row = rows[0];
  const avatarMap = await getFirstAvatarByCreatorIds(
    executor,
    row.created_by ? [Number(row.created_by)] : []
  );

  return formatPublicationWithoutIds(
    row,
    row.created_by ? (avatarMap.get(Number(row.created_by)) ?? null) : null
  );
}

// Resuelve una publicación por :id numérico o por nombre (name / publication)
async function resolveTargetPublication(conn, req) {
  const numericId = parsePositiveInt(req.params.id ?? req.query.id ?? req.body.id);
  if (numericId) {
    const [rows] = await conn.query(
      `SELECT id, name, website_url, avatar_url, created_by
       FROM publications
       WHERE id = ?
       LIMIT 1`,
      [numericId]
    );
    return { publication: rows[0] || null, error: null };
  }

  const rawName =
    (req.params.id && !parsePositiveInt(req.params.id)
      ? decodeURIComponent(req.params.id)
      : '') ||
    req.query.name ||
    req.query.publication ||
    req.body.name ||
    req.body.publication_name ||
    req.body.publication ||
    '';

  const cleanName = normalizeSearchTerm(rawName);
  if (!cleanName) {
    return {
      publication: null,
      error: {
        status: 400,
        message: 'Provide a valid publication id or publication name',
      },
    };
  }

  const tokens = cleanName.split(' ').filter(Boolean);
  const conditions = tokens.map(() => 'name LIKE ?');
  const params = tokens.map((t) => `%${t}%`);

  const [rows] = await conn.query(
    `SELECT id, name, website_url, avatar_url, created_by
     FROM publications
     WHERE ${conditions.join(' AND ')}
     ORDER BY id ASC
     LIMIT 1`,
    params
  );

  return { publication: rows[0] || null, error: null };
}

async function listPublications(req, res, next) {
  try {
    const rawNameFilter =
      req.query.name ?? req.query.search ?? req.query.q ?? req.query.publication ?? '';
    const cleanNameFilter = normalizeSearchTerm(rawNameFilter);
    const createdByFilter = req.query.created_by ? parsePositiveInt(req.query.created_by) : null;

    if (req.query.created_by && !createdByFilter) {
      return res.status(400).json({ message: 'Invalid created_by filter' });
    }

    const conditions = [];
    const params = [];

    if (cleanNameFilter) {
      const tokens = cleanNameFilter.split(' ').filter(Boolean);
      for (const token of tokens) {
        conditions.push('p.name LIKE ?');
        params.push(`%${token}%`);
      }
    }

    if (createdByFilter) {
      conditions.push('p.created_by = ?');
      params.push(createdByFilter);
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const [rows] = await pool.query(
      `${PUBLICATION_BASE_SELECT}
       ${whereClause}
       ORDER BY p.id ASC`,
      params
    );

    const creatorIds = rows
      .map((r) => (r.created_by ? Number(r.created_by) : null))
      .filter((id) => id !== null);
    const avatarMap = await getFirstAvatarByCreatorIds(pool, creatorIds);

    const data = rows.map((row) =>
      formatPublicationWithoutIds(
        row,
        row.created_by ? (avatarMap.get(Number(row.created_by)) ?? null) : null
      )
    );

    return res.status(200).json({
      filter: cleanNameFilter || null,
      count: data.length,
      data,
    });
  } catch (error) {
    next(error);
  }
}

async function getPublicationById(req, res, next) {
  try {
    const { publication, error } = await resolveTargetPublication(pool, req);
    if (error) {
      return res.status(error.status).json({ message: error.message });
    }
    if (!publication) {
      return res.status(404).json({ message: 'Publication not found' });
    }

    const data = await fetchHydratedPublicationById(pool, publication.id);
    if (!data) {
      return res.status(404).json({ message: 'Publication not found' });
    }

    return res.status(200).json({ data });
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
      `${PUBLICATION_BASE_SELECT} WHERE p.id = ? LIMIT 1`,
      [result.insertId]
    );

    const created = new PublicationModel(createdRows[0]);
    return res.status(201).json({
      data: formatPublicationWithoutIds(
        {
          ...createdRows[0],
          name: created.name,
          website_url: created.website_url,
          avatar_url: created.avatar_url,
          created_at: created.created_at,
          updated_at: created.updated_at,
        },
        created.avatar_url
      ),
    });
  } catch (error) {
    next(error);
  }
}

async function updatePublication(req, res, next) {
  try {
    const { publication, error } = await resolveTargetPublication(pool, req);
    if (error) {
      return res.status(error.status).json({ message: error.message });
    }
    if (!publication) {
      return res.status(404).json({ message: 'Publication not found' });
    }

    const current = publication;
    const publicationId = current.id;

    if (current.created_by !== Number(req.user.id)) {
      return res.status(403).json({
        message: 'Forbidden: you can only update your own publications',
      });
    }

    const nextName =
      req.body.name !== undefined ? String(req.body.name).trim() : current.name;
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

    const updated = await fetchHydratedPublicationById(pool, publicationId);
    return res.status(200).json({ data: updated });
  } catch (error) {
    next(error);
  }
}

async function deletePublication(req, res, next) {
  const conn = await pool.getConnection();
  try {
    const { publication, error } = await resolveTargetPublication(conn, req);
    if (error) {
      return res.status(error.status).json({ message: error.message });
    }
    if (!publication) {
      return res.status(404).json({ message: 'Publication not found' });
    }

    const publicationId = publication.id;

    if (publication.created_by !== Number(req.user.id)) {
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