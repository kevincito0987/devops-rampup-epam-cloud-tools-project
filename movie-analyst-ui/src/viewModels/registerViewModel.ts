import type { RegisterPayload, RegisterRole } from '../types/auth';

export interface RegisterFormValues extends RegisterPayload {
  confirmPassword: string;
}

export interface RegisterValidationErrors {
  display_name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  role?: string;
}

export const REGISTER_ROLE_OPTIONS: { value: RegisterRole; label: string; hint: string }[] = [
  {
    value: 'user',
    label: 'Usuario',
    hint: 'Explora películas, califica con estrellas y comenta.',
  },
  {
    value: 'analyst',
    label: 'Analista',
    hint: 'Enfocado en reseñas detalladas y publicaciones.',
  },
];

export const INITIAL_REGISTER_FORM: RegisterFormValues = {
  display_name: '',
  email: '',
  password: '',
  confirmPassword: '',
  role: 'user',
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateRegisterForm(
  values: RegisterFormValues
): RegisterValidationErrors {
  const errors: RegisterValidationErrors = {};
  const trimmedName = values.display_name.trim();
  const trimmedEmail = values.email.trim();

  if (!trimmedName) {
    errors.display_name = 'Ingresa tu nombre visible (display name).';
  } else if (trimmedName.length > 120) {
    errors.display_name = 'El nombre no puede superar los 120 caracteres.';
  }

  if (!trimmedEmail) {
    errors.email = 'Ingresa tu correo electrónico.';
  } else if (!EMAIL_REGEX.test(trimmedEmail)) {
    errors.email = 'Ingresa un correo electrónico válido.';
  }

  if (!values.password) {
    errors.password = 'Crea una contraseña.';
  } else if (values.password.length < 6) {
    errors.password = 'La contraseña debe tener al menos 6 caracteres.';
  }

  if (!values.confirmPassword) {
    errors.confirmPassword = 'Confirma tu contraseña.';
  } else if (values.password !== values.confirmPassword) {
    errors.confirmPassword = 'Las contraseñas no coinciden.';
  }

  if (values.role !== 'user' && values.role !== 'analyst') {
    errors.role = 'Selecciona entre Usuario o Analista.';
  }

  return errors;
}

export function hasRegisterValidationErrors(
  errors: RegisterValidationErrors
): boolean {
  return Boolean(
    errors.display_name ||
      errors.email ||
      errors.password ||
      errors.confirmPassword ||
      errors.role
  );
}