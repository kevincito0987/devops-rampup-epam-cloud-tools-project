export interface ReviewFormValues {
  score: number;
  comment: string;
  reviewUrl: string;
}

export interface ReviewValidationErrors {
  score?: string;
  comment?: string;
  reviewUrl?: string;
}

export const INITIAL_REVIEW_FORM: ReviewFormValues = {
  score: 5,
  comment: '',
  reviewUrl: '',
};

export function validateReviewForm(
  values: ReviewFormValues
): ReviewValidationErrors {
  const errors: ReviewValidationErrors = {};
  const numericScore = Number(values.score);
  const trimmedComment = values.comment.trim();
  const trimmedUrl = values.reviewUrl.trim();

  if (!Number.isInteger(numericScore) || numericScore < 1 || numericScore > 5) {
    errors.score = 'Selecciona una calificación de 1 a 5 estrellas.';
  }

  if (!trimmedComment) {
    errors.comment = 'Escribe una reseña o comentario antes de publicar.';
  } else if (trimmedComment.length < 4) {
    errors.comment = 'El comentario debe tener al menos 4 caracteres.';
  }

  if (trimmedUrl) {
    try {
      const parsed = new URL(trimmedUrl);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        errors.reviewUrl = 'La URL debe comenzar con http:// o https://.';
      }
    } catch {
      errors.reviewUrl = 'Ingresa una URL válida o déjala vacía.';
    }
  }

  return errors;
}

export function hasReviewValidationErrors(
  errors: ReviewValidationErrors
): boolean {
  return Boolean(errors.score || errors.comment || errors.reviewUrl);
}