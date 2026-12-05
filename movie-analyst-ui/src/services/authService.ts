// src/services/authService.ts
import { isAxiosError } from 'axios';
import type {
  AuthSession,
  LoginApiResponse,
  LoginCredentials,
  UserProfile,
} from '../types/auth';
import { apiClient } from './apiClient';

const TOKEN_STORAGE_KEY = 'cinemapulse_token';
const USER_STORAGE_KEY = 'cinemapulse_user';

export const authService = {
  async login(credentials: LoginCredentials): Promise<AuthSession> {
    const trimmedIdentifier = credentials.usernameOrEmail.trim();

    const payload = {
      email: trimmedIdentifier,
      username: trimmedIdentifier,
      password: credentials.password,
    };

    try {
      const { data } = await apiClient.post<LoginApiResponse>(
        '/api/users/login',
        payload
      );

      const token = data.token ?? data.accessToken ?? '';
      const rawUser = data.user;

      const user: UserProfile = {
        id: rawUser?.id ?? 0,
        email: rawUser?.email ?? trimmedIdentifier,
        display_name: rawUser?.display_name ?? trimmedIdentifier,
        role: rawUser?.role ?? 'user',
        is_active: rawUser?.is_active ?? true,
        created_at: rawUser?.created_at,
        updated_at: rawUser?.updated_at,
      };

      if (token) {
        localStorage.setItem(TOKEN_STORAGE_KEY, token);
      }
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));

      return { token, user };
    } catch (error) {
      if (isAxiosError(error)) {
        const apiMessage =
          (
            error.response?.data as
              | { message?: string; error?: string }
              | undefined
          )?.message ||
          (
            error.response?.data as
              | { message?: string; error?: string }
              | undefined
          )?.error;

        if (error.response?.status === 401) {
          throw new Error(apiMessage || 'Usuario o contraseña incorrectos.');
        }
        if (error.response?.status === 403) {
          throw new Error(
            apiMessage || 'Tu cuenta no está activa o no tiene permiso.'
          );
        }
        throw new Error(
          apiMessage ||
            'No fue posible conectar con el servidor de autenticación.'
        );
      }
      throw new Error('Ocurrió un error inesperado al iniciar sesión.');
    }
  },

  logout(): void {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
  },

  getStoredUser(): UserProfile | null {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as UserProfile;
    } catch {
      return null;
    }
  },
};