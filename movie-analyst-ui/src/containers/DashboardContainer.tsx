// src/containers/DashboardContainer.tsx
import { useCallback, useEffect, useMemo, useState } from 'react';
import { DashboardView } from '../components/DashboardView';
import { useTheme } from '../hooks/useTheme';
import { apiClient } from '../services/apiClient';
import { catalogService } from '../services/catalogService';
import type {
  AuthenticatedUserIdentity,
  MovieItem,
  MovieReview,
  MovieWatchSource,
  PublicationItem,
  PublicationUpsertPayload,
} from '../types/catalog';
import {
  buildDashboardMovies,
  buildLatestPublications,
  type DashboardTab,
  type MovieSortMode,
  type NormalizedMovie,
} from '../viewModels/dashboardViewModel';

function extractIdentityFromRecord(
  record: Record<string, unknown>
): AuthenticatedUserIdentity | null {
  const nested =
    record.user && typeof record.user === 'object'
      ? (record.user as Record<string, unknown>)
      : record.data && typeof record.data === 'object'
        ? (record.data as Record<string, unknown>)
        : null;

  const source = nested ?? record;
  const email =
    (source.email as string | undefined) ??
    (record.email as string | undefined) ??
    null;
  const displayName =
    (source.display_name as string | undefined) ??
    (source.displayName as string | undefined) ??
    (source.name as string | undefined) ??
    (source.full_name as string | undefined) ??
    (record.display_name as string | undefined) ??
    (record.name as string | undefined) ??
    null;

  if (email || displayName) {
    return { email, displayName };
  }
  return null;
}

async function fetchAuthenticatedUserMe(): Promise<AuthenticatedUserIdentity | null> {
  try {
    const { data } = await apiClient.get('/api/users/me');
    if (data && typeof data === 'object') {
      return extractIdentityFromRecord(data as Record<string, unknown>);
    }
  } catch {
    // Si falla o no hay sesión activa, retornar null
  }
  return null;
}

async function fetchWatchSourcesFallback(
  movieTitle: string,
  movieId?: number | string
): Promise<MovieWatchSource[]> {
  try {
    const { data } = await apiClient.get('/api/movie-watch-sources', {
      params: { movie_title: movieTitle, movie_id: movieId },
    });
    if (Array.isArray(data)) return data as MovieWatchSource[];
    if (Array.isArray(data?.data)) return data.data as MovieWatchSource[];
    if (Array.isArray(data?.watch_sources)) {
      return data.watch_sources as MovieWatchSource[];
    }
  } catch {
    // Si no devuelve fuentes o falla, se deja vacío sin romper el detalle
  }
  return [];
}

