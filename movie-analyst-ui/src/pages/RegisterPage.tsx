// src/pages/RegisterPage.tsx
import { RegisterContainer } from '../containers/RegisterContainer';
import type { AuthSession } from '../types/auth';

interface RegisterPageProps {
  onRegisterSuccess?: (result: {
    session?: AuthSession;
    email: string;
  }) => void;
  onBackToLanding?: () => void;
  onGoToLogin?: () => void;
}

export function RegisterPage({
  onRegisterSuccess,
  onBackToLanding,
  onGoToLogin,
}: RegisterPageProps) {
  return (
    <section className="min-h-[calc(100vh-4rem)] w-full flex items-center justify-center px-4 py-12">
      <RegisterContainer
        onRegisterSuccess={onRegisterSuccess}
        onBackToLanding={onBackToLanding}
        onGoToLogin={onGoToLogin}
      />
    </section>
  );
}