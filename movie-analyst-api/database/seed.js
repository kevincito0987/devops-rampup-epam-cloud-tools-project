require('dotenv').config();
const bcrypt = require('bcrypt');
const { pool } = require('../config/db');

const SALT_ROUNDS = 10;
const TMDB_API_KEY = process.env.TMDB_API_KEY || '';
const TMDB_LANGUAGE = process.env.TMDB_LANGUAGE || 'es-CO';
const TMDB_MAX_PAGES = Math.max(1, Number(process.env.TMDB_MAX_PAGES || 3));
const TMDB_REVIEWS_LIMIT = Math.max(0, Number(process.env.TMDB_REVIEWS_LIMIT || 15));

const GUARDIAN_API_KEY = process.env.GUARDIAN_API_KEY || '';
const GUARDIAN_ARTICLES_LIMIT = Math.max(0, Number(process.env.GUARDIAN_ARTICLES_LIMIT || 15));

function hashPassword(plain) {
  return bcrypt.hashSync(plain, SALT_ROUNDS);
}

function extractReleaseYear(releaseDate) {
  if (!releaseDate || typeof releaseDate !== 'string') return null;
  const year = Number(releaseDate.slice(0, 4));
  return Number.isInteger(year) && year >= 1888 && year <= 2100 ? year : null;
}