export function DashboardContainer() {
  const { isDark } = useTheme();
  const [currentUser, setCurrentUser] =
    useState<AuthenticatedUserIdentity | null>(null);
  const [sessionCreatedNames, setSessionCreatedNames] = useState<string[]>([]);

  const [activeTab, setActiveTab] = useState<DashboardTab>('movies');
  const [rawMovies, setRawMovies] = useState<MovieItem[]>([]);
  const [rawPublications, setRawPublications] = useState<PublicationItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Estados de filtros independientes
  const [movieSearch, setMovieSearch] = useState('');
  const [minScore, setMinScore] = useState(0);
  const [sortMode, setSortMode] = useState<MovieSortMode>('top-rated');
  const [publicationSearch, setPublicationSearch] = useState('');

  // Estados del modal estilo Netflix al hacer click en una película
  const [selectedMovie, setSelectedMovie] = useState<MovieItem | null>(null);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);

  const loadDashboardData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [moviesData, publicationsData, meUser] = await Promise.all([
        catalogService.getMovies(),
        catalogService.getPublications(),
        fetchAuthenticatedUserMe(),
      ]);
      setRawMovies(moviesData);
      setRawPublications(publicationsData);
      if (meUser) {
        setCurrentUser(meUser);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Error cargando el dashboard.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDashboardData();
  }, [loadDashboardData]);

  // Refresca /api/users/me al abrir la pestaña de Publicaciones por si inició sesión o cambió de cuenta
  useEffect(() => {
    if (activeTab === 'publications') {
      void fetchAuthenticatedUserMe().then((meUser) => {
        if (meUser) setCurrentUser(meUser);
      });
    }
  }, [activeTab]);

  const filteredMovies = useMemo(
    () => buildDashboardMovies(rawMovies, movieSearch, minScore, sortMode),
    [rawMovies, movieSearch, minScore, sortMode]
  );

  const latestPublications = useMemo(
    () => buildLatestPublications(rawPublications, publicationSearch),
    [rawPublications, publicationSearch]
  );

  const featuredMovie = filteredMovies[0] ?? null;

  const handleSelectMovie = async (movie: NormalizedMovie) => {
    setIsLoadingDetail(true);
    setDetailError(null);
    setSelectedMovie(movie);

    try {
      if (movie.resolvedId) {
        const fullMovie = await catalogService.getMovieById(movie.resolvedId);
        let mergedSources = fullMovie.watch_sources ?? [];

        if (mergedSources.length === 0) {
          mergedSources = await fetchWatchSourcesFallback(
            movie.title,
            movie.resolvedId
          );
        }

        setSelectedMovie({
          ...fullMovie,
          watch_sources: mergedSources,
        });
      } else {
        const [fetchedReviews, fallbackSources] = await Promise.all([
          catalogService.getReviewsByMovieTitle(movie.title),
          (movie.watch_sources ?? []).length === 0
            ? fetchWatchSourcesFallback(movie.title)
            : Promise.resolve(movie.watch_sources ?? []),
        ]);

        setSelectedMovie((prev) =>
          prev
            ? {
                ...prev,
                watch_sources:
                  fallbackSources.length > 0
                    ? fallbackSources
                    : prev.watch_sources ?? [],
                reviews:
                  fetchedReviews.length > 0
                    ? fetchedReviews
                    : prev.reviews ?? [],
                total_reviews: Math.max(
                  Number(prev.total_reviews ?? prev.reviews_count ?? 0),
                  fetchedReviews.length
                ),
              }
            : prev
        );
      }
    } catch (err) {
      setDetailError(
        err instanceof Error
          ? err.message
          : 'No se pudo cargar la información de la película.'
      );
    } finally {
      setIsLoadingDetail(false);
    }
  };

  const handleCloseMovieDetail = () => {
    setSelectedMovie(null);
    setDetailError(null);
  };

  const handleCreateReview = async (
    targetMovie: MovieItem,
    input: { score: number; comment: string; reviewUrl?: string }
  ): Promise<MovieReview> => {
    const created = await catalogService.createReview({
      movie_id: targetMovie.id ?? targetMovie.movie_id,
      movie_title: targetMovie.title,
      score: input.score,
      comment: input.comment,
      review_url: input.reviewUrl ?? null,
    });

    setSelectedMovie((prev) => {
      if (!prev) return prev;
      const nextReviews = [created, ...(prev.reviews ?? [])];
      const avg =
        nextReviews.length > 0
          ? Number(
              (
                nextReviews.reduce((acc, r) => acc + Number(r.score || 0), 0) /
                nextReviews.length
              ).toFixed(1)
            )
          : prev.avg_score;

      return {
        ...prev,
        avg_score: avg,
        total_reviews: nextReviews.length,
        reviews: nextReviews,
      };
    });

    setRawMovies((prevMovies) =>
      prevMovies.map((m) => {
        const sameMovie =
          (targetMovie.id && m.id === targetMovie.id) ||
          m.title === targetMovie.title;
        if (!sameMovie) return m;

        const prevCount = Number(m.total_reviews ?? m.reviews_count ?? 0);
        const prevAvg = Number(m.avg_score ?? m.average_score ?? 0);
        const nextCount = prevCount + 1;
        const nextAvg =
          nextCount > 0
            ? Number(((prevAvg * prevCount + input.score) / nextCount).toFixed(1))
            : input.score;

        return {
          ...m,
          avg_score: nextAvg,
          total_reviews: nextCount,
        };
      })
    );

    return created;
  };

  const handleCreatePublication = async (
    payload: PublicationUpsertPayload
  ): Promise<PublicationItem> => {
    const created = await catalogService.createPublication(payload);
    const meUser = currentUser ?? (await fetchAuthenticatedUserMe());
    if (meUser) setCurrentUser(meUser);

    const resolvedCreatorName =
      created.creator?.display_name ??
      created.creator_name ??
      meUser?.displayName ??
      undefined;
    const resolvedCreatorEmail =
      created.creator?.email ?? meUser?.email ?? undefined;

    setSessionCreatedNames((prev) => [created.name, ...prev]);

    const enrichedCreated: PublicationItem = {
      ...created,
      creator_name: resolvedCreatorName,
      creator: {
        ...created.creator,
        display_name: resolvedCreatorName,
        email: resolvedCreatorEmail,
      },
    };

    setRawPublications((prev) => [enrichedCreated, ...prev]);
    return enrichedCreated;
  };

  const handleUpdatePublication = async (
    identifier: string,
    originalName: string,
    payload: PublicationUpsertPayload
  ): Promise<PublicationItem> => {
    const updated = await catalogService.updatePublication(
      identifier,
      payload,
      true
    );
    if (updated.name && updated.name !== originalName) {
      setSessionCreatedNames((prev) =>
        prev.map((n) => (n === originalName ? updated.name : n))
      );
    }
    setRawPublications((prev) =>
      prev.map((pub) =>
        pub.name === originalName ? { ...pub, ...updated } : pub
      )
    );
    return updated;
  };

  const handleDeletePublication = async (
    identifier: string,
    publicationName: string
  ): Promise<void> => {
    await catalogService.deletePublication(identifier);
    setSessionCreatedNames((prev) =>
      prev.filter((n) => n !== publicationName)
    );
    setRawPublications((prev) =>
      prev.filter((pub) => pub.name !== publicationName)
    );
  };

  return (
    <DashboardView
      activeTab={activeTab}
      onTabChange={setActiveTab}
      featuredMovie={featuredMovie}
      movies={filteredMovies}
      publications={latestPublications}
      isLoading={isLoading}
      error={error}
      isDark={isDark}
      currentUser={currentUser}
      sessionCreatedNames={sessionCreatedNames}
      movieSearch={movieSearch}
      minScore={minScore}
      sortMode={sortMode}
      onMovieSearchChange={setMovieSearch}
      onMinScoreChange={setMinScore}
      onSortModeChange={setSortMode}
      publicationSearch={publicationSearch}
      onPublicationSearchChange={setPublicationSearch}
      selectedMovie={selectedMovie}
      isLoadingDetail={isLoadingDetail}
      detailError={detailError}
      onSelectMovie={handleSelectMovie}
      onCloseMovieDetail={handleCloseMovieDetail}
      onCreateReview={handleCreateReview}
      onCreatePublication={handleCreatePublication}
      onUpdatePublication={handleUpdatePublication}
      onDeletePublication={handleDeletePublication}
      onRetry={() => void loadDashboardData()}
    />
  );
}