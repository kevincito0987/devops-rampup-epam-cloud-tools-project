import { isAxiosError } from 'axios';
import type {
  MovieItem,
  PublicationItem,
  CreateReviewPayload,
  MovieReview
} from '../types/catalog';
import { apiClient } from './apiClient';

function unwrapList<T>(raw: unknown): T[] {
  if (Array.isArray(raw)) return raw as T[];
  if (raw && typeof raw === 'object') {
    const obj = raw as Record<string, unknown>;
    if (Array.isArray(obj.data)) return obj.data as T[];
    if (Array.isArray(obj.movies)) return obj.movies as T[];
    if (Array.isArray(obj.publications)) return obj.publications as T[];
    if (Array.isArray(obj.items)) return obj.items as T[];
  }
  return [];
}

function unwrapItem<T>(raw: unknown): T {
  if (raw && typeof raw === 'object') {
    const obj = raw as Record<string, unknown>;
    if (obj.data && typeof obj.data === 'object') return obj.data as T;
    if (obj.movie && typeof obj.movie === 'object') return obj.movie as T;
  }
  return raw as T;
}

function extractErrorMessage(error: unknown, fallback: string): string {
  if (isAxiosError(error)) {
    const data = error.response?.data as
      | { message?: string; error?: string }
      | undefined;
    return data?.message || data?.error || fallback;
  }
  return fallback;
}

export const catalogService = {
  async getMovies(search?: string): Promise<MovieItem[]> {
    try {
      const params = search?.trim() ? { search: search.trim(), title: search.trim() } : undefined;
      const { data } = await apiClient.get('/api/movies', { params });
      return unwrapList<MovieItem>(data);
    } catch (error) {
      throw new Error(
        extractErrorMessage(error, 'No se pudieron cargar las películas.')
      );
    }
  },

  async getMovieById(id: number): Promise<MovieItem> {
    try {
      const { data } = await apiClient.get(`/api/movies/${id}`);
      return unwrapItem<MovieItem>(data);
    } catch (error) {
      throw new Error(
        extractErrorMessage(error, 'No se pudo cargar el detalle de la película.')
      );
    }
  },

  async getPublications(search?: string): Promise<PublicationItem[]> {
    try {
      const params = search?.trim() ? { search: search.trim(), name: search.trim() } : undefined;
      const { data } = await apiClient.get('/api/publications', { params });
      return unwrapList<PublicationItem>(data);
    } catch (error) {
      throw new Error(
        extractErrorMessage(error, 'No se pudieron cargar las publicaciones.')
      );
    }
  },
  async createReview(payload: CreateReviewPayload): Promise<MovieReview> {
    const body: Record<string, unknown> = {
      movie_title: payload.movie_title.trim(),
      score: Number(payload.score),
      comment: payload.comment.trim(),
    };

    if (payload.movie_id && payload.movie_id > 0) {
      body.movie_id = payload.movie_id;
    }

    if (payload.review_url && payload.review_url.trim()) {
      body.review_url = payload.review_url.trim();
    }

    try {
      const { data } = await apiClient.post('/api/reviews', body);
      const unwrap =
        data && typeof data === 'object' && 'data' in data && data.data
          ? (data.data as Record<string, unknown>)
          : (data as Record<string, unknown>);

      return {
        id: Number(unwrap.id ?? Date.now()),
        movie_id: Number(unwrap.movie_id ?? payload.movie_id ?? 0),
        reviewer_name:
          (unwrap.reviewer_name as string | undefined) ??
          (unwrap.display_name as string | undefined) ??
          'Tú',
        score: Number(unwrap.score ?? payload.score),
        comment: (unwrap.comment as string | undefined) ?? payload.comment.trim(),
        review_url:
          (unwrap.review_url as string | null | undefined) ??
          payload.review_url ??
          null,
        created_at:
          (unwrap.created_at as string | undefined) ?? new Date().toISOString(),
      };
    } catch (error) {
      throw new Error(
        extractErrorMessage(error, 'No se pudo publicar la reseña.')
      );
    }
  },
};