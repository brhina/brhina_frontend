import { Link } from 'react-router';
import { Button } from '@/shared/ui/button';

export function NotFoundPage() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4 py-16">
      <div className="space-y-4 max-w-md rounded-2xl border border-concrete-200 bg-white p-10 dark:border-carbon-800 dark:bg-carbon-900">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 border border-brand-200 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-brand-700 dark:bg-brand-950/60 dark:border-brand-800 dark:text-brand-300">
          HTTP 404
        </span>
        <div className="font-display text-6xl sm:text-7xl font-extrabold tracking-[-0.04em] text-carbon-950 dark:text-white">
          404
        </div>
        <h1 className="font-display text-2xl font-bold tracking-[-0.02em] text-carbon-950 dark:text-white">
          Route Not Found
        </h1>
        <p className="text-sm text-graphite-600 dark:text-zinc-400">
          The requested resource does not exist or has been relocated to another endpoint.
        </p>
        <div className="pt-3 flex items-center justify-center gap-3">
          <Link to="/">
            <Button variant="carbon" size="md">
              <span>Back to Home</span>
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default NotFoundPage;
export { NotFoundPage as Component };
