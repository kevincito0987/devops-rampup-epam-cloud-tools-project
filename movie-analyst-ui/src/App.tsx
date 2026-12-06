import { useState } from 'react';
import heroImg from './assets/hero.png';
import { useTheme } from './hooks/useTheme';
import { DashboardPage } from './pages/DashboardPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { authService } from './services/authService';
import type { AuthSession } from './types/auth';
import {
  FEATURED_MOVIE_PREVIEW,
  LANDING_FEATURES,
  LANDING_FLOW_STEPS,
  LANDING_NAV_ITEMS,
} from './viewModels/landingViewModel';
import './App.css';

export type AppDestination =
  | 'landing'
  | 'login'
  | 'register'
  | 'dashboard'
  | 'publications'
  | 'movie-detail';

interface AppProps {
  onNavigate?: (destination: AppDestination, movieId?: number) => void;
}

function App({ onNavigate }: AppProps) {
  const { isDark, toggleTheme } = useTheme();
  const [activeView, setActiveView] = useState<AppDestination>('landing');
  const [session, setSession] = useState<AuthSession | null>(() => {
    const storedUser = authService.getStoredUser();
    const token = localStorage.getItem('cinemapulse_token') ?? '';
    return storedUser ? { token, user: storedUser } : null;
  });

  const handleGo = (destination: AppDestination, movieId?: number) => {
    setActiveView(destination);
    onNavigate?.(destination, movieId);
  };

  const handleLoginSuccess = (authSession: AuthSession) => {
    setSession(authSession);
    handleGo('dashboard');
  };

  const handleRegisterSuccess = (result: {
    session?: AuthSession;
    email: string;
  }) => {
    const activeSession: AuthSession = result.session ?? {
      token: localStorage.getItem('cinemapulse_token') ?? '',
      user:
        authService.getStoredUser() ?? {
          id: 0,
          email: result.email,
          display_name: result.email,
          role: 'user',
          is_active: true,
        },
    };

    setSession(activeSession);
    handleGo('dashboard');
  };

  const handleLogout = () => {
    authService.logout();
    setSession(null);
    handleGo('landing');
  };

  return (
    <div
      className="min-h-screen flex flex-col justify-between transition-colors duration-200"
      style={{
        backgroundColor: 'var(--bg-app)',
        color: 'var(--text-primary)',
      }}
    >
      {/* Navbar con marca EPAM | CinemaPulse Studio, navegación y switch Claro/Oscuro */}
      <header
        className="sticky top-0 z-20 w-full backdrop-blur-md border-b transition-colors duration-200"
        style={{
          backgroundColor:
            'color-mix(in srgb, var(--bg-surface) 88%, transparent)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => handleGo('landing')}
              className="flex items-center gap-2 text-left cursor-pointer shrink-0"
            >
              <span
                className="text-base sm:text-lg font-bold tracking-tight whitespace-nowrap"
                style={{ color: 'var(--text-primary)' }}
              >
                EPAM <span style={{ color: 'var(--border-subtle)' }}>|</span>{' '}
                <span style={{ color: 'var(--brand-primary)' }}>
                  CinemaPulse
                </span>
              </span>
            </button>

            <span
              className="hidden xl:inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border truncate"
              style={{
                backgroundColor: 'var(--bg-accent-soft)',
                color: 'var(--text-secondary)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              Studio · Ramp-up Assessment
            </span>
          </div>

          {activeView === 'landing' && (
            <nav
              aria-label="Secciones de la landing"
              className="hidden md:flex items-center gap-6 text-sm font-medium"
            >
              {LANDING_NAV_ITEMS.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className="transition-opacity hover:opacity-80"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {item.label}
                </a>
              ))}
            </nav>
          )}

          <div className="flex items-center gap-2.5 shrink-0">
            {session ? (
              <>
                <button
                  type="button"
                  onClick={() => handleGo('dashboard')}
                  className="hidden sm:inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer"
                  style={{
                    backgroundColor: 'var(--bg-accent-soft)',
                    color: 'var(--brand-primary)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  {session.user.display_name}
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center px-3 py-2 rounded-xl text-xs sm:text-sm font-medium border transition active:scale-95 cursor-pointer"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    color: 'var(--text-secondary)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  Cerrar sesión
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => handleGo('login')}
                  className="inline-flex items-center px-3.5 py-2 rounded-xl text-sm font-medium border transition active:scale-95 cursor-pointer"
                  style={{
                    backgroundColor:
                      activeView === 'login'
                        ? 'var(--bg-accent-soft)'
                        : 'var(--bg-surface)',
                    color: 'var(--text-primary)',
                    borderColor:
                      activeView === 'login'
                        ? 'var(--brand-primary)'
                        : 'var(--border-subtle)',
                  }}
                >
                  Iniciar sesión
                </button>

                <button
                  type="button"
                  onClick={() => handleGo('register')}
                  className="inline-flex items-center px-3.5 py-2 rounded-xl text-sm font-semibold border transition active:scale-95 cursor-pointer"
                  style={{
                    backgroundColor: 'var(--brand-primary)',
                    color: isDark ? '#090b0e' : '#ffffff',
                    borderColor:
                      activeView === 'register'
                        ? 'var(--text-primary)'
                        : 'transparent',
                  }}
                >
                  Registrarse
                </button>
              </>
            )}

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'
              }
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium border transition active:scale-95 cursor-pointer"
              style={{
                backgroundColor: 'var(--bg-accent-soft)',
                color: 'var(--text-primary)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <span aria-hidden="true">{isDark ? '☀️' : '🌙'}</span>
              <span className="hidden lg:inline">
                {isDark ? 'Modo Claro' : 'Modo Oscuro'}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Vistas principales según activeView */}
      {activeView === 'login' ? (
        <main className="flex-1">
          <LoginPage
            onLoginSuccess={handleLoginSuccess}
            onBackToLanding={() => handleGo('landing')}
            onGoToRegister={() => handleGo('register')}
          />
        </main>
      ) : activeView === 'register' ? (
        <main className="flex-1">
          <RegisterPage
            onRegisterSuccess={handleRegisterSuccess}
            onBackToLanding={() => handleGo('landing')}
            onGoToLogin={() => handleGo('login')}
          />
        </main>
      ) : activeView === 'dashboard' ? (
        <main className="flex-1">
          <DashboardPage />
        </main>
      ) : (
        <main className="flex-1">
          {/* Hero */}
          <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-12 pb-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 flex flex-col items-start text-left gap-5">
              <div
                className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium border"
                style={{
                  backgroundColor: 'var(--bg-accent-soft)',
                  color: 'var(--brand-primary)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <span>React · TypeScript · Vite · Axios · Patrón CVVM</span>
              </div>

              <h1
                className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-tight"
                style={{ color: 'var(--text-primary)' }}
              >
                Explora películas, reseñas y análisis en{' '}
                <span style={{ color: 'var(--brand-secondary)' }}>
                  CinemaPulse Studio
                </span>
              </h1>

              <p
                className="text-base sm:text-lg max-w-2xl leading-relaxed"
                style={{ color: 'var(--text-secondary)' }}
              >
                Plataforma frontend de{' '}
                <strong style={{ color: 'var(--text-primary)' }}>
                  Movie Analyst
                </strong>{' '}
                integrada con{' '}
                <code
                  className="px-1.5 py-0.5 rounded font-mono text-sm border"
                  style={{
                    backgroundColor: 'var(--bg-accent-soft)',
                    color: 'var(--brand-primary)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  /api/movies
                </code>
                : descubre las películas más vistas, revisa publicaciones,
                califica con estrellas y participa en los comentarios de cada
                título.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => handleGo('login')}
                  className="px-5 py-3 rounded-xl text-sm font-semibold shadow-md transition active:scale-95 cursor-pointer"
                  style={{
                    backgroundColor: 'var(--brand-primary)',
                    color: isDark ? '#090b0e' : '#ffffff',
                  }}
                >
                  Entrar al catálogo (Login)
                </button>

                <button
                  type="button"
                  onClick={() => handleGo('register')}
                  className="px-5 py-3 rounded-xl text-sm font-semibold border transition active:scale-95 cursor-pointer"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    color: 'var(--text-primary)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  Crear cuenta (Register)
                </button>

                <button
                  type="button"
                  onClick={() => handleGo('login')}
                  className="px-4 py-3 rounded-xl text-sm font-medium border transition active:scale-95 cursor-pointer"
                  style={{
                    backgroundColor: 'var(--bg-accent-soft)',
                    color: 'var(--text-primary)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  Iniciar sesión para ver Dashboard
                </button>
              </div>
            </div>

            {/* Tarjeta lateral estilo showcase */}
            <div className="lg:col-span-5">
              <div
                className="rounded-2xl border p-5 sm:p-6 shadow-lg flex flex-col gap-4 transition-colors duration-200"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="text-xs font-semibold px-2.5 py-1 rounded-lg border"
                    style={{
                      backgroundColor: 'var(--bg-accent-soft)',
                      color: 'var(--brand-primary)',
                      borderColor: 'var(--border-subtle)',
                    }}
                  >
                    {FEATURED_MOVIE_PREVIEW.viewsLabel}
                  </span>
                  <span
                    className="text-sm font-semibold"
                    style={{ color: 'var(--star-rating)' }}
                  >
                    ★ {FEATURED_MOVIE_PREVIEW.rating}
                  </span>
                </div>

                <div
                  className="rounded-xl overflow-hidden border p-4 flex items-center justify-center"
                  style={{
                    backgroundColor: 'var(--bg-accent-soft)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  <img
                    src={heroImg}
                    alt={FEATURED_MOVIE_PREVIEW.title}
                    className="w-40 h-40 object-contain rounded-lg"
                  />
                </div>

                <div className="space-y-1.5">
                  <p
                    className="text-xs font-medium"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {FEATURED_MOVIE_PREVIEW.genre} ·{' '}
                    {FEATURED_MOVIE_PREVIEW.year}
                  </p>
                  <h2
                    className="text-xl font-bold"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {FEATURED_MOVIE_PREVIEW.title}
                  </h2>
                  <p
                    className="text-sm leading-relaxed"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {FEATURED_MOVIE_PREVIEW.synopsis}
                  </p>
                </div>

                <div className="pt-2 flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleGo('login')}
                    className="flex-1 px-4 py-2.5 rounded-xl text-sm font-semibold text-center transition active:scale-95 cursor-pointer"
                    style={{
                      backgroundColor: 'var(--brand-primary)',
                      color: isDark ? '#090b0e' : '#ffffff',
                    }}
                  >
                    Iniciar sesión y ver reseñas
                  </button>
                  <button
                    type="button"
                    onClick={() => handleGo('login')}
                    className="px-4 py-2.5 rounded-xl text-sm font-medium border transition active:scale-95 cursor-pointer"
                    style={{
                      backgroundColor: 'var(--bg-accent-soft)',
                      color: 'var(--text-primary)',
                      borderColor: 'var(--border-subtle)',
                    }}
                  >
                    Publicaciones
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Capacidades de la plataforma */}
          <section
            id="features"
            className="max-w-6xl mx-auto px-4 sm:px-6 py-12 border-t"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <div className="max-w-2xl mb-8 space-y-2">
              <span
                className="text-xs font-semibold uppercase tracking-wider"
                style={{ color: 'var(--brand-primary)' }}
              >
                Experiencia de producto
              </span>
              <h2
                className="text-2xl sm:text-3xl font-bold tracking-tight"
                style={{ color: 'var(--text-primary)' }}
              >
                Todo el ciclo de descubrimiento y crítica en una sola UI
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {LANDING_FEATURES.map((feature) => (
                <article
                  key={feature.id}
                  className="p-6 rounded-2xl border flex flex-col gap-3 transition-colors duration-200"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  <span
                    className="self-start text-xs font-medium px-2.5 py-1 rounded-md border"
                    style={{
                      backgroundColor: 'var(--bg-accent-soft)',
                      color: 'var(--brand-primary)',
                      borderColor: 'var(--border-subtle)',
                    }}
                  >
                    {feature.tag}
                  </span>
                  <h3
                    className="text-lg font-semibold"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {feature.title}
                  </h3>
                  <p
                    className="text-sm leading-relaxed"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {feature.description}
                  </p>
                </article>
              ))}
            </div>
          </section>

          {/* Arquitectura CVVM y flujo hacia Login, Register, Dashboard, Publicaciones y Detalle */}
          <section
            id="architecture"
            className="max-w-6xl mx-auto px-4 sm:px-6 py-12 border-t"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <div
              id="flow"
              className="rounded-2xl border p-6 sm:p-8 flex flex-col gap-6 transition-colors duration-200"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div className="space-y-1.5">
                  <span
                    className="text-xs font-semibold uppercase tracking-wider"
                    style={{ color: 'var(--brand-secondary)' }}
                  >
                    Arquitectura CVVM · Flujo de Navegación
                  </span>
                  <h2
                    className="text-2xl sm:text-3xl font-bold tracking-tight"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    Containers, ViewModels y Views desacoplados
                  </h2>
                </div>
                <p
                  className="text-sm max-w-md"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Cada vista separa la carga de datos (`containers`), la lógica
                  pura (`viewmodels`) y la presentación visual (`components`).
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {LANDING_FLOW_STEPS.map((item) => (
                  <div
                    key={item.step}
                    className="p-5 rounded-xl border flex flex-col justify-between gap-3"
                    style={{
                      backgroundColor: 'var(--bg-accent-soft)',
                      borderColor: 'var(--border-subtle)',
                    }}
                  >
                    <div className="space-y-2">
                      <span
                        className="text-xs font-mono font-bold"
                        style={{ color: 'var(--brand-primary)' }}
                      >
                        PASO {item.step}
                      </span>
                      <h3
                        className="text-base font-semibold"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {item.title}
                      </h3>
                      <p
                        className="text-sm leading-relaxed"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        {item.summary}
                      </p>
                    </div>
                    <code
                      className="text-xs font-mono"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {item.routeHint}
                    </code>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </main>
      )}

      {/* Footer */}
      <footer
        className="border-t py-6 px-4 sm:px-6 transition-colors duration-200"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
          color: 'var(--text-secondary)',
        }}
      >
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-sm">
          <span>
            <strong style={{ color: 'var(--text-primary)' }}>
              EPAM | CinemaPulse Studio
            </strong>{' '}
            — Movie Analyst Frontend
          </span>
          <span className="text-xs font-mono">
            Dark default · Light EPAM Campus theme ready
          </span>
        </div>
      </footer>
    </div>
  );
}

export default App;