function toCinecalidadSlug(title, fallbackTitle = '') {
  const base = String(title || fallbackTitle || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base || 'pelicula';
}

function buildCinecalidadWatchUrl(title, originalTitle = '') {
  const slug = toCinecalidadSlug(title || originalTitle);
  return `https://www.cinecalidad.am/ver-pelicula/${slug}-online-gratis-en-cinecalidad/`;
}

function normalizeScore0To100(rawRating, fallbackVoteAverage = 7.5) {
  if (typeof rawRating === 'number' && !Number.isNaN(rawRating) && rawRating > 0) {
    const scaled = rawRating <= 10 ? rawRating * 10 : rawRating;
    return Math.max(0, Math.min(100, Math.round(scaled)));
  }
  if (typeof fallbackVoteAverage === 'number' && !Number.isNaN(fallbackVoteAverage) && fallbackVoteAverage > 0) {
    const scaled = fallbackVoteAverage <= 10 ? fallbackVoteAverage * 10 : fallbackVoteAverage;
    return Math.max(0, Math.min(100, Math.round(scaled)));
  }
  return 75;
}

async function getOrCreateUser(conn, { email, password, displayName, role, isActive = true }) {
  const normalizedEmail = email.trim().toLowerCase();
  const [rows] = await conn.query('SELECT id FROM users WHERE email = ? LIMIT 1', [normalizedEmail]);
  if (rows.length > 0) return rows[0].id;

  const [res] = await conn.query(
    `INSERT INTO users (email, password_hash, display_name, role, is_active)
     VALUES (?, ?, ?, ?, ?)`,
    [normalizedEmail, hashPassword(password), displayName, role, isActive]
  );
  return res.insertId;
}

async function getOrCreatePublication(conn, { name, websiteUrl, avatarUrl, createdBy }, cacheMap) {
  const cacheKey = name.trim().toLowerCase();
  if (cacheMap && cacheMap.has(cacheKey)) return cacheMap.get(cacheKey);

  const [rows] = await conn.query('SELECT id FROM publications WHERE name = ? LIMIT 1', [name]);
  if (rows.length > 0) {
    if (cacheMap) cacheMap.set(cacheKey, rows[0].id);
    return rows[0].id;
  }

  const [res] = await conn.query(
    `INSERT INTO publications (name, website_url, avatar_url, created_by)
     VALUES (?, ?, ?, ?)`,
    [name, websiteUrl, avatarUrl, createdBy]
  );
  if (cacheMap) cacheMap.set(cacheKey, res.insertId);
  return res.insertId;
}

async function getOrCreateReviewer(conn, { publicationId, name, avatarUrl }, cacheMap) {
  const cleanName = String(name || 'Editorial Staff').trim().slice(0, 255);
  const cacheKey = `${publicationId}::${cleanName.toLowerCase()}`;
  if (cacheMap && cacheMap.has(cacheKey)) return cacheMap.get(cacheKey);

  const [rows] = await conn.query(
    'SELECT id FROM reviewers WHERE publication_id = ? AND name = ? LIMIT 1',
    [publicationId, cleanName]
  );
  if (rows.length > 0) {
    if (cacheMap) cacheMap.set(cacheKey, rows[0].id);
    return rows[0].id;
  }

  const [res] = await conn.query(
    `INSERT INTO reviewers (publication_id, name, avatar_url)
     VALUES (?, ?, ?)`,
    [publicationId, cleanName, avatarUrl || null]
  );
  if (cacheMap) cacheMap.set(cacheKey, res.insertId);
  return res.insertId;
}

async function getOrCreateMovie(conn, { title, releaseYear, synopsis, posterUrl, createdBy }, cacheMap) {
  const cacheKey = `${title.trim().toLowerCase()}::${releaseYear}`;
  if (cacheMap && cacheMap.has(cacheKey)) return cacheMap.get(cacheKey);

  const [rows] = await conn.query(
    'SELECT id FROM movies WHERE title = ? AND release_year = ? LIMIT 1',
    [title, releaseYear]
  );
  if (rows.length > 0) {
    if (cacheMap) cacheMap.set(cacheKey, rows[0].id);
    return rows[0].id;
  }

  const [res] = await conn.query(
    `INSERT INTO movies (title, release_year, synopsis, poster_url, created_by)
     VALUES (?, ?, ?, ?, ?)`,
    [title, releaseYear, synopsis, posterUrl, createdBy]
  );
  if (cacheMap) cacheMap.set(cacheKey, res.insertId);
  return res.insertId;
}

async function getOrCreateWatchSource(conn, { movieId, sourceType, providerName, watchUrl, createdBy }, seenSourceSet) {
  const dedupeKey = `${movieId}::${String(providerName).trim().toLowerCase()}::${String(watchUrl).trim().toLowerCase()}`;
  if (seenSourceSet && seenSourceSet.has(dedupeKey)) return null;

  const [rows] = await conn.query(
    'SELECT id FROM movie_watch_sources WHERE movie_id = ? AND provider_name = ? AND watch_url = ? LIMIT 1',
    [movieId, providerName, watchUrl]
  );
  if (rows.length > 0) {
    if (seenSourceSet) seenSourceSet.add(dedupeKey);
    return rows[0].id;
  }

  const [res] = await conn.query(
    `INSERT INTO movie_watch_sources (movie_id, source_type, provider_name, watch_url, created_by)
     VALUES (?, ?, ?, ?, ?)`,
    [movieId, sourceType, providerName, watchUrl, createdBy]
  );
  if (seenSourceSet) seenSourceSet.add(dedupeKey);
  return res.insertId;
}

async function seedWatchSourcesForMovie(
  conn,
  { movieId, localizedTitle, originalTitle, createdBy },
  seenSourceSet
) {
  const cleanOriginal = String(originalTitle || localizedTitle || '').trim();
  const cleanLocalized = String(localizedTitle || originalTitle || '').trim();
  const originalSlug = toCinecalidadSlug(cleanOriginal);
  const localizedSlug = toCinecalidadSlug(cleanLocalized);

  const candidates = [];

  if (cleanOriginal) {
    candidates.push({
      providerName:
        originalSlug !== localizedSlug
          ? 'Cinecalidad (Título original)'
          : 'Cinecalidad',
      watchUrl: buildCinecalidadWatchUrl(cleanOriginal),
    });
  }

  if (cleanLocalized && localizedSlug !== originalSlug) {
    candidates.push({
      providerName: 'Cinecalidad (Español)',
      watchUrl: buildCinecalidadWatchUrl(cleanLocalized),
    });
  }

  let createdCount = 0;
  for (const item of candidates) {
    const id = await getOrCreateWatchSource(
      conn,
      {
        movieId,
        sourceType: 'streaming_site',
        providerName: item.providerName,
        watchUrl: item.watchUrl,
        createdBy,
      },
      seenSourceSet
    );
    if (id) createdCount += 1;
  }

  return createdCount;
}

async function getOrCreateReview(conn, { movieId, reviewerId, score, reviewUrl, comment, createdBy }, seenPairSet) {
  const pairKey = `${movieId}::${reviewerId}`;
  if (seenPairSet && seenPairSet.has(pairKey)) return null;

  const [rows] = await conn.query(
    'SELECT id FROM reviews WHERE movie_id = ? AND reviewer_id = ? LIMIT 1',
    [movieId, reviewerId]
  );
  if (rows.length > 0) {
    if (seenPairSet) seenPairSet.add(pairKey);
    return rows[0].id;
  }

  const [res] = await conn.query(
    `INSERT INTO reviews (movie_id, reviewer_id, score, review_url, comment, created_by)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [movieId, reviewerId, score, reviewUrl, comment, createdBy]
  );
  if (seenPairSet) seenPairSet.add(pairKey);
  return res.insertId;
}

async function fetchTmdbDiscoverMovies(maxPages = 3) {
  if (!TMDB_API_KEY) return [];

  const allMovies = [];
  for (let page = 1; page <= maxPages; page += 1) {
    const url =
      `https://api.themoviedb.org/3/discover/movie` +
      `?api_key=${encodeURIComponent(TMDB_API_KEY)}` +
      `&include_adult=false` +
      `&language=${encodeURIComponent(TMDB_LANGUAGE)}` +
      `&page=${page}` +
      `&sort_by=popularity.desc`;

    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`TMDB discover page ${page} falló con status ${res.status}`);
    }

    const payload = await res.json();
    const pageResults = Array.isArray(payload.results) ? payload.results : [];
    allMovies.push(...pageResults);

    if (payload.total_pages && page >= payload.total_pages) {
      break;
    }
  }

  return allMovies;
}

