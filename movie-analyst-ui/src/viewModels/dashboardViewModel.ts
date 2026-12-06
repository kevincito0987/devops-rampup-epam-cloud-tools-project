import type { MovieItem, PublicationItem } from '../types/catalog';

export type MovieSortMode = 'top-rated' | 'newest' | 'most-reviewed';
export type DashboardTab = 'movies' | 'publications';

export interface NormalizedMovie extends MovieItem {
  resolvedId: number | null;
  numericScore: number;
  numericReviewsCount: number;
}

export function resolveMovieId(movie: MovieItem): number | null {
  const candidate = movie.id ?? movie.movie_id;
  if (candidate === undefined || candidate === null) return null;
  const parsed = Number(candidate);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}

export function getMovieScore(movie: MovieItem): number {
  const raw = movie.average_score ?? movie.avg_score ?? movie.rating;
  if (raw !== undefined && raw !== null && raw !== '') {
    const parsed = Number(raw);
    if (!Number.isNaN(parsed)) return Number(parsed.toFixed(1));
  }
  if (Array.isArray(movie.reviews) && movie.reviews.length > 0) {
    const sum = movie.reviews.reduce(
      (acc, r) => acc + Number(r.score || 0),
      0
    );
    return Number((sum / movie.reviews.length).toFixed(1));
  }
  return 0;
}

export function getMovieReviewsCount(movie: MovieItem): number {
  const raw = movie.total_reviews ?? movie.reviews_count;
  if (raw !== undefined && raw !== null && raw !== '') {
    const parsed = Number(raw);
    if (!Number.isNaN(parsed)) return parsed;
  }
  return Array.isArray(movie.reviews) ? movie.reviews.length : 0;
}

export function buildDashboardMovies(
  movies: MovieItem[],
  searchQuery: string,
  minScore: number,
  sortMode: MovieSortMode
): NormalizedMovie[] {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const enriched: NormalizedMovie[] = movies.map((m) => ({
    ...m,
    resolvedId: resolveMovieId(m),
    numericScore: getMovieScore(m),
    numericReviewsCount: getMovieReviewsCount(m),
  }));

  const filtered = enriched.filter((movie) => {
    const matchesScore = movie.numericScore >= minScore;
    if (!matchesScore) return false;

    if (!normalizedQuery) return true;
    const inTitle = movie.title.toLowerCase().includes(normalizedQuery);
    const inSynopsis = (movie.synopsis ?? '')
      .toLowerCase()
      .includes(normalizedQuery);
    const inYear = String(movie.release_year ?? '').includes(normalizedQuery);
    return inTitle || inSynopsis || inYear;
  });

  return [...filtered].sort((a, b) => {
    if (sortMode === 'newest') {
      return (
        (b.release_year ?? 0) - (a.release_year ?? 0) ||
        (b.resolvedId ?? 0) - (a.resolvedId ?? 0)
      );
    }
    if (sortMode === 'most-reviewed') {
      return (
        b.numericReviewsCount - a.numericReviewsCount ||
        b.numericScore - a.numericScore
      );
    }
    // 'top-rated' por defecto: mayor score primero
    return (
      b.numericScore - a.numericScore ||
      b.numericReviewsCount - a.numericReviewsCount ||
      (b.resolvedId ?? 0) - (a.resolvedId ?? 0)
    );
  });
}

export function buildLatestPublications(
  publications: PublicationItem[],
  searchQuery: string
): PublicationItem[] {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filtered = publications.filter((pub) => {
    if (!normalizedQuery) return true;
    const creatorName =
      pub.creator?.display_name ?? pub.creator_name ?? '';
    const creatorRole = pub.creator?.role ?? '';
    const creatorEmail = pub.creator?.email ?? '';

    return (
      pub.name.toLowerCase().includes(normalizedQuery) ||
      (pub.website_url ?? '').toLowerCase().includes(normalizedQuery) ||
      creatorName.toLowerCase().includes(normalizedQuery) ||
      creatorRole.toLowerCase().includes(normalizedQuery) ||
      creatorEmail.toLowerCase().includes(normalizedQuery)
    );
  });

  // Ordenadas desde las últimas creadas (created_at descendente, luego id descendente)
  return [...filtered].sort((a, b) => {
    const dateA = a.created_at ? new Date(a.created_at).getTime() : 0;
    const dateB = b.created_at ? new Date(b.created_at).getTime() : 0;
    if (dateB !== dateA) return dateB - dateA;
    return (b.id ?? 0) - (a.id ?? 0);
  });
}