import type { MovieItem, MovieReview, PublicationItem } from '../types/catalog';
import type {
  DashboardTab,
  MovieSortMode,
  NormalizedMovie,
} from '../viewModels/dashboardViewModel';
import { MovieDetailModalView } from './MovieDetailModalView';

interface DashboardViewProps {
  activeTab: DashboardTab;
  onTabChange: (tab: DashboardTab) => void;

  featuredMovie: NormalizedMovie | null;
  movies: NormalizedMovie[];
  publications: PublicationItem[];
  isLoading: boolean;
  error: string | null;
  isDark: boolean;

  // Filtros de películas
  movieSearch: string;
  minScore: number;
  sortMode: MovieSortMode;
  onMovieSearchChange: (value: string) => void;
  onMinScoreChange: (value: number) => void;
  onSortModeChange: (value: MovieSortMode) => void;

  // Filtro de publicaciones
  publicationSearch: string;
  onPublicationSearchChange: (value: string) => void;

  // Detalle estilo Netflix al hacer click
  selectedMovie: MovieItem | null;
  isLoadingDetail: boolean;
  detailError: string | null;
  onSelectMovie: (movie: NormalizedMovie) => void;
  onCloseMovieDetail: () => void;
  onCreateReview: (
    movie: MovieItem,
    input: { score: number; comment: string; reviewUrl?: string }
  ) => Promise<MovieReview>;
  onRetry: () => void;
}

