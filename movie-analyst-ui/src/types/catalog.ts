export interface MovieWatchSource {
  id?: number;
  movie_id?: number;
  source_type: string;
  provider_name: string;
  watch_url: string;
  created_at?: string;
  updated_at?: string;
}

export interface MovieReview {
  id?: number;
  movie_id?: number;
  reviewer_id?: number;
  reviewer_name?: string;
  reviewer_avatar_url?: string | null;
  publication_name?: string;
  user_name?: string;
  score: number;
  review_url?: string | null;
  comment?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface MovieItem {
  id?: number;
  movie_id?: number;
  title: string;
  release_year: number;
  synopsis: string;
  poster_url?: string | null;
  average_score?: number | string | null;
  avg_score?: number | string | null;
  rating?: number | string | null;
  reviews_count?: number | string | null;
  total_reviews?: number | string | null;
  created_at?: string;
  updated_at?: string;
  watch_sources?: MovieWatchSource[];
  reviews?: MovieReview[];
}

export interface PublicationCreator {
  display_name?: string;
  email?: string;
  role?: string;
  avatar_url?: string | null;
}

export interface PublicationItem {
  id?: number;
  name: string;
  website_url?: string | null;
  avatar_url?: string | null;
  creator_name?: string | null;
  creator_avatar_url?: string | null;
  creator?: PublicationCreator | null;
  created_by?: number;
  created_at?: string;
  updated_at?: string;
}

export interface PublicationUpsertPayload {
  name: string;
  website_url?: string | null;
  avatar_url?: string | null;
}

export interface AuthenticatedUserIdentity {
  email?: string | null;
  displayName?: string | null;
}
export interface CreateReviewPayload {
  movie_id?: number;
  movie_title: string;
  score: number;
  comment: string;
  review_url?: string | null;
}