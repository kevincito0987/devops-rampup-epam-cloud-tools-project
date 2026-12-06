// src/containers/DashboardContainer.tsx
import { useCallback, useEffect, useMemo, useState } from 'react';
import { DashboardView } from '../components/DashboardView';
import { useTheme } from '../hooks/useTheme';
import { catalogService } from '../services/catalogService';
import type { MovieItem, PublicationItem } from '../types/catalog';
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
    try {
      if (movie.resolvedId) {
        const fullMovie = await catalogService.getMovieById(movie.resolvedId);
        setSelectedMovie(fullMovie);
      } else {
        // Como el backend omite IDs, abrimos la info disponible sin provocar 400
        setSelectedMovie(movie);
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
      onRetry={() => void loadDashboardData()}
    />
  );
}