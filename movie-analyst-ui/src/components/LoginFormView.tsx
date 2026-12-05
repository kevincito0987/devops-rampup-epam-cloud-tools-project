import { useState, type FormEvent } from 'react';
import type { LoginValidationErrors } from '../viewModels/loginViewModel';

interface LoginFormViewProps {
  usernameOrEmail: string;
  password: string;
  isSubmitting: boolean;
  isDark: boolean;
  serverError: string | null;
  fieldErrors: LoginValidationErrors;
  onUsernameOrEmailChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
  onBackToLanding?: () => void;
  onGoToRegister?: () => void;
}

export function LoginFormView({
  usernameOrEmail,
  password,
  isSubmitting,
  isDark,
  serverError,
  fieldErrors,
  onUsernameOrEmailChange,
  onPasswordChange,
  onSubmit,
  onBackToLanding,
  onGoToRegister,
}: LoginFormViewProps) {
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
          Iniciar sesión
        </h1>
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          Ingresa tu usuario o correo y contraseña para acceder al catálogo.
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
            htmlFor="login-username"
            className="block text-sm font-medium mb-1.5"
            style={{ color: 'var(--text-primary)' }}
          >
            Usuario o correo
          </label>
          <input
            id="login-username"
            name="usernameOrEmail"
            type="text"
            autoComplete="username"
            placeholder="ej. analista@epam.com o usuario"
            value={usernameOrEmail}
            onChange={(e) => onUsernameOrEmailChange(e.target.value)}
            disabled={isSubmitting}
            className="w-full px-3.5 py-2.5 rounded-xl text-sm border outline-none transition"
            style={{
              backgroundColor: 'var(--bg-accent-soft)',
              color: 'var(--text-primary)',
              borderColor: fieldErrors.usernameOrEmail
                ? '#ef4444'
                : 'var(--border-subtle)',
            }}
          />
          {fieldErrors.usernameOrEmail && (
            <p className="mt-1 text-xs text-red-400">
              {fieldErrors.usernameOrEmail}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="login-password"
            className="block text-sm font-medium mb-1.5"
            style={{ color: 'var(--text-primary)' }}
          >
            Contraseña
          </label>
          <div className="relative flex items-center">
            <input
              id="login-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="••••••••"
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

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-3 px-4 rounded-xl text-sm font-semibold shadow-md transition active:scale-98 disabled:opacity-60 cursor-pointer"
          style={{
            backgroundColor: 'var(--brand-primary)',
            color: isDark ? '#090b0e' : '#ffffff',
          }}
        >
          {isSubmitting ? 'Verificando credenciales...' : 'Ingresar'}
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
        {onGoToRegister && (
          <button
            type="button"
            onClick={onGoToRegister}
            className="font-semibold hover:underline cursor-pointer"
            style={{ color: 'var(--brand-primary)' }}
          >
            Crear cuenta
          </button>
        )}
      </div>
    </div>
  );
}