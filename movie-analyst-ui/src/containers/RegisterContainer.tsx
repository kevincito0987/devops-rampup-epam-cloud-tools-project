import { useState, type FormEvent } from 'react';
import { RegisterFormView } from '../components/RegisterFormView';
import { useTheme } from '../hooks/useTheme';
import { authService } from '../services/authService';
import type { AuthSession, RegisterRole } from '../types/auth';
import {
  hasRegisterValidationErrors,
  INITIAL_REGISTER_FORM,
  validateRegisterForm,
  type RegisterValidationErrors,
} from '../viewModels/registerViewModel';

interface RegisterContainerProps {
  onRegisterSuccess?: (result: {
    session?: AuthSession;
    email: string;
  }) => void;
  onBackToLanding?: () => void;
  onGoToLogin?: () => void;
}

export function RegisterContainer({
  onRegisterSuccess,
  onBackToLanding,
  onGoToLogin,
}: RegisterContainerProps) {
  const { isDark } = useTheme();
  const [displayName, setDisplayName] = useState(
    INITIAL_REGISTER_FORM.display_name
  );
  const [email, setEmail] = useState(INITIAL_REGISTER_FORM.email);
  const [password, setPassword] = useState(INITIAL_REGISTER_FORM.password);
  const [confirmPassword, setConfirmPassword] = useState(
    INITIAL_REGISTER_FORM.confirmPassword
  );
  const [role, setRole] = useState<RegisterRole>(INITIAL_REGISTER_FORM.role);
  const [fieldErrors, setFieldErrors] = useState<RegisterValidationErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const clearFieldError = (field: keyof RegisterValidationErrors) => {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (serverError) {
      setServerError(null);
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setServerError(null);

    const errors = validateRegisterForm({
      display_name: displayName,
      email,
      password,
      confirmPassword,
      role,
    });
    setFieldErrors(errors);
    if (hasRegisterValidationErrors(errors)) {
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await authService.register({
        display_name: displayName,
        email,
        password,
        role,
      });

      onRegisterSuccess?.({
        session: result.token
          ? { token: result.token, user: result.user }
          : undefined,
        email: result.user.email,
      });
    } catch (err) {
      setServerError(
        err instanceof Error ? err.message : 'Error al crear la cuenta.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <RegisterFormView
      displayName={displayName}
      email={email}
      password={password}
      confirmPassword={confirmPassword}
      role={role}
      isSubmitting={isSubmitting}
      isDark={isDark}
      serverError={serverError}
      fieldErrors={fieldErrors}
      onDisplayNameChange={(v) => {
        setDisplayName(v);
        clearFieldError('display_name');
      }}
      onEmailChange={(v) => {
        setEmail(v);
        clearFieldError('email');
      }}
      onPasswordChange={(v) => {
        setPassword(v);
        clearFieldError('password');
      }}
      onConfirmPasswordChange={(v) => {
        setConfirmPassword(v);
        clearFieldError('confirmPassword');
      }}
      onRoleChange={(v) => {
        setRole(v);
        clearFieldError('role');
      }}
      onSubmit={handleSubmit}
      onBackToLanding={onBackToLanding}
      onGoToLogin={onGoToLogin}
    />
  );
}