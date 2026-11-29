import { useState } from 'react';
import heroImg from './assets/hero.png';
import reactLogo from './assets/react.svg';
import viteLogo from './assets/vite.svg';
import './App.css';

function App() {
  const [count, setCount] = useState(0);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-between px-4 py-12">
      <section
        id="center"
        className="w-full max-w-3xl flex flex-col items-center text-center gap-6"
      >
        <div className="relative flex items-center justify-center gap-4 p-6 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-lg">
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
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-white">
            Get started
          </h1>
          <p className="text-slate-400">
            Edit{' '}
            <code className="px-1.5 py-0.5 rounded bg-slate-800 text-sky-300 font-mono text-sm">
              src/App.tsx
            </code>{' '}
            and save to test{' '}
            <code className="px-1.5 py-0.5 rounded bg-slate-800 text-sky-300 font-mono text-sm">
              HMR
            </code>
          </p>
        </div>

        <button
          type="button"
          className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 active:scale-95 text-white font-mono font-medium shadow-md shadow-purple-950/50 transition cursor-pointer"
          onClick={() => setCount((count) => count + 1)}
        >
          Count is {count}
        </button>
      </section>

      <div className="w-full max-w-4xl border-t border-slate-800/80 my-10" />

      <section
        id="next-steps"
        className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-6 text-left"
      >
        <div
          id="docs"
          className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 flex flex-col gap-4"
        >
          <div className="flex items-start gap-3">
            <svg
              className="w-6 h-6 text-purple-400 shrink-0 mt-0.5"
              role="presentation"
              aria-hidden="true"
            >
              <use href="./icons.svg#documentation-icon"></use>
            </svg>
            <div>
              <h2 className="text-xl font-semibold text-white">
                Documentation
              </h2>
              <p className="text-sm text-slate-400 mt-1">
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
                className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-slate-800/80 hover:bg-slate-800 text-slate-200 hover:text-white text-sm font-medium transition"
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
                className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-slate-800/80 hover:bg-slate-800 text-slate-200 hover:text-white text-sm font-medium transition"
              >
                <img className="w-4 h-4" src={reactLogo} alt="" />
                Learn more
              </a>
            </li>
          </ul>
        </div>

        <div
          id="social"
          className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 flex flex-col gap-4"
        >
          <div className="flex items-start gap-3">
            <svg
              className="w-6 h-6 text-sky-400 shrink-0 mt-0.5"
              role="presentation"
              aria-hidden="true"
            >
              <use href="/icons.svg#social-icon"></use>
            </svg>
            <div>
              <h2 className="text-xl font-semibold text-white">
                Connect with us
              </h2>
              <p className="text-sm text-slate-400 mt-1">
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
                className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-800/80 hover:bg-slate-800 text-slate-200 hover:text-white text-sm font-medium transition"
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
                className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-800/80 hover:bg-slate-800 text-slate-200 hover:text-white text-sm font-medium transition"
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
                className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-800/80 hover:bg-slate-800 text-slate-200 hover:text-white text-sm font-medium transition"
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
                className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-800/80 hover:bg-slate-800 text-slate-200 hover:text-white text-sm font-medium transition"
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

      <div className="w-full max-w-4xl border-t border-slate-800/80 my-10" />
      <section id="spacer" className="h-12" />
    </div>
  );
}

export default App;