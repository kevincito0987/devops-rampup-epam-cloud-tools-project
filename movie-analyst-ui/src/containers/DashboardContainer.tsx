// src/containers/DashboardContainer.tsx
import { useCallback, useEffect, useMemo, useState } from 'react';
import { DashboardView } from '../components/DashboardView';
import { useTheme } from '../hooks/useTheme';
import { catalogService } from '../services/catalogService';
import type { MovieItem, MovieReview, PublicationItem } from '../types/catalog';
import {
  buildDashboardMovies,
  buildLatestPublications,
  type DashboardTab,
  type MovieSortMode,
  type NormalizedMovie,
} from '../viewModels/dashboardViewModel';

export function DashboardContainer() {
  const { isDark } = useTheme();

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
      const [moviesData, publicationsData] = await Promise.all([
        catalogService.getMovies(),
        catalogService.getPublications(),
      ]);
      setRawMovies(moviesData);
      setRawPublications(publicationsData);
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
        setSelectedMovie(fullMovie);
      } else {
        const fetchedReviews = await catalogService.getReviewsByMovieTitle(
          movie.title
        );
        if (fetchedReviews.length > 0) {
          setSelectedMovie((prev) =>
            prev
              ? {
                  ...prev,
                  reviews: fetchedReviews,
                  total_reviews: Math.max(
                    Number(prev.total_reviews ?? prev.reviews_count ?? 0),
                    fetchedReviews.length
                  ),
                }
              : prev
          );
        }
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
      onRetry={() => void loadDashboardData()}
    />
  );
}