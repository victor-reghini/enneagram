import type { ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useEffect } from 'react';

function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2.5" aria-label="Enneagram Axes — início">
      <svg width="28" height="28" viewBox="0 0 64 64" aria-hidden="true">
        <rect width="64" height="64" rx="14" fill="#1e293b" />
        <path d="M14 20h22" stroke="#e0674a" strokeWidth="5" strokeLinecap="round" />
        <path d="M14 32h32" stroke="#34d399" strokeWidth="5" strokeLinecap="round" />
        <path d="M14 44h40" stroke="#38bdf8" strokeWidth="5" strokeLinecap="round" />
        <circle cx="48" cy="20" r="4" fill="#e879f9" />
      </svg>
      <span className="whitespace-nowrap text-[15px] font-bold tracking-tight text-white sm:text-base">
        Enneagram <span className="text-racional">Axes</span>
      </span>
    </Link>
  );
}

export function Layout({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  const link = ({ isActive }: { isActive: boolean }) =>
    `whitespace-nowrap rounded-lg px-2 py-2 text-sm font-medium transition sm:px-3 ${isActive ? 'bg-card text-white' : 'text-mute hover:text-white'}`;

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="no-print sticky top-0 z-20 border-b border-line/50 bg-bg/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <Logo />
          <nav className="flex items-center gap-1" aria-label="Principal">
            <NavLink to="/quiz" className={link}>
              Fazer o teste
            </NavLink>
            <NavLink to="/compare" className={link}>
              Comparar
            </NavLink>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:py-12">{children}</main>

      <footer className="no-print border-t border-line/50 py-8">
        <div className="mx-auto max-w-5xl space-y-2 px-4 text-xs leading-relaxed text-mute">
          <p>
            Enneagram Axes é uma ferramenta de autoconhecimento, não um diagnóstico psicológico. As porcentagens de acerto exibidas
            vêm de simulação do motor, não de validação com pessoas reais.
          </p>
          <p>Suas respostas ficam no seu navegador. Nada é enviado a um servidor sem que um banco esteja configurado.</p>
        </div>
      </footer>
    </div>
  );
}
