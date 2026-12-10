import { useMemo, useState, type FormEvent } from 'react';
import type { MovieItem, MovieReview } from '../types/catalog';
import { getMovieScore } from '../viewModels/dashboardViewModel';
import {
  hasReviewValidationErrors,
  INITIAL_REVIEW_FORM,
  validateReviewForm,
  type ReviewValidationErrors,
} from '../viewModels/reviewViewModel';

interface MovieDetailModalViewProps {
  movie: MovieItem | null;
  isLoading: boolean;
  error: string | null;
  isDark: boolean;
  onClose: () => void;
  onCreateReview: (
    movie: MovieItem,
    input: { score: number; comment: string; reviewUrl?: string }
  ) => Promise<MovieReview>;
}

function formatSourceType(sourceType?: string): string {
  if (!sourceType) return 'Recurso';
  return sourceType
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

function slugifyMovieTitle(title: string): string {
  return title
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/['’`]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function buildCinecalidadUrl(title?: string): string | null {
  if (!title) return null;
  const slug = slugifyMovieTitle(title);
  if (!slug) return null;
  return `https://www.cinecalidad.am/ver-pelicula/${slug}/`;
}

function isCinecalidadSource(providerName?: string, watchUrl?: string): boolean {
  const provider = (providerName || '').trim().toLowerCase();
  const url = (watchUrl || '').trim().toLowerCase();
  return provider.includes('cinecalidad') || url.includes('cinecalidad');
}

function isBrokenCinecalidadUrl(watchUrl?: string): boolean {
  const url = (watchUrl || '').trim().toLowerCase();
  if (!url) return true;
  return (
    url.includes('online-gratis-en-cinecalidad') ||
    url.includes('/ver-pelicula/pelicula-online-gratis-en-cinecalidad')
  );
}

export function MovieDetailModalView({
  movie,
  isLoading,
  error,
  isDark,
  onClose,
  onCreateReview,
}: MovieDetailModalViewProps) {
  const [isComposerOpen, setIsComposerOpen] = useState(false);
  const [score, setScore] = useState<number>(INITIAL_REVIEW_FORM.score);
  const [comment, setComment] = useState<string>(INITIAL_REVIEW_FORM.comment);
  const [reviewUrl, setReviewUrl] = useState<string>(
    INITIAL_REVIEW_FORM.reviewUrl
  );
  const [fieldErrors, setFieldErrors] = useState<ReviewValidationErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  const watchSources = useMemo(() => {
    const raw = movie?.watch_sources ?? [];
    const cleanCinecalidadUrl = buildCinecalidadUrl(movie?.title);

    const nonCinecalidadSources = raw.filter(
      (src) => !isCinecalidadSource(src.provider_name, src.watch_url)
    );

    const existingCinecalidad = raw.find((src) =>
      isCinecalidadSource(src.provider_name, src.watch_url)
    );

    const normalizedSources = [...nonCinecalidadSources];

    if (cleanCinecalidadUrl) {
      normalizedSources.push({
        ...(existingCinecalidad ?? {}),
        provider_name: 'Cinecalidad',
        source_type: existingCinecalidad?.source_type || 'streaming_link',
        watch_url:
          existingCinecalidad?.watch_url &&
          !isBrokenCinecalidadUrl(existingCinecalidad.watch_url)
            ? existingCinecalidad.watch_url
            : cleanCinecalidadUrl,
      });
    } else if (
      existingCinecalidad?.watch_url &&
      !isBrokenCinecalidadUrl(existingCinecalidad.watch_url)
    ) {
      normalizedSources.push({
        ...existingCinecalidad,
        provider_name: 'Cinecalidad',
      });
    }

    const seen = new Set<string>();
    return normalizedSources.filter((src) => {
      const key = `${(src.provider_name || '').trim().toLowerCase()}::${(src.watch_url || '').trim().toLowerCase()}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [movie?.watch_sources, movie?.title]);

  if (!movie && !isLoading && !error) return null;

  const currentScore = movie ? getMovieScore(movie) : 0;
  const reviews = movie?.reviews ?? [];
  const declaredReviewsCount = Number(
    movie?.total_reviews ?? movie?.reviews_count ?? reviews.length
  );
  const displayReviewsCount = Math.max(declaredReviewsCount, reviews.length);

  const handleReviewSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!movie) return;

    setSubmitError(null);
    const errors = validateReviewForm({ score, comment, reviewUrl });
    setFieldErrors(errors);
    if (hasReviewValidationErrors(errors)) return;

    setIsSubmittingReview(true);
    try {
      await onCreateReview(movie, {
        score,
        comment,
        reviewUrl: reviewUrl.trim() || undefined,
      });
      setScore(INITIAL_REVIEW_FORM.score);
      setComment(INITIAL_REVIEW_FORM.comment);
      setReviewUrl(INITIAL_REVIEW_FORM.reviewUrl);
      setFieldErrors({});
      setIsComposerOpen(false);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Error al guardar la reseña.'
      );
    } finally {
      setIsSubmittingReview(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 overflow-y-auto bg-black/75 backdrop-blur-sm"
      onClick={onClose}
    >
      <div className="min-h-full w-full flex items-center justify-center p-4 sm:p-6">
        <div
          className="w-full max-w-3xl max-h-[88vh] flex flex-col rounded-2xl border shadow-2xl overflow-hidden my-auto transition-colors duration-200"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-primary)',
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Cabecera estilo Netflix Hero */}
          <div
            className="relative shrink-0 p-6 sm:p-8 border-b flex flex-col sm:flex-row gap-6 items-start"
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

            {error ? (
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
                        ★{' '}
                        {currentScore > 0
                          ? `${currentScore} / 5`
                          : 'Sin calificar'}
                      </span>
                      <span style={{ color: 'var(--text-secondary)' }}>
                        {displayReviewsCount} reseña
                        {displayReviewsCount === 1 ? '' : 's'}
                      </span>
                    </div>

                    <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                      {movie.title}
                    </h2>

                    <p
                      className="text-sm leading-relaxed"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {movie.synopsis ||
                        'Sin sinopsis registrada para este título.'}
                    </p>

                    {watchSources.length > 0 && (
                      <div className="pt-2 flex flex-wrap items-center gap-2">
                        <span
                          className="text-xs font-medium"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          Disponible en:
                        </span>
                        {watchSources.map((src, idx) => (
                          <a
                            key={`${src.id ?? 'src'}-${src.provider_name}-${idx}`}
                            href={src.watch_url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition"
                            style={{
                              backgroundColor: 'var(--brand-primary)',
                              color: isDark ? '#090b0e' : '#ffffff',
                            }}
                          >
                            ▶ {src.provider_name} ({formatSourceType(src.source_type)})
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )
            )}
          </div>

          {/* Cuerpo scrollable: Tabla de recursos / dónde ver + Reseñas */}
          {!error && movie && (
            <div className="p-6 sm:p-8 space-y-6 flex-1 overflow-y-auto">
              {/* Tabla de fuentes / recursos donde ver la película */}
              <section className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-lg font-bold">
                    Dónde ver y recursos ({watchSources.length})
                  </h3>
                  {isLoading && watchSources.length === 0 && (
                    <span
                      className="text-xs"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      Actualizando fuentes...
                    </span>
                  )}
                </div>

                {watchSources.length === 0 ? (
                  <p
                    className="text-sm p-4 rounded-xl border"
                    style={{
                      backgroundColor: 'var(--bg-accent-soft)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    Aún no hay enlaces o plataformas registradas para ver este título.
                  </p>
                ) : (
                  <div
                    className="overflow-x-auto rounded-xl border"
                    style={{
                      backgroundColor: 'var(--bg-accent-soft)',
                      borderColor: 'var(--border-subtle)',
                    }}
                  >
                    <table className="w-full text-left border-collapse text-sm">
                      <thead>
                        <tr
                          className="border-b text-xs uppercase tracking-wider"
                          style={{
                            borderColor: 'var(--border-subtle)',
                            color: 'var(--text-secondary)',
                          }}
                        >
                          <th className="py-3 px-4 font-semibold">Plataforma</th>
                          <th className="py-3 px-4 font-semibold">Tipo</th>
                          <th className="py-3 px-4 font-semibold text-right">
                            Enlace
                          </th>
                        </tr>
                      </thead>
                      <tbody
                        className="divide-y"
                        style={{ borderColor: 'var(--border-subtle)' }}
                      >
                        {watchSources.map((src, idx) => (
                          <tr
                            key={`${src.id ?? 'row-src'}-${src.provider_name}-${idx}`}
                            className="transition-colors"
                          >
                            <td className="py-3 px-4 font-semibold">
                              {src.provider_name}
                            </td>
                            <td className="py-3 px-4">
                              <span
                                className="inline-block px-2.5 py-0.5 rounded-md text-xs font-medium border"
                                style={{
                                  backgroundColor: 'var(--bg-surface)',
                                  borderColor: 'var(--border-subtle)',
                                  color: 'var(--text-secondary)',
                                }}
                              >
                                {formatSourceType(src.source_type)}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-right">
                              {src.watch_url ? (
                                <a
                                  href={src.watch_url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition hover:opacity-90"
                                  style={{
                                    backgroundColor: 'var(--brand-primary)',
                                    color: isDark ? '#090b0e' : '#ffffff',
                                  }}
                                >
                                  Ver recurso ↗
                                </a>
                              ) : (
                                <span
                                  className="text-xs"
                                  style={{ color: 'var(--text-secondary)' }}
                                >
                                  Sin enlace
                                </span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>

              {/* Sección Reseñas y botón Crear reseña */}
              <section className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="text-lg font-bold">
                    Reseñas y comentarios ({displayReviewsCount})
                  </h3>

                  <button
                    type="button"
                    onClick={() => {
                      setIsComposerOpen((prev) => !prev);
                      setSubmitError(null);
                    }}
                    className="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold shadow transition active:scale-95 cursor-pointer"
                    style={{
                      backgroundColor: isComposerOpen
                        ? 'var(--bg-accent-soft)'
                        : 'var(--brand-primary)',
                      color: isComposerOpen
                        ? 'var(--text-primary)'
                        : isDark
                          ? '#090b0e'
                          : '#ffffff',
                      border: isComposerOpen
                        ? '1px solid var(--border-subtle)'
                        : 'none',
                    }}
                  >
                    {isComposerOpen ? '✕ Cancelar' : '✍️ Crear reseña'}
                  </button>
                </div>

                {/* Formulario desplegable al hacer clic en "Crear reseña" */}
                {isComposerOpen && (
                  <form
                    onSubmit={handleReviewSubmit}
                    noValidate
                    className="p-4 sm:p-5 rounded-2xl border space-y-4"
                    style={{
                      backgroundColor: 'var(--bg-accent-soft)',
                      borderColor: 'var(--border-subtle)',
                    }}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-bold">
                        Nueva reseña o comentario
                      </span>
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((star) => {
                          const active = star <= score;
                          return (
                            <button
                              key={star}
                              type="button"
                              aria-label={`Calificar con ${star} estrella${star > 1 ? 's' : ''}`}
                              onClick={() => {
                                setScore(star);
                                if (fieldErrors.score) {
                                  setFieldErrors((prev) => ({
                                    ...prev,
                                    score: undefined,
                                  }));
                                }
                              }}
                              className="text-xl px-1 transition transform hover:scale-110 cursor-pointer"
                              style={{
                                color: active
                                  ? 'var(--star-rating)'
                                  : 'var(--text-secondary)',
                                opacity: active ? 1 : 0.45,
                              }}
                            >
                              ★
                            </button>
                          );
                        })}
                        <span
                          className="ml-2 text-xs font-mono font-semibold"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          {score}/5
                        </span>
                      </div>
                    </div>

                    {fieldErrors.score && (
                      <p className="text-xs text-red-400">{fieldErrors.score}</p>
                    )}

                    {submitError && (
                      <div
                        role="alert"
                        className="p-3 rounded-xl text-xs border"
                        style={{
                          backgroundColor: 'rgba(239, 68, 68, 0.12)',
                          borderColor: 'rgba(239, 68, 68, 0.45)',
                          color: isDark ? '#fca5a5' : '#b91c1c',
                        }}
                      >
                        {submitError}
                      </div>
                    )}

                    <div>
                      <textarea
                        rows={3}
                        placeholder="Comparte tu análisis, opinión o comentario sobre esta película..."
                        value={comment}
                        onChange={(e) => {
                          setComment(e.target.value);
                          if (fieldErrors.comment) {
                            setFieldErrors((prev) => ({
                              ...prev,
                              comment: undefined,
                            }));
                          }
                        }}
                        disabled={isSubmittingReview}
                        className="w-full px-3.5 py-2.5 rounded-xl text-sm border outline-none resize-y"
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          color: 'var(--text-primary)',
                          borderColor: fieldErrors.comment
                            ? '#ef4444'
                            : 'var(--border-subtle)',
                        }}
                      />
                      {fieldErrors.comment && (
                        <p className="mt-1 text-xs text-red-400">
                          {fieldErrors.comment}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <input
                        type="url"
                        placeholder="Enlace de reseña externa (opcional, https://...)"
                        value={reviewUrl}
                        onChange={(e) => {
                          setReviewUrl(e.target.value);
                          if (fieldErrors.reviewUrl) {
                            setFieldErrors((prev) => ({
                              ...prev,
                              reviewUrl: undefined,
                            }));
                          }
                        }}
                        disabled={isSubmittingReview}
                        className="flex-1 px-3.5 py-2 rounded-xl text-xs border outline-none"
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          color: 'var(--text-primary)',
                          borderColor: fieldErrors.reviewUrl
                            ? '#ef4444'
                            : 'var(--border-subtle)',
                        }}
                      />

                      <button
                        type="submit"
                        disabled={isSubmittingReview}
                        className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold shadow transition active:scale-95 disabled:opacity-60 cursor-pointer shrink-0"
                        style={{
                          backgroundColor: 'var(--brand-primary)',
                          color: isDark ? '#090b0e' : '#ffffff',
                        }}
                      >
                        {isSubmittingReview ? 'Publicando...' : 'Publicar reseña'}
                      </button>
                    </div>

                    {fieldErrors.reviewUrl && (
                      <p className="text-xs text-red-400">
                        {fieldErrors.reviewUrl}
                      </p>
                    )}
                  </form>
                )}

                {/* Listado de reseñas */}
                {isLoading && reviews.length === 0 ? (
                  <p
                    className="text-sm p-4 rounded-xl border"
                    style={{
                      backgroundColor: 'var(--bg-accent-soft)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    Cargando reseñas de la película...
                  </p>
                ) : reviews.length === 0 ? (
                  <p
                    className="text-sm p-4 rounded-xl border"
                    style={{
                      backgroundColor: 'var(--bg-accent-soft)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    {displayReviewsCount > 0
                      ? `Esta película tiene ${displayReviewsCount} reseñas registradas en el catálogo, pero el listado público de reseñas no devolvió su detalle. Haz clic en "Crear reseña" para agregar una nueva.`
                      : 'Esta película aún no tiene reseñas ni comentarios registrados. Haz clic en "Crear reseña" para ser el primero.'}
                  </p>
                ) : (
                  <div className="space-y-3">
                    {reviews.map((review, idx) => (
                      <article
                        key={`${review.id ?? 'rev'}-${idx}`}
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
                              `Crítico #${review.reviewer_id ?? idx + 1}`}
                          </span>
                          <span
                            className="text-xs font-bold px-2 py-0.5 rounded border"
                            style={{
                              backgroundColor: 'var(--bg-surface)',
                              color: 'var(--star-rating)',
                              borderColor: 'var(--border-subtle)',
                            }}
                          >
                            {'★'.repeat(
                              Math.max(
                                1,
                                Math.min(5, Math.round(Number(review.score) || 0))
                              )
                            )}{' '}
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
                              ? new Date(review.created_at).toLocaleDateString(
                                  'es-CO'
                                )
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
              </section>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}