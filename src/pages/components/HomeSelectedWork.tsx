import { Link } from 'react-router';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { useProducts } from '@/domains/products/application/use-cases/useProducts';
import { RevealSection } from '@/shared/ui/motion';

const PRODUCT_SUMMARY_BY_SLUG: Record<string, string> = {
  cadence: 'Keep projects, team goals, and workloads organized in one shared workspace.',
  'estatepilot-ai': 'Manage property inquiries, recommendations, and viewing schedules with staff review.',
  datacollector: 'Collect surveys and applications, prevent duplicates, and summarize responses fast.',
  'restaurant-management-platform': 'Connect dine-in orders, reservations, kitchen stock, and delivery in one system.',
};

export function HomeSelectedWork() {
  const { data } = useProducts({ isFeatured: true, limit: 4 });
  const products = data?.products ?? [];
  if (products.length === 0) return null;

  const flagship = products.find((p) => p.slug === 'cadence') ?? products[0];
  const secondary = products.filter((p) => p.id !== flagship.id).slice(0, 3);
  const flagshipSummary = PRODUCT_SUMMARY_BY_SLUG[flagship.slug] ?? flagship.tagline;

  return (
    <section
      aria-labelledby="home-selected-work-heading"
      className="w-full bg-carbon-950 text-zinc-50"
    >
      <div className="max-w-7xl mx-auto w-full flex flex-col gap-10 px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
          <div className="flex flex-col gap-2.5 max-w-2xl">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-brand-500">
              02 / Products &amp; Work
            </span>
            <h2
              id="home-selected-work-heading"
              className="font-display text-3xl sm:text-4xl font-extrabold leading-[1.08] tracking-[-0.03em] text-white text-balance"
            >
              Software built and running today.
            </h2>
          </div>

          <Link
            to="/case-studies"
            className="group inline-flex items-center gap-2 self-start lg:self-auto rounded-[10px] border border-carbon-800 bg-carbon-900 px-4.5 py-2.5 text-sm font-semibold text-white transition-colors hover:border-zinc-600"
          >
            <span>View case studies</span>
            <ArrowRight
              className="h-4 w-4 text-brand-500 transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>

        {/* Flagship Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-10 rounded-[20px] border border-carbon-800 bg-carbon-900 p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-6 lg:col-span-5">
            <div className="flex flex-col gap-3.5">
              <span className="inline-flex items-center gap-1.5 self-start rounded-full border border-emerald-800 bg-emerald-950/90 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
                {flagship.status === 'beta' ? 'Beta' : 'Live'}
              </span>

              <h3 className="font-display text-3xl sm:text-[34px] font-extrabold leading-tight tracking-[-0.03em] text-white">
                <Link
                  to={`/products/${flagship.slug}`}
                  className="hover:text-brand-300 transition-colors"
                >
                  {flagship.name}
                </Link>
              </h3>

              <p className="text-[15px] leading-6 text-zinc-300">
                {flagshipSummary}
              </p>
            </div>

            <Link
              to={`/products/${flagship.slug}`}
              className="group inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-white hover:text-brand-400 transition-colors"
            >
              <span>View {flagship.name}</span>
              <ArrowUpRight
                className="h-3.5 w-3.5 text-brand-500 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>

          <Link
            to={`/products/${flagship.slug}`}
            className="lg:col-span-7 group block overflow-hidden rounded-[14px] bg-carbon-950"
          >
            <div className="h-56 sm:h-72 overflow-hidden">
              <img
                src={flagship.screenshots?.[0] || '/visuals/platform-architecture.jpg'}
                alt={flagship.name}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
              />
            </div>
          </Link>
        </div>

        {/* 3-Column Product Trio */}
        {secondary.length > 0 && (
          <RevealSection delay={0.08}>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {secondary.map((product) => {
                const isBeta = product.status === 'beta';
                const summary = PRODUCT_SUMMARY_BY_SLUG[product.slug] ?? product.tagline;

                return (
                  <Link
                    key={product.id}
                    to={`/products/${product.slug}`}
                    className="group flex h-full flex-col justify-between gap-5 rounded-[18px] border border-carbon-800 bg-carbon-900 p-6 transition-colors hover:border-zinc-600"
                  >
                    <div className="flex flex-col gap-3">
                      <span
                        className={
                          isBeta
                            ? 'self-start rounded-full border border-amber-800 bg-amber-950/90 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.05em] text-amber-300'
                            : 'self-start rounded-full border border-emerald-800 bg-emerald-950/90 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.05em] text-emerald-300'
                        }
                      >
                        {isBeta ? 'Beta' : 'Live'}
                      </span>

                      <h3 className="font-display text-xl font-extrabold tracking-[-0.02em] text-white group-hover:text-brand-300 transition-colors">
                        {product.name}
                      </h3>
                      <p className="text-sm leading-6 text-zinc-400 line-clamp-2">
                        {summary}
                      </p>
                    </div>

                    <span className="inline-flex items-center gap-1 pt-3 border-t border-carbon-800 font-mono text-[11px] font-semibold text-white group-hover:text-brand-400 transition-colors">
                      <span>View product</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </Link>
                );
              })}
            </div>
          </RevealSection>
        )}
      </div>
    </section>
  );
}

export default HomeSelectedWork;
