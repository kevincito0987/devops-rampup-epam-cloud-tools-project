import { useState, type FormEvent } from 'react';
import type { RegisterRole } from '../types/auth';
import {
  REGISTER_ROLE_OPTIONS,
  type RegisterValidationErrors,
} from '../viewModels/registerViewModel';

interface RegisterFormViewProps {
  displayName: string;
  email: string;
  password: string;
  confirmPassword: string;
  role: RegisterRole;
  isSubmitting: boolean;
  isDark: boolean;
  serverError: string | null;
  fieldErrors: RegisterValidationErrors;
  onDisplayNameChange: (value: string) => void;
  onEmailChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onConfirmPasswordChange: (value: string) => void;
  onRoleChange: (value: RegisterRole) => void;
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
  onBackToLanding?: () => void;
  onGoToLogin?: () => void;
}

export function RegisterFormView({
  displayName,
  email,
  password,
  confirmPassword,
  role,
  isSubmitting,
  isDark,
  serverError,
  fieldErrors,
  onDisplayNameChange,
  onEmailChange,
  onPasswordChange,
  onConfirmPasswordChange,
  onRoleChange,
  onSubmit,
  onBackToLanding,
  onGoToLogin,
}: RegisterFormViewProps) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div
      className="w-full max-w-md rounded-2xl border p-6 sm:p-8 shadow-xl transition-colors duration-200"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="mb-6 space-y-1.5">
        <span
          className="inline-block text-xs font-semibold uppercase tracking-wider px-2.5 py-1 rounded-md border"
          style={{
            backgroundColor: 'var(--bg-accent-soft)',
            color: 'var(--brand-primary)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          EPAM | CinemaPulse Studio
        </span>
        <h1
          className="text-2xl sm:text-3xl font-bold tracking-tight pt-1"
          style={{ color: 'var(--text-primary)' }}
        >
          Crear cuenta
        </h1>
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          Elige tu rol (Usuario o Analista) y registra tu perfil.
        </p>
      </div>

      {serverError && (
        <div
          role="alert"
          className="mb-4 p-3.5 rounded-xl text-sm border"
          style={{
            backgroundColor: 'rgba(239, 68, 68, 0.12)',
            borderColor: 'rgba(239, 68, 68, 0.45)',
            color: isDark ? '#fca5a5' : '#b91c1c',
          }}
        >
          {serverError}
        </div>
      )}

      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <div>
          <label
            htmlFor="register-display-name"
            className="block text-sm font-medium mb-1.5"
            style={{ color: 'var(--text-primary)' }}
          >
            Nombre visible
          </label>
          <input
            id="register-display-name"
            name="display_name"
            type="text"
            autoComplete="name"
            placeholder="ej. Kevin Angarita"
            maxLength={120}
            value={displayName}
            onChange={(e) => onDisplayNameChange(e.target.value)}
            disabled={isSubmitting}
            className="w-full px-3.5 py-2.5 rounded-xl text-sm border outline-none transition"
            style={{
              backgroundColor: 'var(--bg-accent-soft)',
              color: 'var(--text-primary)',
              borderColor: fieldErrors.display_name
                ? '#ef4444'
                : 'var(--border-subtle)',
            }}
          />
          {fieldErrors.display_name && (
            <p className="mt-1 text-xs text-red-400">
              {fieldErrors.display_name}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="register-email"
            className="block text-sm font-medium mb-1.5"
            style={{ color: 'var(--text-primary)' }}
          >
            Correo electrónico
          </label>
          <input
            id="register-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="ej. kevin@epam.com"
            maxLength={255}
            value={email}
            onChange={(e) => onEmailChange(e.target.value)}
            disabled={isSubmitting}
            className="w-full px-3.5 py-2.5 rounded-xl text-sm border outline-none transition"
            style={{
              backgroundColor: 'var(--bg-accent-soft)',
              color: 'var(--text-primary)',
              borderColor: fieldErrors.email
                ? '#ef4444'
                : 'var(--border-subtle)',
            }}
          />
          {fieldErrors.email && (
            <p className="mt-1 text-xs text-red-400">{fieldErrors.email}</p>
          )}
        </div>

        {/* Selección de rol: solo 'user' o 'analyst' */}
        <div>
          <span
            className="block text-sm font-medium mb-1.5"
            style={{ color: 'var(--text-primary)' }}
          >
            Tipo de cuenta
          </span>
          <div className="grid grid-cols-2 gap-2.5">
            {REGISTER_ROLE_OPTIONS.map((option) => {
              const selected = role === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => onRoleChange(option.value)}
                  className="p-3 rounded-xl border text-left transition cursor-pointer"
                  style={{
                    backgroundColor: selected
                      ? 'var(--bg-accent-soft)'
                      : 'var(--bg-surface)',
                    borderColor: selected
                      ? 'var(--brand-primary)'
                      : 'var(--border-subtle)',
                  }}
                >
                  <div
                    className="text-sm font-semibold"
                    style={{
                      color: selected
                        ? 'var(--brand-primary)'
                        : 'var(--text-primary)',
                    }}
                  >
                    {option.label}
                  </div>
                  <div
                    className="text-[11px] leading-snug mt-0.5"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {option.hint}
                  </div>
                </button>
              );
            })}
          </div>
          {fieldErrors.role && (
            <p className="mt-1 text-xs text-red-400">{fieldErrors.role}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="register-password"
            className="block text-sm font-medium mb-1.5"
            style={{ color: 'var(--text-primary)' }}
          >
            Contraseña
          </label>
          <div className="relative flex items-center">
            <input
              id="register-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="Mínimo 6 caracteres"
              value={password}
              onChange={(e) => onPasswordChange(e.target.value)}
              disabled={isSubmitting}
              className="w-full px-3.5 py-2.5 pr-20 rounded-xl text-sm border outline-none transition"
              style={{
                backgroundColor: 'var(--bg-accent-soft)',
                color: 'var(--text-primary)',
                borderColor: fieldErrors.password
                  ? '#ef4444'
                  : 'var(--border-subtle)',
              }}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-2.5 px-2 py-1 rounded-lg text-xs font-medium cursor-pointer"
              style={{ color: 'var(--text-secondary)' }}
            >
              {showPassword ? 'Ocultar' : 'Ver'}
            </button>
          </div>
          {fieldErrors.password && (
            <p className="mt-1 text-xs text-red-400">{fieldErrors.password}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="register-confirm-password"
            className="block text-sm font-medium mb-1.5"
            style={{ color: 'var(--text-primary)' }}
          >
            Confirmar contraseña
          </label>
          <input
            id="register-confirm-password"
            name="confirmPassword"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="Repite tu contraseña"
            value={confirmPassword}
            onChange={(e) => onConfirmPasswordChange(e.target.value)}
            disabled={isSubmitting}
            className="w-full px-3.5 py-2.5 rounded-xl text-sm border outline-none transition"
            style={{
              backgroundColor: 'var(--bg-accent-soft)',
              color: 'var(--text-primary)',
              borderColor: fieldErrors.confirmPassword
                ? '#ef4444'
                : 'var(--border-subtle)',
            }}
          />
          {fieldErrors.confirmPassword && (
            <p className="mt-1 text-xs text-red-400">
              {fieldErrors.confirmPassword}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-3 px-4 rounded-xl text-sm font-semibold shadow-md transition active:scale-98 disabled:opacity-60 cursor-pointer"
          style={{
            backgroundColor: 'var(--brand-primary)',
            color: isDark ? '#090b0e' : '#ffffff',
          }}
        >
          {isSubmitting ? 'Creando cuenta...' : 'Registrarse'}
        </button>
      </form>

      <div
        className="mt-6 pt-5 border-t flex items-center justify-between text-xs"
        style={{
          borderColor: 'var(--border-subtle)',
          color: 'var(--text-secondary)',
        }}
      >
        {onBackToLanding && (
          <button
            type="button"
            onClick={onBackToLanding}
            className="hover:underline cursor-pointer"
            style={{ color: 'var(--text-secondary)' }}
          >
            ← Volver al inicio
          </button>
        )}
        {onGoToLogin && (
          <button
            type="button"
            onClick={onGoToLogin}
            className="font-semibold hover:underline cursor-pointer"
            style={{ color: 'var(--brand-primary)' }}
          >
            Ya tengo cuenta (Login)
          </button>
        )}
      </div>
    </div>
  );
}