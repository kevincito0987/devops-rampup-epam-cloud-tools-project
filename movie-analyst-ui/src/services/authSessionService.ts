import type { AuthenticatedUserIdentity } from '../types/catalog';
import { apiClient } from './apiClient';

function extractIdentityFromObject(obj: unknown): AuthenticatedUserIdentity | null {
  if (!obj || typeof obj !== 'object') return null;
  const record = obj as Record<string, unknown>;

  const nestedUser =
    record.user && typeof record.user === 'object'
      ? (record.user as Record<string, unknown>)
      : record.data && typeof record.data === 'object'
        ? (record.data as Record<string, unknown>)
        : null;

  const source = nestedUser ?? record;

  const email =
    (source.email as string | undefined) ??
    (record.email as string | undefined) ??
    null;

  const displayName =
    (source.display_name as string | undefined) ??
    (source.displayName as string | undefined) ??
    (source.name as string | undefined) ??
    (source.full_name as string | undefined) ??
    (record.display_name as string | undefined) ??
    (record.name as string | undefined) ??
    null;

  if (email || displayName) {
    return { email, displayName };
  }

  return null;
}

export function getSessionUserFromStorage(): AuthenticatedUserIdentity | null {
  const storages = [localStorage, sessionStorage];

  for (const storage of storages) {
    for (let i = 0; i < storage.length; i += 1) {
      const key = storage.key(i);
      if (!key) continue;
      const lowerKey = key.toLowerCase();
      if (
        !lowerKey.includes('user') &&
        !lowerKey.includes('auth') &&
        !lowerKey.includes('session') &&
        !lowerKey.includes('me')
      ) {
        continue;
      }

      const rawValue = storage.getItem(key);
      if (!rawValue) continue;

      if (rawValue.includes('@')) {
        return { email: rawValue.replace(/^"|"$/g, ''), displayName: null };
      }

      try {
        const parsed = JSON.parse(rawValue);
        const identity = extractIdentityFromObject(parsed);
        if (identity) return identity;
      } catch {
        // Valor de texto plano no-JSON
      }
    }
  }

  return null;
}

export async function fetchSessionUser(): Promise<AuthenticatedUserIdentity | null> {
  const cached = getSessionUserFromStorage();
  if (cached) return cached;

  const candidateEndpoints = ['/api/auth/me', '/api/auth/profile', '/api/me'];
  for (const endpoint of candidateEndpoints) {
    try {
      const { data } = await apiClient.get(endpoint);
      const identity = extractIdentityFromObject(data);
      if (identity) return identity;
    } catch {
      // Continuar con el siguiente candidato si no existe
    }
  }

  return null;
}