import { Link, Outlet } from 'react-router';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import sunrise from '@/assets/about-sunrise.svg';
import { ToastContainer } from '@/shared/ui/toast';

export interface AuthLayoutProps {
  className?: string;
}

/**
 * Split Architectural Authentication Shell (Doop Design v2.0).
 * Carbon studio brand panel on desktop left, crisp light form canvas on right.
 */
export function AuthLayout({ className = '' }: AuthLayoutProps) {
  return (
    <div
      className={`min-h-screen w-full grid grid-cols-1 lg:grid-cols-12 bg-white text-carbon-950 dark:bg-carbon-950 dark:text-slate-100 antialiased ${className}`}
    >
      {/* Left Carbon Brand Showcase Panel */}
      <aside className="hidden lg:flex lg:col-span-5 xl:col-span-5 flex-col justify-between bg-carbon-950 text-white p-12 xl:p-14 border-r border-carbon-800">
        <Link
          to="/"
          className="inline-flex items-center gap-2.5 self-start"
          aria-label="Veyroo Tech Homepage"
        >
          <img
            src="/veyroo.png"
            alt="Veyroo Tech Logo"
            className="h-8 w-8 object-contain shrink-0"
            width={32}
            height={32}
          />
          <span className="font-display text-base font-extrabold tracking-tight text-white">
            VEYROO<span className="text-brand-500 ml-1">TECH</span>
          </span>
        </Link>

        <div className="space-y-6 my-auto py-8">
          <div className="overflow-hidden rounded-2xl border border-carbon-800 bg-[#101b31]">
            <img
              src={sunrise}
              alt=""
              aria-hidden="true"
              className="w-full h-44 object-cover block"
            />
          </div>
          <h2 className="font-display text-3xl xl:text-[38px] font-extrabold leading-[1.08] tracking-[-0.03em] text-white text-balance">
            One workspace for projects, candidates &amp; operations.
          </h2>
          <p className="text-[15px] leading-6 text-zinc-400 max-w-md">
            Track consultation bookings, manage product launches, review candidate applications, and monitor system health with role-based access control.
          </p>
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-carbon-800 pt-5">
          <Link
            to="/health"
            className="inline-flex items-center gap-2 rounded-full border border-emerald-800 bg-emerald-950/90 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-emerald-300"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
            Check system status
          </Link>
          <span className="font-mono text-[10px] uppercase tracking-[0.04em] text-zinc-400">
            Addis Ababa &amp; Mekelle &middot; UTC+3
          </span>
        </div>
      </aside>

      {/* Right Focused Form Column */}
      <div className="lg:col-span-7 xl:col-span-7 flex flex-col justify-between min-h-screen bg-white dark:bg-carbon-950">
        <header className="flex w-full items-center justify-between px-6 py-6 sm:px-10">
          <Link
            to="/"
            className="flex lg:hidden items-center gap-2.5"
            aria-label="Veyroo Tech Homepage"
          >
            <img src="/veyroo.png" alt="Veyroo Tech Logo" className="h-8 w-8 object-contain" width={32} height={32} />
            <span className="font-display text-base font-extrabold tracking-tight text-carbon-950 dark:text-white">
              VEYROO<span className="text-brand-600 ml-1">TECH</span>
            </span>
          </Link>
          <span className="hidden lg:inline-block" />

          <Link
            to="/"
            className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-graphite-600 hover:text-carbon-950 dark:text-zinc-400 dark:hover:text-white transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Site</span>
          </Link>
        </header>

        <main className="flex flex-1 items-center justify-center px-6 py-8 sm:px-10">
          <div className="w-full max-w-[420px]">
            <Outlet />
          </div>
        </main>

        <footer className="py-6 px-6 text-center text-xs text-graphite-500 dark:text-zinc-500 space-y-2">
          <div className="flex items-center justify-center gap-2">
            <ShieldCheck className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400" aria-hidden="true" />
            <span>Enterprise End-to-End Encryption &amp; RBAC Guarded</span>
          </div>
          <nav
            aria-label="Auth legal links"
            className="flex items-center justify-center gap-4 text-[11px]"
          >
            <Link to="/privacy-policy" className="hover:text-brand-600 dark:hover:text-brand-400 transition-colors">
              Privacy Policy
            </Link>
            <Link to="/terms-of-service" className="hover:text-brand-600 dark:hover:text-brand-400 transition-colors">
              Terms of Service
            </Link>
            <Link to="/security" className="hover:text-brand-600 dark:hover:text-brand-400 transition-colors">
              Security
            </Link>
          </nav>
        </footer>
      </div>

      <ToastContainer />
    </div>
  );
}

export default AuthLayout;
