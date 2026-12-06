import { isAxiosError } from 'axios';
import type {
  MovieItem,
  PublicationItem,
  CreateReviewPayload,
  MovieReview,
  PublicationUpsertPayload,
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
  async getReviewsByMovieTitle(movieTitle: string): Promise<MovieReview[]> {
    const cleanTitle = movieTitle.trim();
    if (!cleanTitle) return [];

    try {
      const { data } = await apiClient.get('/api/reviews', {
        params: { title: cleanTitle },
      });

      const list = Array.isArray(data)
        ? data
        : Array.isArray(data?.data)
          ? data.data
          : [];

      const normalizedTitle = cleanTitle.toLowerCase();

      return list
        .filter((item: Record<string, unknown>) => {
          const itemTitle = String(
            item.movie_title ?? item.title ?? ''
          ).toLowerCase();
          return !itemTitle || itemTitle.includes(normalizedTitle);
        })
        .map((item: Record<string, unknown>, idx: number) => ({
          id: item.id !== undefined ? Number(item.id) : undefined,
          movie_id:
            item.movie_id !== undefined ? Number(item.movie_id) : undefined,
          reviewer_id:
            item.reviewer_id !== undefined
              ? Number(item.reviewer_id)
              : undefined,
          reviewer_name:
            (item.reviewer_name as string | undefined) ??
            (item.user_name as string | undefined) ??
            (item.display_name as string | undefined) ??
            `Crítico #${idx + 1}`,
          publication_name: item.publication_name as string | undefined,
          score: Number(item.score ?? 0),
          comment: (item.comment as string | null | undefined) ?? null,
          review_url: (item.review_url as string | null | undefined) ?? null,
          created_at: item.created_at as string | undefined,
        }));
    } catch {
      return [];
    }
  },
  async createPublication(
    payload: PublicationUpsertPayload
  ): Promise<PublicationItem> {
    const body: Record<string, unknown> = {
      name: payload.name.trim(),
    };
    if (payload.website_url && payload.website_url.trim()) {
      body.website_url = payload.website_url.trim();
    }
    if (payload.avatar_url && payload.avatar_url.trim()) {
      body.avatar_url = payload.avatar_url.trim();
    }

    try {
      const { data } = await apiClient.post('/api/publications', body);
      const raw =
        data && typeof data === 'object' && 'data' in data && data.data
          ? (data.data as Record<string, unknown>)
          : (data as Record<string, unknown>);

      return {
        id: raw.id !== undefined ? Number(raw.id) : undefined,
        name: (raw.name as string | undefined) ?? payload.name.trim(),
        website_url:
          (raw.website_url as string | null | undefined) ??
          payload.website_url ??
          null,
        avatar_url:
          (raw.avatar_url as string | null | undefined) ??
          payload.avatar_url ??
          null,
        creator_name: raw.creator_name as string | null | undefined,
        creator_avatar_url: raw.creator_avatar_url as string | null | undefined,
        creator: (raw.creator as PublicationItem['creator']) ?? null,
        created_at:
          (raw.created_at as string | undefined) ?? new Date().toISOString(),
        updated_at:
          (raw.updated_at as string | undefined) ?? new Date().toISOString(),
      };
    } catch (error) {
      throw new Error(
        extractErrorMessage(error, 'No se pudo crear la publicación.')
      );
    }
  },

  async updatePublication(
    identifier: string,
    payload: PublicationUpsertPayload,
    partial = true
  ): Promise<PublicationItem> {
    const body: Record<string, unknown> = {
      name: payload.name.trim(),
      website_url: payload.website_url?.trim() || null,
      avatar_url: payload.avatar_url?.trim() || null,
    };

    try {
      const { data } = partial
        ? await apiClient.patch(`/api/publications/${identifier}`, body)
        : await apiClient.put(`/api/publications/${identifier}`, body);

      const raw =
        data && typeof data === 'object' && 'data' in data && data.data
          ? (data.data as Record<string, unknown>)
          : (data as Record<string, unknown>);

      return {
        id: raw.id !== undefined ? Number(raw.id) : undefined,
        name: (raw.name as string | undefined) ?? payload.name.trim(),
        website_url:
          (raw.website_url as string | null | undefined) ??
          payload.website_url ??
          null,
        avatar_url:
          (raw.avatar_url as string | null | undefined) ??
          payload.avatar_url ??
          null,
        creator_name: raw.creator_name as string | null | undefined,
        creator_avatar_url: raw.creator_avatar_url as string | null | undefined,
        creator: (raw.creator as PublicationItem['creator']) ?? null,
        created_at: raw.created_at as string | undefined,
        updated_at:
          (raw.updated_at as string | undefined) ?? new Date().toISOString(),
      };
    } catch (error) {
      throw new Error(
        extractErrorMessage(
          error,
          'No se pudo actualizar la publicación (verifica que seas su creador).'
        )
      );
    }
  },

  async deletePublication(identifier: string): Promise<void> {
    try {
      await apiClient.delete(`/api/publications/${identifier}`);
    } catch (error) {
      throw new Error(
        extractErrorMessage(
          error,
          'No se pudo eliminar la publicación (verifica que seas su creador).'
        )
      );
    }
  },
};