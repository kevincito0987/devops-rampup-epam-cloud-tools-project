const { pool } = require('../config/db');
const { MovieWatchSourceModel } = require('../models/movieWatchSourceModel');

const HYDRATED_WATCH_SOURCE_CTE = `
  WITH hydrated_sources AS (
    SELECT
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
  )
`;

function parsePositiveInt(value) {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}

function normalizeRequiredString(value) {
  if (value === undefined || value === null) return '';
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

function extractMovieNameFromQuery(query = {}) {
  return (
    query.movie_title ??
    query.movie ??
    query.title ??
    query.q ??
    query.search ??
    ''
  );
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
  const model = new MovieWatchSourceModel(row);
  return {
    movie: {
      title: row.movie_title,
      release_year: row.movie_release_year,
    },
    source_type: model.source_type,
    provider_name: model.provider_name,
    watch_url: model.watch_url,
    created_at: model.created_at,
    updated_at: model.updated_at,
  };
}

async function fetchHydratedWatchSourceById(executor, sourceId) {
  const [rows] = await executor.query(
    `${HYDRATED_WATCH_SOURCE_CTE}
     SELECT
       id,
       movie_id,
       source_type,
       provider_name,
       watch_url,
       created_at,
       updated_at,
       movie_title,
       movie_release_year
     FROM hydrated_sources
     WHERE id = ?
     LIMIT 1`,
    [sourceId]
  );
  return rows[0] || null;
}

// Busca películas por nombre (priorizando coincidencia exacta y luego por tokens)
async function queryMoviesByName(conn, rawMovieName) {
  const cleanName = normalizeSearchTerm(rawMovieName);
  if (!cleanName) return [];

  const [exactRows] = await conn.query(
    `WITH exact_matches AS (
       SELECT id, title, release_year
       FROM movies
       WHERE LOWER(TRIM(title)) = LOWER(TRIM(?))
     )
     SELECT id, title, release_year
     FROM exact_matches
     ORDER BY id ASC`,
    [rawMovieName.trim()]
  );

  if (exactRows.length > 0) {
    return exactRows;
  }

  const tokens = cleanName.split(' ').filter(Boolean);
  const conditions = tokens.map(() => 'title LIKE ?');
  const params = tokens.map((t) => `%${t}%`);

  const [tokenRows] = await conn.query(
    `WITH token_matches AS (
       SELECT id, title, release_year
       FROM movies
       WHERE ${conditions.join(' AND ')}
     )
     SELECT id, title, release_year
     FROM token_matches
     ORDER BY id ASC`,
    params
  );

  return tokenRows;
}

async function resolveMovieIdFromInput(conn, { movieId, movieTitle }) {
  const parsedId = parsePositiveInt(movieId);
  if (parsedId) {
    const [byId] = await conn.query(
      'SELECT id, title, release_year FROM movies WHERE id = ? LIMIT 1',
      [parsedId]
    );
    return byId[0] || null;
  }

  const matches = await queryMoviesByName(conn, movieTitle);
  return matches[0] || null;
}

// Resuelve la fuente a consultar/editar/eliminar por :id numérico o por query params de nombre de película
async function resolveTargetWatchSource(conn, req) {
  const paramOrQueryId = parsePositiveInt(req.params.id ?? req.query.id ?? req.body.id);
  if (paramOrQueryId) {
    const [rows] = await conn.query(
      `SELECT id, movie_id, source_type, provider_name, watch_url
       FROM movie_watch_sources
       WHERE id = ?
       LIMIT 1`,
      [paramOrQueryId]
    );
    return { source: rows[0] || null, error: null };
  }

  const movieNameInput =
    extractMovieNameFromQuery(req.query) ||
    (req.params.id && !parsePositiveInt(req.params.id)
      ? decodeURIComponent(req.params.id)
      : '') ||
    req.body.movie_title ||
    req.body.movie ||
    req.body.title ||
    '';

  const cleanMovieName = normalizeSearchTerm(movieNameInput);
  if (!cleanMovieName) {
    return {
      source: null,
      error: {
        status: 400,
        message: 'Provide a valid watch source id or movie query param (movie / movie_title / title)',
      },
    };
  }

  const matchedMovies = await queryMoviesByName(conn, movieNameInput);
  if (matchedMovies.length === 0) {
    return { source: null, error: null };
  }

  const movieIds = matchedMovies.map((m) => m.id);
  const placeholders = movieIds.map(() => '?').join(', ');
  const params = [...movieIds];

  const sourceConditions = [`mws.movie_id IN (${placeholders})`];
  const providerFilter = normalizeRequiredString(
    req.query.provider_name || req.body.provider_name
  );
  if (providerFilter) {
    sourceConditions.push('mws.provider_name LIKE ?');
    params.push(`%${providerFilter}%`);
  }

  const sourceTypeFilter = normalizeRequiredString(
    req.query.source_type || req.body.source_type
  );
  if (sourceTypeFilter) {
    sourceConditions.push('mws.source_type LIKE ?');
    params.push(`%${sourceTypeFilter}%`);
  }

  const [rows] = await conn.query(
    `WITH candidate_sources AS (
       SELECT mws.id, mws.movie_id, mws.source_type, mws.provider_name, mws.watch_url
       FROM movie_watch_sources mws
       WHERE ${sourceConditions.join(' AND ')}
     )
     SELECT id, movie_id, source_type, provider_name, watch_url
     FROM candidate_sources
     ORDER BY id ASC
     LIMIT 1`,
    params
  );

  return { source: rows[0] || null, error: null };
}

async function listMovieWatchSources(req, res, next) {
  try {
    const movieIdFilter = req.query.movie_id ? parsePositiveInt(req.query.movie_id) : null;
    const rawMovieFilter = extractMovieNameFromQuery(req.query);
    const cleanMovieFilter = normalizeSearchTerm(rawMovieFilter);
    const sourceTypeFilter = normalizeRequiredString(req.query.source_type);
    const providerFilter = normalizeRequiredString(req.query.provider_name);

    if (req.query.movie_id && !movieIdFilter) {
      return res.status(400).json({ message: 'Invalid movie_id filter' });
    }

    const conditions = [];
    const params = [];

    if (movieIdFilter) {
      conditions.push('movie_id = ?');
      params.push(movieIdFilter);
    }

    if (cleanMovieFilter) {
      const matchedMovies = await queryMoviesByName(pool, rawMovieFilter);
      if (matchedMovies.length === 0) {
        return res.status(200).json({
          source: 'mysql-3fn',
          filter: cleanMovieFilter,
          count: 0,
          data: [],
        });
      }

      const ids = matchedMovies.map((m) => m.id);
      conditions.push(`movie_id IN (${ids.map(() => '?').join(', ')})`);
      params.push(...ids);
    }

    if (sourceTypeFilter) {
      conditions.push('source_type LIKE ?');
      params.push(`%${sourceTypeFilter}%`);
    }

    if (providerFilter) {
      conditions.push('provider_name LIKE ?');
      params.push(`%${providerFilter}%`);
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const [rows] = await pool.query(
      `${HYDRATED_WATCH_SOURCE_CTE}
       SELECT
         id,
         movie_id,
         source_type,
         provider_name,
         watch_url,
         created_at,
         updated_at,
         movie_title,
         movie_release_year
       FROM hydrated_sources
       ${whereClause}
       ORDER BY id ASC`,
      params
    );

    const data = rows.map(formatWatchSourceWithoutIds);

    return res.status(200).json({
      source: 'mysql-3fn',
      filter: cleanMovieFilter || null,
      count: data.length,
      data,
    });
  } catch (error) {
    next(error);
  }
}

async function getMovieWatchSourceById(req, res, next) {
  try {
    const { source, error } = await resolveTargetWatchSource(pool, req);
    if (error) {
      return res.status(error.status).json({ message: error.message });
    }
    if (!source) {
      return res.status(404).json({ message: 'Movie watch source not found' });
    }

    const row = await fetchHydratedWatchSourceById(pool, source.id);
    if (!row) {
      return res.status(404).json({ message: 'Movie watch source not found' });
    }

    return res.status(200).json({
      data: formatWatchSourceWithoutIds(row),
    });
  } catch (error) {
    next(error);
  }
}

async function createMovieWatchSource(req, res, next) {
  try {
    if (!requireAdmin(req, res)) return;

    const {
      movie_id,
      movie_title,
      movie,
      source_type,
      provider_name,
      watch_url,
    } = req.body;

    const resolvedMovie = await resolveMovieIdFromInput(pool, {
      movieId: movie_id,
      movieTitle: movie_title ?? movie ?? extractMovieNameFromQuery(req.query),
    });

    if (!resolvedMovie) {
      return res.status(404).json({
        message: 'Movie not found (provide a valid movie_id or existing movie_title)',
      });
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
      [resolvedMovie.id, cleanSourceType, cleanProviderName, cleanWatchUrl, adminId]
    );

    const createdRow = await fetchHydratedWatchSourceById(pool, insertRes.insertId);
    return res.status(201).json({
      data: formatWatchSourceWithoutIds(createdRow),
    });
  } catch (error) {
    next(error);
  }
}

async function updateMovieWatchSource(req, res, next) {
  try {
    if (!requireAdmin(req, res)) return;

    const { source, error } = await resolveTargetWatchSource(pool, req);
    if (error) {
      return res.status(error.status).json({ message: error.message });
    }
    if (!source) {
      return res.status(404).json({ message: 'Movie watch source not found' });
    }

    const current = source;
    const sourceId = current.id;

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

    const updatedRow = await fetchHydratedWatchSourceById(pool, sourceId);
    return res.status(200).json({
      data: formatWatchSourceWithoutIds(updatedRow),
    });
  } catch (error) {
    next(error);
  }
}

async function deleteMovieWatchSource(req, res, next) {
  const conn = await pool.getConnection();
  try {
    if (!requireAdmin(req, res)) return;

    const { source, error } = await resolveTargetWatchSource(conn, req);
    if (error) {
      return res.status(error.status).json({ message: error.message });
    }
    if (!source) {
      return res.status(404).json({ message: 'Movie watch source not found' });
    }

    const sourceId = source.id;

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