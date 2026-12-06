export type UserRole = 'user' | 'analyst' | 'admin' | string;
export type RegisterRole = 'user' | 'analyst';
export interface UserProfile {
  id: number;
  email: string;
  display_name: string;
  role: UserRole;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface LoginCredentials {
  /** Usuario o correo electrónico ingresado en el formulario */
  usernameOrEmail: string;
  password: string;
}

export interface LoginApiResponse {
  token?: string;
  accessToken?: string;
  user?: Partial<UserProfile> & { id: number; email: string };
  message?: string;
}

export interface AuthSession {
  token: string;
  user: UserProfile;
}

export interface RegisterPayload {
  email: string;
  display_name: string;
  password: string;
  role: RegisterRole;
}

export interface RegisterApiResponse {
  message?: string;
  token?: string;
  accessToken?: string;
  user?: Partial<UserProfile> & { id: number; email: string };
  data?: {
    id?: number;
    email?: string;
    display_name?: string;
    role?: UserRole;
    is_active?: boolean;
  };
}