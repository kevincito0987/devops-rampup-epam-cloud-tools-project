import { useState } from 'react';
import heroImg from './assets/hero.png';
import reactLogo from './assets/react.svg';
import viteLogo from './assets/vite.svg';
import { useTheme } from './hooks/useTheme';
import './App.css';

function App() {
  const [count, setCount] = useState(0);
  const { isDark, toggleTheme } = useTheme();

  return (
    <div
      className="min-h-screen flex flex-col justify-between transition-colors duration-200"
      style={{
        backgroundColor: 'var(--bg-app)',
        color: 'var(--text-primary)',
      }}
    >
      {/* Navbar con identidad EPAM | CinemaPulse Studio y switch de tema */}
      <header
        className="sticky top-0 z-20 w-full backdrop-blur-md border-b transition-colors duration-200"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--bg-surface) 88%, transparent)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <span
              className="text-base sm:text-lg font-bold tracking-tight whitespace-nowrap"
              style={{ color: 'var(--text-primary)' }}
            >
              EPAM <span style={{ color: 'var(--border-subtle)' }}>|</span>{' '}
              <span style={{ color: 'var(--brand-primary)' }}>CinemaPulse</span>
            </span>
            <span
              className="hidden md:inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border truncate"
              style={{
                backgroundColor: 'var(--bg-accent-soft)',
                color: 'var(--text-secondary)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              Studio · Ramp-up Assessment
            </span>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium border transition active:scale-95 cursor-pointer shrink-0"
            style={{
              backgroundColor: 'var(--bg-accent-soft)',
              color: 'var(--text-primary)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <span aria-hidden="true">{isDark ? '☀️' : '🌙'}</span>
            <span>{isDark ? 'Modo Claro' : 'Modo Oscuro'}</span>
          </button>
        </div>
      </header>

      {/* Contenido principal */}
      <main className="flex-1 flex flex-col items-center justify-between px-4 py-12">
        <section
          id="center"
          className="w-full max-w-3xl flex flex-col items-center text-center gap-6"
        >
          <div
            className="relative flex items-center justify-center gap-4 p-6 rounded-2xl border shadow-lg transition-colors duration-200"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <img
              src={heroImg}
              className="w-28 h-28 object-contain rounded-xl"
              width="170"
              height="179"
              alt=""
            />
            <img
              src={reactLogo}
              className="w-14 h-14 animate-spin [animation-duration:12s]"
              alt="React logo"
            />
            <img
              src={viteLogo}
              className="w-14 h-14 transition-transform duration-300 hover:scale-110"
              alt="Vite logo"
            />
          </div>

          <div className="space-y-2">
            <h1
              className="text-4xl md:text-5xl font-bold tracking-tight"
              style={{ color: 'var(--text-primary)' }}
            >
              CinemaPulse{' '}
              <span style={{ color: 'var(--brand-secondary)' }}>Studio</span>
            </h1>
            <p style={{ color: 'var(--text-secondary)' }}>
              Edit{' '}
              <code
                className="px-1.5 py-0.5 rounded font-mono text-sm border"
                style={{
                  backgroundColor: 'var(--bg-accent-soft)',
                  color: 'var(--brand-primary)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                src/App.tsx
              </code>{' '}
              and save to test{' '}
              <code
                className="px-1.5 py-0.5 rounded font-mono text-sm border"
                style={{
                  backgroundColor: 'var(--bg-accent-soft)',
                  color: 'var(--brand-primary)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                HMR
              </code>
            </p>
          </div>

          <button
            type="button"
            className="px-5 py-2.5 rounded-xl font-mono font-medium shadow-md transition active:scale-95 cursor-pointer"
            style={{
              backgroundColor: 'var(--brand-primary)',
              color: isDark ? '#090b0e' : '#ffffff',
            }}
            onClick={() => setCount((c) => c + 1)}
          >
            Count is {count}
          </button>
        </section>

        <div
          className="w-full max-w-4xl border-t my-10"
          style={{ borderColor: 'var(--border-subtle)' }}
        />

        <section
          id="next-steps"
          className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-6 text-left"
        >
          <div
            id="docs"
            className="p-6 rounded-2xl border flex flex-col gap-4 transition-colors duration-200"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <div className="flex items-start gap-3">
              <svg
                className="w-6 h-6 shrink-0 mt-0.5"
                style={{ color: 'var(--brand-primary)' }}
                role="presentation"
                aria-hidden="true"
              >
                <use href="./icons.svg#documentation-icon"></use>
              </svg>
              <div>
                <h2
                  className="text-xl font-semibold"
                  style={{ color: 'var(--text-primary)' }}
                >
                  Documentation
                </h2>
                <p
                  className="text-sm mt-1"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Your questions, answered
                </p>
              </div>
            </div>

            <ul className="flex flex-wrap gap-2.5 mt-2 p-0 list-none">
              <li>
                <a
                  href="https://vite.dev/"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium border transition"
                  style={{
                    backgroundColor: 'var(--bg-accent-soft)',
                    color: 'var(--text-primary)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  <img className="w-4 h-4" src={viteLogo} alt="" />
                  Explore Vite
                </a>
              </li>
              <li>
                <a
                  href="https://react.dev/"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium border transition"
                  style={{
                    backgroundColor: 'var(--bg-accent-soft)',
                    color: 'var(--text-primary)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  <img className="w-4 h-4" src={reactLogo} alt="" />
                  Learn more
                </a>
              </li>
            </ul>
          </div>

          <div
            id="social"
            className="p-6 rounded-2xl border flex flex-col gap-4 transition-colors duration-200"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <div className="flex items-start gap-3">
              <svg
                className="w-6 h-6 shrink-0 mt-0.5"
                style={{ color: 'var(--brand-secondary)' }}
                role="presentation"
                aria-hidden="true"
              >
                <use href="/icons.svg#social-icon"></use>
              </svg>
              <div>
                <h2
                  className="text-xl font-semibold"
                  style={{ color: 'var(--text-primary)' }}
                >
                  Connect with us
                </h2>
                <p
                  className="text-sm mt-1"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Join the Vite community
                </p>
              </div>
            </div>

            <ul className="grid grid-cols-2 gap-2.5 mt-2 p-0 list-none">
              <li>
                <a
                  href="https://github.com/vitejs/vite"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium border transition"
                  style={{
                    backgroundColor: 'var(--bg-accent-soft)',
                    color: 'var(--text-primary)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  <svg
                    className="w-4 h-4 shrink-0"
                    role="presentation"
                    aria-hidden="true"
                  >
                    <use href="./icons.svg#github-icon"></use>
                  </svg>
                  GitHub
                </a>
              </li>
              <li>
                <a
                  href="https://chat.vite.dev/"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium border transition"
                  style={{
                    backgroundColor: 'var(--bg-accent-soft)',
                    color: 'var(--text-primary)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  <svg
                    className="w-4 h-4 shrink-0"
                    role="presentation"
                    aria-hidden="true"
                  >
                    <use href="/icons.svg#discord-icon"></use>
                  </svg>
                  Discord
                </a>
              </li>
              <li>
                <a
                  href="https://x.com/vite_js"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium border transition"
                  style={{
                    backgroundColor: 'var(--bg-accent-soft)',
                    color: 'var(--text-primary)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  <svg
                    className="w-4 h-4 shrink-0"
                    role="presentation"
                    aria-hidden="true"
                  >
                    <use href="/icons.svg#x-icon"></use>
                  </svg>
                  X.com
                </a>
              </li>
              <li>
                <a
                  href="https://bsky.app/profile/vite.dev"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium border transition"
                  style={{
                    backgroundColor: 'var(--bg-accent-soft)',
                    color: 'var(--text-primary)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  <svg
                    className="w-4 h-4 shrink-0"
                    role="presentation"
                    aria-hidden="true"
                  >
                    <use href="./icons.svg#bluesky-icon"></use>
                  </svg>
                  Bluesky
                </a>
              </li>
            </ul>
          </div>
        </section>

        <div
          className="w-full max-w-4xl border-t my-10"
          style={{ borderColor: 'var(--border-subtle)' }}
        />
        <section id="spacer" className="h-12" />
      </main>
    </div>
  );
}

export default App;