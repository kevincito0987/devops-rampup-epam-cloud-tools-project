import type { MovieItem } from '../types/catalog';
import { getMovieScore } from '../viewModels/dashboardViewModel';

interface MovieDetailModalViewProps {
  movie: MovieItem | null;
  isLoading: boolean;
  error: string | null;
  isDark: boolean;
  onClose: () => void;
}

export function MovieDetailModalView({
  movie,
  isLoading,
  error,
  isDark,
  onClose,
}: MovieDetailModalViewProps) {
  if (!movie && !isLoading && !error) return null;

  const score = movie ? getMovieScore(movie) : 0;
  const reviews = movie?.reviews ?? [];
  const watchSources = movie?.watch_sources ?? [];

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl rounded-2xl border shadow-2xl overflow-hidden my-8 transition-colors duration-200"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
          color: 'var(--text-primary)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabecera estilo Netflix Hero */}
        <div
          className="relative p-6 sm:p-8 border-b flex flex-col sm:flex-row gap-6 items-start"
          style={{
            backgroundColor: 'var(--bg-accent-soft)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar detalle"
            className="absolute top-4 right-4 w-9 h-9 rounded-full border flex items-center justify-center text-sm font-bold cursor-pointer"
            style={{
              backgroundColor: 'var(--bg-surface)',
              color: 'var(--text-primary)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            ✕
          </button>

          {isLoading ? (
            <div className="py-12 w-full text-center text-sm" style={{ color: 'var(--text-secondary)' }}>
              Cargando ficha completa de la película...
            </div>
          ) : error ? (
            <div className="py-8 w-full text-center text-sm text-red-400">
              {error}
            </div>
          ) : (
            movie && (
              <>
                <div
                  className="w-32 sm:w-40 aspect-[2/3] rounded-xl border overflow-hidden shrink-0 flex items-center justify-center"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  {movie.poster_url ? (
                    <img
                      src={movie.poster_url}
                      alt={movie.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-3xl">🎬</span>
                  )}
                </div>

                <div className="flex-1 space-y-3 pr-8">
                  <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold">
                    <span
                      className="px-2.5 py-1 rounded-md border"
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        color: 'var(--brand-primary)',
                        borderColor: 'var(--border-subtle)',
                      }}
                    >
                      {movie.release_year}
                    </span>
                    <span
                      className="px-2.5 py-1 rounded-md border"
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        color: 'var(--star-rating)',
                        borderColor: 'var(--border-subtle)',
                      }}
                    >
                      ★ {score > 0 ? `${score} / 5` : 'Sin calificar'}
                    </span>
                    <span style={{ color: 'var(--text-secondary)' }}>
                      {reviews.length} reseña{reviews.length === 1 ? '' : 's'}
                    </span>
                  </div>

                  <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                    {movie.title}
                  </h2>

                  <p
                    className="text-sm leading-relaxed"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {movie.synopsis || 'Sin sinopsis registrada para este título.'}
                  </p>

                  {/* Fuentes de visualización (movie_watch_sources) */}
                  {watchSources.length > 0 && (
                    <div className="pt-2 flex flex-wrap items-center gap-2">
                      <span
                        className="text-xs font-medium"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        Disponible en:
                      </span>
                      {watchSources.map((src) => (
                        <a
                          key={src.id}
                          href={src.watch_url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition"
                          style={{
                            backgroundColor: 'var(--brand-primary)',
                            color: isDark ? '#090b0e' : '#ffffff',
                          }}
                        >
                          ▶ {src.provider_name} ({src.source_type})
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )
          )}
        </div>

        {/* Sección de Reviews y Comentarios de esta película */}
        {!isLoading && !error && movie && (
          <div className="p-6 sm:p-8 space-y-4 max-h-[50vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">
                Reseñas y comentarios ({reviews.length})
              </h3>
            </div>

            {reviews.length === 0 ? (
              <p
                className="text-sm p-4 rounded-xl border"
                style={{
                  backgroundColor: 'var(--bg-accent-soft)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-secondary)',
                }}
              >
                Esta película aún no tiene reseñas ni comentarios registrados.
              </p>
            ) : (
              <div className="space-y-3">
                {reviews.map((review) => (
                  <article
                    key={review.id}
                    className="p-4 rounded-xl border space-y-2"
                    style={{
                      backgroundColor: 'var(--bg-accent-soft)',
                      borderColor: 'var(--border-subtle)',
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold">
                        {review.reviewer_name ||
                          review.user_name ||
                          `Crítico #${review.reviewer_id ?? review.id}`}
                      </span>
                      <span
                        className="text-xs font-bold px-2 py-0.5 rounded border"
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          color: 'var(--star-rating)',
                          borderColor: 'var(--border-subtle)',
                        }}
                      >
                        {'★'.repeat(Math.max(1, Math.min(5, Math.round(Number(review.score) || 0))))}{' '}
                        ({review.score}/5)
                      </span>
                    </div>

                    {review.comment && (
                      <p
                        className="text-sm leading-relaxed"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        “{review.comment}”
                      </p>
                    )}

                    <div
                      className="flex items-center justify-between text-xs pt-1"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      <span>
                        {review.created_at
                          ? new Date(review.created_at).toLocaleDateString('es-CO')
                          : ''}
                      </span>
                      {review.review_url && (
                        <a
                          href={review.review_url}
                          target="_blank"
                          rel="noreferrer"
                          className="font-medium hover:underline"
                          style={{ color: 'var(--brand-primary)' }}
                        >
                          Leer reseña externa ↗
                        </a>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}