async function fetchTmdbMovieReviews(tmdbMovieId) {
  if (!TMDB_API_KEY || !tmdbMovieId) return [];

  const url =
    `https://api.themoviedb.org/3/movie/${encodeURIComponent(tmdbMovieId)}/reviews` +
    `?api_key=${encodeURIComponent(TMDB_API_KEY)}&page=1`;

  const res = await fetch(url);
  if (!res.ok) return [];

  const payload = await res.json();
  return Array.isArray(payload.results) ? payload.results : [];
}

async function fetchGuardianFilmArticles(limit = 15) {
  if (!GUARDIAN_API_KEY || limit <= 0) return [];

  const pageSize = Math.min(50, Math.max(1, limit));
  const url =
    `https://content.guardianapis.com/search` +
    `?api-key=${encodeURIComponent(GUARDIAN_API_KEY)}` +
    `&section=film` +
    `&page-size=${pageSize}` +
    `&show-fields=headline,byline,trailText,shortUrl`;

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`The Guardian API falló con status ${res.status}`);
  }

  const payload = await res.json();
  return Array.isArray(payload.response?.results) ? payload.response.results : [];
}

async function runSeed() {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const publicationCache = new Map();
    const reviewerCache = new Map();
    const movieCache = new Map();
    const seenWatchSources = new Set();
    const seenReviewPairs = new Set();

    // 1. Admin
    const adminId = await getOrCreateUser(conn, {
      email: 'kevin.admin@movieanalyst.local',
      password: 'ChangeMeAdmin123!',
      displayName: 'Kevin',
      role: 'admin',
      isActive: true,
    });

    // 2. Analyst
    const analystId = await getOrCreateUser(conn, {
      email: 'elena.analyst@movieanalyst.local',
      password: 'ChangeMeAnalyst123!',
      displayName: 'Elena Rojas',
      role: 'analyst',
      isActive: true,
    });

    // 3. Standard User
    await getOrCreateUser(conn, {
      email: 'carlos.user@movieanalyst.local',
      password: 'ChangeMeUser123!',
      displayName: 'Carlos Mendez',
      role: 'user',
      isActive: true,
    });

    const cineRadarId = await getOrCreatePublication(
      conn,
      {
        name: 'CineRadar',
        websiteUrl: 'https://cineradar.example.com',
        avatarUrl: 'https://cineradar.example.com/assets/avatar.png',
        createdBy: analystId,
      },
      publicationCache
    );

    const elenaId = await getOrCreateReviewer(
      conn,
      {
        publicationId: cineRadarId,
        name: 'Elena Rojas',
        avatarUrl: 'https://cineradar.example.com/assets/reviewers/elena-rojas.png',
      },
      reviewerCache
    );

    const duneId = await getOrCreateMovie(
      conn,
      {
        title: 'Dune: Part Two',
        releaseYear: 2024,
        synopsis:
          'Paul Atreides se une a Chani y a los Fremen mientras busca venganza contra los conspiradores que destruyeron a su familia.',
        posterUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRylJUeDX0A3szgi45w98Mu_lnGQ20a5PErFHJsrPV9CA&s=10',
        createdBy: adminId,
      },
      movieCache
    );

    await seedWatchSourcesForMovie(
      conn,
      {
        movieId: duneId,
        localizedTitle: 'Dune: Part Two',
        originalTitle: 'Dune: Part Two',
        createdBy: adminId,
      },
      seenWatchSources
    );

    await getOrCreateReview(
      conn,
      {
        movieId: duneId,
        reviewerId: elenaId,
        score: 92,
        reviewUrl: 'https://cineradar.example.com/reviews/dune-part-two',
        comment: 'Escala épica, diseño sonoro sobresaliente y dirección sólida.',
        createdBy: analystId,
      },
      seenReviewPairs
    );

    let importedMoviesCount = 0;
    let importedWatchSourcesCount = 0;
    let importedTmdbReviewsCount = 0;
    const seededMoviesList = [];

    if (TMDB_API_KEY) {
      const tmdbPublicationId = await getOrCreatePublication(
        conn,
        {
          name: 'TMDB',
          websiteUrl: 'https://www.themoviedb.org',
          avatarUrl: 'https://www.themoviedb.org/assets/2/v4/logos/v2/blue_short-8e7b30f73a4020692ccca9c88bafe5dcb6f8a62a4c6bc55cd9ba82bb2cd95f6c.svg',
          createdBy: analystId,
        },
        publicationCache
      );

      const tmdbMovies = await fetchTmdbDiscoverMovies(TMDB_MAX_PAGES);

      for (const item of tmdbMovies) {
        const title = String(item.title || item.original_title || '').trim().slice(0, 250);
        const releaseYear = extractReleaseYear(item.release_date);
        if (!title || !releaseYear) continue;

        const movieId = await getOrCreateMovie(
          conn,
          {
            title,
            releaseYear,
            synopsis: item.overview && item.overview.trim() ? item.overview.trim() : null,
            posterUrl: item.poster_path
              ? `https://image.tmdb.org/t/p/w500${item.poster_path}`
              : null,
            createdBy: adminId,
          },
          movieCache
        );

        const createdSources = await seedWatchSourcesForMovie(
          conn,
          {
            movieId,
            localizedTitle: title,
            originalTitle: item.original_title,
            createdBy: adminId,
          },
          seenWatchSources
        );
        importedWatchSourcesCount += createdSources;

        importedMoviesCount += 1;
        seededMoviesList.push({
          movieId,
          tmdbId: item.id,
          title,
          releaseYear,
          voteAverage: item.vote_average,
        });
      }

      // Reseñas de TMDB para un subconjunto controlado de películas
      const targetMoviesForReviews = seededMoviesList.slice(0, TMDB_REVIEWS_LIMIT);
      for (const m of targetMoviesForReviews) {
        const reviews = await fetchTmdbMovieReviews(m.tmdbId);
        for (const rev of reviews.slice(0, 2)) {
          const authorName = String(rev.author || rev.author_details?.username || 'TMDB Reviewer')
            .trim()
            .slice(0, 255);
          const rawAvatar = rev.author_details?.avatar_path || null;
          const avatarUrl = rawAvatar
            ? rawAvatar.startsWith('http')
              ? rawAvatar
              : `https://image.tmdb.org/t/p/w185${rawAvatar}`
            : null;

          const reviewerId = await getOrCreateReviewer(
            conn,
            {
              publicationId: tmdbPublicationId,
              name: authorName,
              avatarUrl,
            },
            reviewerCache
          );

          const score = normalizeScore0To100(rev.author_details?.rating, m.voteAverage);
          const comment = String(rev.content || '').trim().slice(0, 2000);
          if (!comment) continue;

          const createdId = await getOrCreateReview(
            conn,
            {
              movieId: m.movieId,
              reviewerId,
              score,
              reviewUrl: rev.url || `https://www.themoviedb.org/movie/${m.tmdbId}`,
              comment,
              createdBy: analystId,
            },
            seenReviewPairs
          );
          if (createdId) importedTmdbReviewsCount += 1;
        }
      }
    }

    let importedGuardianCount = 0;
    if (GUARDIAN_API_KEY && seededMoviesList.length > 0) {
      const guardianPublicationId = await getOrCreatePublication(
        conn,
        {
          name: 'The Guardian',
          websiteUrl: 'https://www.theguardian.com/film',
          avatarUrl: 'https://assets.guim.co.uk/images/guardian-logo-rss.c45bae1b.png',
          createdBy: analystId,
        },
        publicationCache
      );

      const articles = await fetchGuardianFilmArticles(GUARDIAN_ARTICLES_LIMIT);
      for (let i = 0; i < articles.length; i += 1) {
        const art = articles[i];
        const fields = art.fields || {};
        const headline = String(fields.headline || art.webTitle || '').trim();
        const trailText = String(fields.trailText || '').trim();
        const bylineRaw = String(fields.byline || 'The Guardian Film Desk').trim();
        const reviewerName = bylineRaw.replace(/^by\s+/i, '').trim() || 'The Guardian Film Desk';
        const reviewUrl = fields.shortUrl || art.webUrl || 'https://www.theguardian.com/film';

        const comment = [headline, trailText].filter(Boolean).join(' — ').slice(0, 2000);
        if (!comment) continue;

        const targetMovie = seededMoviesList[i % seededMoviesList.length];
        const reviewerId = await getOrCreateReviewer(
          conn,
          {
            publicationId: guardianPublicationId,
            name: reviewerName,
            avatarUrl: null,
          },
          reviewerCache
        );

        const createdId = await getOrCreateReview(
          conn,
          {
            movieId: targetMovie.movieId,
            reviewerId,
            score: normalizeScore0To100(null, targetMovie.voteAverage),
            reviewUrl,
            comment,
            createdBy: analystId,
          },
          seenReviewPairs
        );
        if (createdId) importedGuardianCount += 1;
      }
    }

    await conn.commit();
    console.log(
      `Seed 3FN completado: ${importedMoviesCount} películas TMDB, ${importedWatchSourcesCount} fuentes, ${importedTmdbReviewsCount} reseñas TMDB, ${importedGuardianCount} artículos The Guardian.`
    );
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