const { pool } = require('../config/db');
const { MovieWatchSourceModel } = require('../models/movieWatchSourceModel');

function parsePositiveInt(value) {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}

function normalizeRequiredString(value) {
  if (value === undefined || value === null) return '';
  return String(value).trim();
}

function requireAdmin(req, res) {
  if (!req.user || req.user.role !== 'admin') {
    res.status(403).json({
      message: "Forbidden: only 'admin' role can manage movie watch sources",
    });
    return false;
  }
  return true;
}

function formatWatchSourceWithoutIds(row) {
  return {
    movie: {
      title: row.movie_title,
      release_year: row.movie_release_year,
    },
    source_type: row.source_type,
    provider_name: row.provider_name,
    watch_url: row.watch_url,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

async function listMovieWatchSources(req, res, next) {
  try {
    const movieIdFilter = req.query.movie_id ? parsePositiveInt(req.query.movie_id) : null;
    const movieTitleFilter = (req.query.movie || req.query.title || '').trim();
    const sourceTypeFilter = (req.query.source_type || '').trim();

    if (req.query.movie_id && !movieIdFilter) {
      return res.status(400).json({ message: 'Invalid movie_id filter' });
    }

    const conditions = [];
    const params = [];

    if (movieIdFilter) {
      conditions.push('mws.movie_id = ?');
      params.push(movieIdFilter);
    }

    if (movieTitleFilter) {
      conditions.push('m.title LIKE ?');
      params.push(`%${movieTitleFilter}%`);
    }

    if (sourceTypeFilter) {
      conditions.push('mws.source_type LIKE ?');
      params.push(`%${sourceTypeFilter}%`);
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const [rows] = await pool.query(
      `SELECT
         mws.id,
         mws.movie_id,
         mws.source_type,
         mws.provider_name,
         mws.watch_url,
         mws.created_at,
         mws.updated_at,
         m.title AS movie_title,
         m.release_year AS movie_release_year
       FROM movie_watch_sources mws
       INNER JOIN movies m ON m.id = mws.movie_id
       ${whereClause}
       ORDER BY mws.id ASC`,
      params
    );

    const data = rows.map((row) => {
      const model = new MovieWatchSourceModel(row);
      return formatWatchSourceWithoutIds({
        ...row,
        source_type: model.source_type,
        provider_name: model.provider_name,
        watch_url: model.watch_url,
        created_at: model.created_at,
        updated_at: model.updated_at,
      });
    });

    return res.status(200).json({
      source: 'mysql-3fn',
      count: data.length,
      data,
    });
  } catch (error) {
    next(error);
  }
}

async function getMovieWatchSourceById(req, res, next) {
  try {
    const sourceId = parsePositiveInt(req.params.id);
    if (!sourceId) {
      return res.status(400).json({ message: 'Invalid watch source id' });
    }

    const [rows] = await pool.query(
      `SELECT
         mws.id,
         mws.movie_id,
         mws.source_type,
         mws.provider_name,
         mws.watch_url,
         mws.created_at,
         mws.updated_at,
         m.title AS movie_title,
         m.release_year AS movie_release_year
       FROM movie_watch_sources mws
       INNER JOIN movies m ON m.id = mws.movie_id
       WHERE mws.id = ?
       LIMIT 1`,
      [sourceId]
    );

    if (!rows.length) {
      return res.status(404).json({ message: 'Movie watch source not found' });
    }

    const model = new MovieWatchSourceModel(rows[0]);
    return res.status(200).json({
      data: formatWatchSourceWithoutIds({
        ...rows[0],
        source_type: model.source_type,
        provider_name: model.provider_name,
        watch_url: model.watch_url,
        created_at: model.created_at,
        updated_at: model.updated_at,
      }),
    });
  } catch (error) {
    next(error);
  }
}

async function createMovieWatchSource(req, res, next) {
  try {
    if (!requireAdmin(req, res)) return;

    const { movie_id, movie_title, source_type, provider_name, watch_url } = req.body;

    let targetMovieId = parsePositiveInt(movie_id);
    if (!targetMovieId && movie_title && String(movie_title).trim()) {
      const [movieByTitle] = await pool.query(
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

    const [movieRows] = await pool.query(
      'SELECT id, title, release_year FROM movies WHERE id = ? LIMIT 1',
      [targetMovieId]
    );

    if (!movieRows.length) {
      return res.status(404).json({ message: 'Movie not found' });
    }

    const cleanSourceType = normalizeRequiredString(source_type);
    const cleanProviderName = normalizeRequiredString(provider_name);
    const cleanWatchUrl = normalizeRequiredString(watch_url);

    if (!cleanSourceType) {
      return res.status(400).json({ message: 'source_type is required' });
    }

    if (!cleanProviderName) {
      return res.status(400).json({ message: 'provider_name is required' });
    }

    if (!cleanWatchUrl) {
      return res.status(400).json({ message: 'watch_url is required' });
    }

    const adminId = Number(req.user.id);

    const [insertRes] = await pool.query(
      `INSERT INTO movie_watch_sources
         (movie_id, source_type, provider_name, watch_url, created_by)
       VALUES (?, ?, ?, ?, ?)`,
      [targetMovieId, cleanSourceType, cleanProviderName, cleanWatchUrl, adminId]
    );

    const [createdRows] = await pool.query(
      `SELECT
         mws.id,
         mws.movie_id,
         mws.source_type,
         mws.provider_name,
         mws.watch_url,
         mws.created_at,
         mws.updated_at,
         m.title AS movie_title,
         m.release_year AS movie_release_year
       FROM movie_watch_sources mws
       INNER JOIN movies m ON m.id = mws.movie_id
       WHERE mws.id = ?
       LIMIT 1`,
      [insertRes.insertId]
    );

    const created = new MovieWatchSourceModel(createdRows[0]);
    return res.status(201).json({
      data: formatWatchSourceWithoutIds({
        ...createdRows[0],
        source_type: created.source_type,
        provider_name: created.provider_name,
        watch_url: created.watch_url,
        created_at: created.created_at,
        updated_at: created.updated_at,
      }),
    });
  } catch (error) {
    next(error);
  }
}

async function updateMovieWatchSource(req, res, next) {
  try {
    if (!requireAdmin(req, res)) return;

    const sourceId = parsePositiveInt(req.params.id);
    if (!sourceId) {
      return res.status(400).json({ message: 'Invalid watch source id' });
    }

    const [existingRows] = await pool.query(
      `SELECT id, movie_id, source_type, provider_name, watch_url
       FROM movie_watch_sources
       WHERE id = ?
       LIMIT 1`,
      [sourceId]
    );

    if (!existingRows.length) {
      return res.status(404).json({ message: 'Movie watch source not found' });
    }

    const current = existingRows[0];

    let nextSourceType = current.source_type;
    if (req.body.source_type !== undefined) {
      const trimmed = normalizeRequiredString(req.body.source_type);
      if (!trimmed) {
        return res.status(400).json({ message: 'source_type cannot be empty' });
      }
      nextSourceType = trimmed;
    }

    let nextProviderName = current.provider_name;
    if (req.body.provider_name !== undefined) {
      const trimmed = normalizeRequiredString(req.body.provider_name);
      if (!trimmed) {
        return res.status(400).json({ message: 'provider_name cannot be empty' });
      }
      nextProviderName = trimmed;
    }

    let nextWatchUrl = current.watch_url;
    if (req.body.watch_url !== undefined) {
      const trimmed = normalizeRequiredString(req.body.watch_url);
      if (!trimmed) {
        return res.status(400).json({ message: 'watch_url cannot be empty' });
      }
      nextWatchUrl = trimmed;
    }

    await pool.query(
      `UPDATE movie_watch_sources
       SET source_type = ?, provider_name = ?, watch_url = ?
       WHERE id = ?`,
      [nextSourceType, nextProviderName, nextWatchUrl, sourceId]
    );

    const [updatedRows] = await pool.query(
      `SELECT
         mws.id,
         mws.movie_id,
         mws.source_type,
         mws.provider_name,
         mws.watch_url,
         mws.created_at,
         mws.updated_at,
         m.title AS movie_title,
         m.release_year AS movie_release_year
       FROM movie_watch_sources mws
       INNER JOIN movies m ON m.id = mws.movie_id
       WHERE mws.id = ?
       LIMIT 1`,
      [sourceId]
    );

    return res.status(200).json({
      data: formatWatchSourceWithoutIds(updatedRows[0]),
    });
  } catch (error) {
    next(error);
  }
}

async function deleteMovieWatchSource(req, res, next) {
  const conn = await pool.getConnection();
  try {
    if (!requireAdmin(req, res)) return;

    const sourceId = parsePositiveInt(req.params.id);
    if (!sourceId) {
      return res.status(400).json({ message: 'Invalid watch source id' });
    }

    const [existingRows] = await conn.query(
      'SELECT id FROM movie_watch_sources WHERE id = ? LIMIT 1',
      [sourceId]
    );

    if (!existingRows.length) {
      return res.status(404).json({ message: 'Movie watch source not found' });
    }

    await conn.beginTransaction();

    await conn.query('DELETE FROM movie_watch_sources WHERE id = ?', [sourceId]);

    // Compactación ordenada de IDs y reinicio de AUTO_INCREMENT al eliminar
    await conn.query(
      'UPDATE movie_watch_sources SET id = id - 1 WHERE id > ? ORDER BY id ASC',
      [sourceId]
    );
    await conn.query('ALTER TABLE movie_watch_sources AUTO_INCREMENT = 1');

    await conn.commit();

    return res.status(200).json({ message: 'Movie watch source deleted successfully' });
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
  listMovieWatchSources,
  getMovieWatchSourceById,
  createMovieWatchSource,
  updateMovieWatchSource,
  deleteMovieWatchSource,
};