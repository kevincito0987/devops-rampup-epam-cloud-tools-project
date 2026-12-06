import type {
  AuthenticatedUserIdentity,
  PublicationItem,
} from '../types/catalog';

export interface PublicationFormValues {
  name: string;
  websiteUrl: string;
  avatarUrl: string;
}

export interface PublicationValidationErrors {
  name?: string;
  websiteUrl?: string;
  avatarUrl?: string;
}

export const INITIAL_PUBLICATION_FORM: PublicationFormValues = {
  name: '',
  websiteUrl: '',
  avatarUrl: '',
};

export function resolvePublicationIdentifier(pub: PublicationItem): string {
  if (pub.id !== undefined && pub.id !== null && Number(pub.id) > 0) {
    return String(pub.id);
  }
  return encodeURIComponent(pub.name.trim());
}

export function isPublicationOwner(
  pub: PublicationItem,
  currentUser?: AuthenticatedUserIdentity | null
): boolean {
  if (!currentUser) return false;

  const userEmail = (currentUser.email ?? '').trim().toLowerCase();
  const userName = (currentUser.displayName ?? '').trim().toLowerCase();

  const pubCreatorEmail = (pub.creator?.email ?? '').trim().toLowerCase();
  const pubCreatorName = (
    pub.creator?.display_name ??
    pub.creator_name ??
    ''
  )
    .trim()
    .toLowerCase();

  if (userEmail && pubCreatorEmail && userEmail === pubCreatorEmail) {
    return true;
  }

  if (userName && pubCreatorName && userName === pubCreatorName) {
    return true;
  }

  return false;
}

function isValidHttpUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function validatePublicationForm(
  values: PublicationFormValues
): PublicationValidationErrors {
  const errors: PublicationValidationErrors = {};
  const cleanName = values.name.trim();
  const cleanWebsite = values.websiteUrl.trim();
  const cleanAvatar = values.avatarUrl.trim();

  if (!cleanName) {
    errors.name = 'El nombre de la publicación es obligatorio.';
  } else if (cleanName.length < 2) {
    errors.name = 'El nombre debe tener al menos 2 caracteres.';
  }

  if (cleanWebsite && !isValidHttpUrl(cleanWebsite)) {
    errors.websiteUrl = 'Ingresa una URL válida (http:// o https://).';
  }

  if (cleanAvatar && !isValidHttpUrl(cleanAvatar)) {
    errors.avatarUrl = 'Ingresa una URL de imagen válida (http:// o https://).';
  }

  return errors;
}

export function hasPublicationValidationErrors(
  errors: PublicationValidationErrors
): boolean {
  return Boolean(errors.name || errors.websiteUrl || errors.avatarUrl);
}