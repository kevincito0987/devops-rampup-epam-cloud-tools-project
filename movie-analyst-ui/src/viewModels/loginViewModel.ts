import type { LoginCredentials } from '../types/auth';

export interface LoginValidationErrors {
  usernameOrEmail?: string;
  password?: string;
}

export interface LoginFormState {
  usernameOrEmail: string;
  password: string;
  rememberSession: boolean;
}

export const INITIAL_LOGIN_FORM: LoginFormState = {
  usernameOrEmail: '',
  password: '',
  rememberSession: true,
};

export function validateLoginForm(
  values: LoginCredentials
): LoginValidationErrors {
  const errors: LoginValidationErrors = {};
  const identifier = values.usernameOrEmail.trim();

  if (!identifier) {
    errors.usernameOrEmail = 'Ingresa tu usuario o correo electrónico.';
  } else if (identifier.length < 3) {
    errors.usernameOrEmail = 'El usuario o correo debe tener al menos 3 caracteres.';
  }

  if (!values.password) {
    errors.password = 'Ingresa tu contraseña.';
  } else if (values.password.length < 6) {
    errors.password = 'La contraseña debe tener al menos 6 caracteres.';
  }

  return errors;
}

export function hasValidationErrors(errors: LoginValidationErrors): boolean {
  return Boolean(errors.usernameOrEmail || errors.password);
}