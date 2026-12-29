import { useState } from 'react';
import { Link } from 'react-router';
import { LoginForm } from '../components/LoginForm';
import { ForgotPasswordForm } from '../components/ForgotPasswordForm';

export function LoginPage() {
  const [view, setView] = useState<'login' | 'forgot-password'>('login');

  return (
    <div className="w-full space-y-7">
      <div className="space-y-2">
        <span className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-brand-700 dark:text-brand-400">
          {view === 'login' ? 'Portal Access' : 'Recovery'}
        </span>
        <h1 className="font-display text-3xl sm:text-[34px] font-extrabold tracking-[-0.03em] text-carbon-950 dark:text-white">
          {view === 'login' ? 'Console Authentication' : 'Account Recovery'}
        </h1>
        <p className="text-sm text-graphite-600 dark:text-slate-400">
          {view === 'login'
            ? 'Sign in with your enterprise credentials to access management controls.'
            : 'Enter your email to request an authenticated reset link.'}
        </p>
      </div>

      <div className="rounded-2xl border border-concrete-200 bg-concrete-100/60 p-6 sm:p-7 dark:border-carbon-800 dark:bg-carbon-900">
        {view === 'login' ? (
          <LoginForm onForgotPasswordClick={() => setView('forgot-password')} />
        ) : (
          <ForgotPasswordForm onBackToLogin={() => setView('login')} />
        )}
      </div>

      {view === 'login' && (
        <div className="text-center">
          <Link
            to="/applications"
            className="inline-flex w-full items-center justify-center rounded-[10px] border border-concrete-300 bg-white px-4 py-2.5 text-[13px] font-semibold text-carbon-950 transition-colors hover:border-carbon-950 dark:border-carbon-800 dark:bg-carbon-900 dark:text-white"
          >
            Track candidate application status
          </Link>
        </div>
      )}
    </div>
  );
}

export default LoginPage;
export { LoginPage as Component };
