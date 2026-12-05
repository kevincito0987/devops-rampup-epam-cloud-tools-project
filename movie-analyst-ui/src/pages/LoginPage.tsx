// src/pages/LoginPage.tsx
import { LoginContainer } from '../containers/LoginContainer';
import type { AuthSession } from '../types/auth';

interface LoginPageProps {
  onLoginSuccess?: (session: AuthSession) => void;
  onBackToLanding?: () => void;
  onGoToRegister?: () => void;
}

export function LoginPage({
  onLoginSuccess,
  onBackToLanding,
  onGoToRegister,
}: LoginPageProps) {
  return (
    <section className="min-h-[calc(100vh-4rem)] w-full flex items-center justify-center px-4 py-12">
      <LoginContainer
        onLoginSuccess={onLoginSuccess}
        onBackToLanding={onBackToLanding}
        onGoToRegister={onGoToRegister}
      />
    </section>
  );
}