export function DashboardView({
  activeTab,
  onTabChange,
  featuredMovie,
  movies,
  publications,
  isLoading,
  error,
  isDark,
  movieSearch,
  minScore,
  sortMode,
  onMovieSearchChange,
  onMinScoreChange,
  onSortModeChange,
  publicationSearch,
  onPublicationSearchChange,
  selectedMovie,
  isLoadingDetail,
  detailError,
  onSelectMovie,
  onCloseMovieDetail,
  onCreateReview,
  onRetry,
}: DashboardViewProps) {
  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 text-center space-y-3">
        <div
          className="inline-block w-8 h-8 border-2 border-t-transparent rounded-full animate-spin"
          style={{
            borderColor: 'var(--brand-primary)',
            borderTopColor: 'transparent',
          }}
        />
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          Cargando catálogo mejor calificado y últimas publicaciones...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-4">
        <p className="text-sm text-red-400">{error}</p>
        <button
          type="button"
          onClick={onRetry}
          className="px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer"
          style={{
            backgroundColor: 'var(--brand-primary)',
            color: isDark ? '#090b0e' : '#ffffff',
          }}
        >
          Reintentar carga
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Selector de sección principal: Películas | Publicaciones */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Secciones del dashboard"
          className="inline-flex p-1.5 rounded-2xl border w-fit gap-1.5"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'movies'}
            onClick={() => onTabChange('movies')}
            className="px-4 py-2 rounded-xl text-sm font-semibold transition cursor-pointer"
            style={{
              backgroundColor:
                activeTab === 'movies' ? 'var(--brand-primary)' : 'transparent',
              color:
                activeTab === 'movies'
                  ? isDark
                    ? '#090b0e'
                    : '#ffffff'
                  : 'var(--text-secondary)',
            }}
          >
            🎬 Películas ({movies.length})
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'publications'}
            onClick={() => onTabChange('publications')}
            className="px-4 py-2 rounded-xl text-sm font-semibold transition cursor-pointer"
            style={{
              backgroundColor:
                activeTab === 'publications'
                  ? 'var(--brand-primary)'
                  : 'transparent',
              color:
                activeTab === 'publications'
                  ? isDark
                    ? '#090b0e'
                    : '#ffffff'
                  : 'var(--text-secondary)',
            }}
          >
            📰 Publicaciones ({publications.length})
          </button>
        </div>

        <span
          className="text-xs font-mono"
          style={{ color: 'var(--text-secondary)' }}
        >
          {activeTab === 'movies'
            ? 'Ordenado por mayor puntuación · Click en un título para ver reseñas'
            : 'Ordenado desde las últimas publicaciones creadas'}
        </span>
      </div>

      {/* CONTENIDO DE PELÍCULAS */}
      {activeTab === 'movies' ? (
        <div className="space-y-10">
          {featuredMovie && (
            <section
              className="rounded-3xl border p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center shadow-xl transition-colors duration-200"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <div className="lg:col-span-8 space-y-4">
                <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold">
                  <span
                    className="px-3 py-1 rounded-full border"
                    style={{
                      backgroundColor: 'var(--bg-accent-soft)',
                      color: 'var(--brand-primary)',
                      borderColor: 'var(--border-subtle)',
                    }}
                  >
                    #1 Mejor Calificada
                  </span>
                  <span
                    className="px-3 py-1 rounded-full border"
                    style={{
                      backgroundColor: 'var(--bg-accent-soft)',
                      color: 'var(--star-rating)',
                      borderColor: 'var(--border-subtle)',
                    }}
                  >
                    ★{' '}
                    {featuredMovie.numericScore > 0
                      ? featuredMovie.numericScore
                      : 'N/A'}{' '}
                    · {featuredMovie.numericReviewsCount} reseñas
                  </span>
                  <span style={{ color: 'var(--text-secondary)' }}>
                    Estreno {featuredMovie.release_year}
                  </span>
                </div>

                <h1 className="text-3xl sm:text-5xl font-bold tracking-tight">
                  {featuredMovie.title}
                </h1>

                <p
                  className="text-sm sm:text-base max-w-2xl leading-relaxed line-clamp-3"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {featuredMovie.synopsis ||
                    'Explora la ficha completa, plataformas disponibles y reseñas de la comunidad.'}
                </p>

                <div className="pt-2 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => onSelectMovie(featuredMovie)}
                    className="px-5 py-3 rounded-xl text-sm font-semibold shadow-md transition active:scale-95 cursor-pointer"
                    style={{
                      backgroundColor: 'var(--brand-primary)',
                      color: isDark ? '#090b0e' : '#ffffff',
                    }}
                  >
                    ⓘ Ver info, reseñas y comentarios
                  </button>
                </div>
              </div>

              <div className="lg:col-span-4 flex justify-center">
                <div
                  onClick={() => onSelectMovie(featuredMovie)}
                  className="w-44 sm:w-52 aspect-[2/3] rounded-2xl border overflow-hidden shadow-lg cursor-pointer transition-transform duration-300 hover:scale-105 flex items-center justify-center"
                  style={{
                    backgroundColor: 'var(--bg-accent-soft)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  {featuredMovie.poster_url ? (
                    <img
                      src={featuredMovie.poster_url}
                      alt={featuredMovie.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-5xl">🎬</span>
                  )}
                </div>
              </div>
            </section>
          )}

          {/* Filtro y catálogo de películas */}
          <section className="space-y-5">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <span
                  className="text-xs font-semibold uppercase tracking-wider"
                  style={{ color: 'var(--brand-primary)' }}
                >
                  Catálogo Ranking
                </span>
                <h2 className="text-2xl font-bold tracking-tight">
                  Películas por puntuación ({movies.length})
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <input
                  type="search"
                  value={movieSearch}
                  onChange={(e) => onMovieSearchChange(e.target.value)}
                  placeholder="Buscar película o año..."
                  className="px-3.5 py-2 rounded-xl text-sm border outline-none"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    color: 'var(--text-primary)',
                    borderColor: 'var(--border-subtle)',
                  }}
                />

                <select
                  aria-label="Filtrar por rating mínimo"
                  value={minScore}
                  onChange={(e) => onMinScoreChange(Number(e.target.value))}
                  className="px-3 py-2 rounded-xl text-sm border outline-none cursor-pointer"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    color: 'var(--text-primary)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  <option value={0}>Todas las estrellas</option>
                  <option value={4}>★ 4.0 o más</option>
                  <option value={3}>★ 3.0 o más</option>
                  <option value={2}>★ 2.0 o más</option>
                </select>

                <select
                  aria-label="Ordenar películas"
                  value={sortMode}
                  onChange={(e) =>
                    onSortModeChange(e.target.value as MovieSortMode)
                  }
                  className="px-3 py-2 rounded-xl text-sm border outline-none cursor-pointer"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    color: 'var(--text-primary)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  <option value="top-rated">Mayor score primero</option>
                  <option value="most-reviewed">Más reseñadas</option>
                  <option value="newest">Estreno más reciente</option>
                </select>
              </div>
            </div>

            {movies.length === 0 ? (
              <div
                className="p-8 rounded-2xl border text-center text-sm"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-secondary)',
                }}
              >
                No hay películas que coincidan con el filtro actual.
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
                {movies.map((movie, index) => (
                  <article
                    key={`${movie.resolvedId ?? 'movie'}-${movie.title}-${movie.release_year}-${index}`}
                    onClick={() => onSelectMovie(movie)}
                    className="group rounded-2xl border overflow-hidden flex flex-col justify-between cursor-pointer transition-all duration-200 hover:-translate-y-1 shadow-md"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-subtle)',
                    }}
                  >
                    <div>
                      <div
                        className="relative aspect-[2/3] w-full overflow-hidden flex items-center justify-center"
                        style={{ backgroundColor: 'var(--bg-accent-soft)' }}
                      >
                        {movie.poster_url ? (
                          <img
                            src={movie.poster_url}
                            alt={movie.title}
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                        ) : (
                          <span className="text-4xl">🎞️</span>
                        )}

                        {sortMode === 'top-rated' && index < 3 && (
                          <span
                            className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md text-xs font-bold shadow"
                            style={{
                              backgroundColor: 'var(--brand-primary)',
                              color: isDark ? '#090b0e' : '#ffffff',
                            }}
                          >
                            Top #{index + 1}
                          </span>
                        )}

                        <span
                          className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-md text-xs font-bold border"
                          style={{
                            backgroundColor: 'rgba(9, 11, 14, 0.85)',
                            color: 'var(--star-rating)',
                            borderColor: 'var(--border-subtle)',
                          }}
                        >
                          ★ {movie.numericScore > 0 ? movie.numericScore : '—'}
                        </span>
                      </div>

                      <div className="p-4 space-y-1.5">
                        <div
                          className="flex items-center justify-between text-xs"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          <span>{movie.release_year}</span>
                          <span>
                            {movie.numericReviewsCount} reseña
                            {movie.numericReviewsCount === 1 ? '' : 's'}
                          </span>
                        </div>
                        <h3 className="text-base font-bold line-clamp-1 group-hover:underline">
                          {movie.title}
                        </h3>
                        <p
                          className="text-xs line-clamp-2 leading-relaxed"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          {movie.synopsis}
                        </p>
                      </div>
                    </div>

                    <div
                      className="px-4 py-2.5 border-t text-xs font-semibold flex items-center justify-between"
                      style={{
                        borderColor: 'var(--border-subtle)',
                        color: 'var(--brand-primary)',
                      }}
                    >
                      <span>Ver detalle y reviews</span>
                      <span>→</span>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      ) : (
        /* CONTENIDO DE PUBLICACIONES (últimas creadas primero + filtro propio) */
        <section className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span
                className="text-xs font-semibold uppercase tracking-wider"
                style={{ color: 'var(--brand-secondary)' }}
              >
                Medios & Crítica · Más recientes primero
              </span>
              <h2 className="text-2xl font-bold tracking-tight">
                Últimas publicaciones ({publications.length})
              </h2>
            </div>

            <input
              type="search"
              value={publicationSearch}
              onChange={(e) => onPublicationSearchChange(e.target.value)}
              placeholder="Filtrar publicaciones por nombre..."
              className="px-3.5 py-2 rounded-xl text-sm border outline-none sm:w-72"
              style={{
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--text-primary)',
                borderColor: 'var(--border-subtle)',
              }}
            />
          </div>

          {publications.length === 0 ? (
            <div
              className="p-8 rounded-2xl border text-center text-sm"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-secondary)',
              }}
            >
              No hay publicaciones que coincidan con tu búsqueda.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {publications.map((pub, idx) => (
                <article
                  key={`${pub.id ?? 'pub'}-${pub.name}-${idx}`}
                  className="p-4 rounded-2xl border flex items-center gap-4 transition-colors duration-200"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  <div
                    className="w-12 h-12 rounded-xl border overflow-hidden shrink-0 flex items-center justify-center font-bold"
                    style={{
                      backgroundColor: 'var(--bg-accent-soft)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--brand-primary)',
                    }}
                  >
                    {pub.avatar_url ? (
                      <img
                        src={pub.avatar_url}
                        alt={pub.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      pub.name.slice(0, 2).toUpperCase()
                    )}
                  </div>

                  <div className="min-w-0 flex-1 space-y-1">
                    <h3 className="text-sm font-bold truncate">{pub.name}</h3>
                    <p
                      className="text-xs"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {pub.created_at
                        ? `Publicada el ${new Date(pub.created_at).toLocaleDateString('es-CO')}`
                        : `Publicación #${idx + 1}`}
                    </p>
                    {pub.website_url && (
                      <a
                        href={pub.website_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-block text-xs font-medium hover:underline truncate max-w-full"
                        style={{ color: 'var(--brand-primary)' }}
                      >
                        Visitar sitio ↗
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Modal estilo Netflix para detalle, fuentes y reviews de la película */}
      <MovieDetailModalView
        movie={selectedMovie}
        isLoading={isLoadingDetail}
        error={detailError}
        isDark={isDark}
        onClose={onCloseMovieDetail}
        onCreateReview={onCreateReview}
      />
    </div>
  );
}