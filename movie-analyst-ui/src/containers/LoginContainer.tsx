// src/containers/LoginContainer.tsx
import { useState, type FormEvent } from 'react';
import { LoginFormView } from '../components/LoginFormView';
import { useTheme } from '../hooks/useTheme';
import { authService } from '../services/authService';
import type { AuthSession } from '../types/auth';
import {
  hasValidationErrors,
  INITIAL_LOGIN_FORM,
  validateLoginForm,
  type LoginValidationErrors,
} from '../viewModels/loginViewModel';

interface LoginContainerProps {
  onLoginSuccess?: (session: AuthSession) => void;
  onBackToLanding?: () => void;
  onGoToRegister?: () => void;
}

export function LoginContainer({
  onLoginSuccess,
  onBackToLanding,
  onGoToRegister,
}: LoginContainerProps) {
  const { isDark } = useTheme();
  const [usernameOrEmail, setUsernameOrEmail] = useState(
    INITIAL_LOGIN_FORM.usernameOrEmail
  );
  const [password, setPassword] = useState(INITIAL_LOGIN_FORM.password);
  const [fieldErrors, setFieldErrors] = useState<LoginValidationErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleUsernameOrEmailChange = (value: string) => {
    setUsernameOrEmail(value);
    if (fieldErrors.usernameOrEmail) {
      setFieldErrors((prev) => ({ ...prev, usernameOrEmail: undefined }));
    }
    if (serverError) {
      setServerError(null);
    }
  };

  const handlePasswordChange = (value: string) => {
    setPassword(value);
    if (fieldErrors.password) {
      setFieldErrors((prev) => ({ ...prev, password: undefined }));
    }
    if (serverError) {
      setServerError(null);
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setServerError(null);

    const errors = validateLoginForm({ usernameOrEmail, password });
    setFieldErrors(errors);
    if (hasValidationErrors(errors)) {
      return;
    }

    setIsSubmitting(true);
    try {
      const session = await authService.login({ usernameOrEmail, password });
      onLoginSuccess?.(session);
    } catch (err) {
      setServerError(
        err instanceof Error ? err.message : 'Error al iniciar sesión.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <LoginFormView
      usernameOrEmail={usernameOrEmail}
      password={password}
      isSubmitting={isSubmitting}
      isDark={isDark}
      serverError={serverError}
      fieldErrors={fieldErrors}
      onUsernameOrEmailChange={handleUsernameOrEmailChange}
      onPasswordChange={handlePasswordChange}
      onSubmit={handleSubmit}
      onBackToLanding={onBackToLanding}
      onGoToRegister={onGoToRegister}
    />
  );
}