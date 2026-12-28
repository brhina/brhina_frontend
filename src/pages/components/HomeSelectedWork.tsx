import { Link } from 'react-router';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { useProducts } from '@/domains/products/application/use-cases/useProducts';

interface ProductHighlightMeta {
  eyebrow: string;
  metricValue: string;
  metricLabel: string;
  accentClass: string;
  extraMetrics?: Array<{ value: string; label: string; highlight?: boolean }>;
}

const PRODUCT_META_BY_SLUG: Record<string, ProductHighlightMeta> = {
  cadence: {
    eyebrow: 'FLAGSHIP SAAS · 12 WEEKS',
    metricValue: '2-Tier RBAC',
    metricLabel: 'Strict x-org-id isolation',
    accentClass: 'text-white',
    extraMetrics: [
      { value: '2-Tier RBAC', label: 'Strict x-org-id isolation' },
      { value: 'DFS + CP', label: 'Cycle & critical path graph', highlight: true },
      { value: 'Telebirr ETB', label: 'USSD & QR checkout' },
    ],
  },
  'estatepilot-ai': {
    eyebrow: 'PROPTECH · AI OPS',
    metricValue: '0',
    metricLabel: 'DOUBLE-BOOKINGS',
    accentClass: 'text-brand-500',
  },
  datacollector: {
    eyebrow: 'DATA · AI SYNTHESIS',
    metricValue: '0%',
    metricLabel: 'DUPLICATE RATE',
    accentClass: 'text-emerald-400',
  },
  'restaurant-management-platform': {
    eyebrow: 'HOSPITALITY SUITE',
    metricValue: '4 Portals',
    metricLabel: '6+ MONTHS DELIVERY',
    accentClass: 'text-white',
  },
};

function getFirstSentence(text: string): string {
  const firstParagraph = text.split('\n\n')[0] ?? text;
  if (firstParagraph.length <= 165) return firstParagraph;
  const cut = firstParagraph.slice(0, 165);
  const lastSpace = cut.lastIndexOf(' ');
  return `${cut.slice(0, lastSpace > 80 ? lastSpace : 165).trim()}…`;
}

export function HomeSelectedWork() {
  const { data } = useProducts({ isFeatured: true, limit: 4 });
  const products = data?.products ?? [];
  if (products.length === 0) return null;

  const flagship = products.find((p) => p.slug === 'cadence') ?? products[0];
  const secondary = products.filter((p) => p.id !== flagship.id).slice(0, 3);
  const flagshipMeta = PRODUCT_META_BY_SLUG[flagship.slug] ?? {
    eyebrow: `FLAGSHIP · ${flagship.category.toUpperCase()}`,
    metricValue: 'LIVE',
    metricLabel: 'Production release',
    accentClass: 'text-white',
  };

  return (
    <section
      aria-labelledby="home-selected-work-heading"
      className="w-full bg-carbon-950 text-zinc-50"
    >
      <div className="mx-auto flex max-w-[1440px] flex-col gap-10 px-4 sm:px-6 lg:px-16 py-16 sm:py-20 lg:py-24">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
          <div className="flex flex-col gap-3 max-w-2xl">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-brand-500">
              02 / Selected Work &amp; Products
            </span>
            <h2
              id="home-selected-work-heading"
              className="font-display text-3xl sm:text-4xl lg:text-[42px] font-extrabold leading-[1.08] tracking-[-0.03em] text-white text-balance"
            >
              Built, tested, and running in production.
            </h2>
          </div>

          <Link
            to="/case-studies"
            className="group inline-flex items-center gap-2.5 self-start lg:self-auto rounded-[10px] border border-carbon-800 bg-carbon-900 px-4.5 py-3 text-sm font-semibold text-white transition-colors hover:border-zinc-600"
          >
            <span>Explore all case studies</span>
            <ArrowRight
              className="h-4 w-4 text-brand-500 transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>

        {/* Flagship Asymmetric Showcase Card (Cadence) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch gap-8 lg:gap-12 rounded-[20px] border border-carbon-800 bg-carbon-900 p-6 sm:p-9">
          <div className="flex flex-col justify-between gap-7 lg:col-span-5">
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-800 bg-emerald-950/90 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
                  {flagship.status === 'beta' ? 'Beta' : 'Live'}
                </span>
                <span className="font-mono text-[11px] font-medium tracking-[0.05em] text-zinc-400">
                  {flagshipMeta.eyebrow}
                </span>
              </div>

              <h3 className="font-display text-3xl sm:text-[34px] font-extrabold leading-tight tracking-[-0.03em] text-white">
                <Link
                  to={`/products/${flagship.slug}`}
                  className="hover:text-brand-300 transition-colors"
                >
                  {flagship.name}
                </Link>
              </h3>

              <p className="text-[15px] leading-6 text-zinc-400">
                {getFirstSentence(flagship.description)}
              </p>
            </div>

            <div className="space-y-5 pt-5 border-t border-carbon-800">
              {flagshipMeta.extraMetrics && (
                <div className="grid grid-cols-3 gap-4">
                  {flagshipMeta.extraMetrics.map((m) => (
                    <div key={m.value} className="flex flex-col gap-0.5">
                      <span
                        className={
                          m.highlight
                            ? 'font-mono text-sm sm:text-[15px] font-bold text-brand-500'
                            : 'font-mono text-sm sm:text-[15px] font-bold text-white'
                        }
                      >
                        {m.value}
                      </span>
                      <span className="text-[11px] sm:text-xs text-zinc-400 leading-snug">
                        {m.label}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              <Link
                to={`/products/${flagship.slug}`}
                className="group inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-white hover:text-brand-400 transition-colors"
              >
                <span>Inspect {flagship.name}</span>
                <ArrowUpRight
                  className="h-3.5 w-3.5 text-brand-500 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </div>

          <Link
            to={`/products/${flagship.slug}`}
            className="group relative lg:col-span-7 overflow-hidden rounded-[14px] border border-carbon-800 bg-white min-h-[240px] sm:min-h-[300px]"
          >
            {flagship.screenshots?.[0] ? (
              <img
                src={flagship.screenshots[0]}
                alt={`${flagship.name} production interface`}
                className="h-full w-full object-cover object-left-top transition-transform duration-500 group-hover:scale-[1.02]"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-concrete-100 text-graphite-600 font-mono text-xs">
                {flagship.name}
              </div>
            )}
          </Link>
        </div>

        {/* 3-Column Product Trio */}
        {secondary.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {secondary.map((product) => {
              const meta = PRODUCT_META_BY_SLUG[product.slug] ?? {
                eyebrow: product.category.toUpperCase(),
                metricValue: product.status.toUpperCase(),
                metricLabel: 'STATUS',
                accentClass: 'text-white',
              };
              const isBeta = product.status === 'beta';

              return (
                <Link
                  key={product.id}
                  to={`/products/${product.slug}`}
                  className="group flex flex-col justify-between gap-6 rounded-[18px] border border-carbon-800 bg-carbon-900 p-6 sm:p-7 transition-colors hover:border-zinc-600"
                >
                  <div className="flex flex-col gap-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] font-semibold tracking-[0.06em] text-zinc-400">
                        {meta.eyebrow}
                      </span>
                      <span
                        className={
                          isBeta
                            ? 'rounded-full border border-amber-800 bg-amber-950/90 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.05em] text-amber-300'
                            : 'rounded-full border border-emerald-800 bg-emerald-950/90 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.05em] text-emerald-300'
                        }
                      >
                        {isBeta ? 'Beta' : 'Live'}
                      </span>
                    </div>

                    {product.screenshots?.[0] && (
                      <div className="h-36 w-full overflow-hidden rounded-xl border border-carbon-800 bg-white">
                        <img
                          src={product.screenshots[0]}
                          alt={`${product.name} preview`}
                          className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                      </div>
                    )}

                    <div className="space-y-2">
                      <h3 className="font-display text-2xl font-extrabold tracking-[-0.02em] text-white group-hover:text-brand-300 transition-colors">
                        {product.name}
                      </h3>
                      <p className="text-sm leading-6 text-zinc-400 line-clamp-2">
                        {product.tagline}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-end justify-between gap-3 pt-4 border-t border-carbon-800">
                    <div className="flex flex-col gap-0.5">
                      <span className={`font-display text-[26px] font-extrabold leading-none ${meta.accentClass}`}>
                        {meta.metricValue}
                      </span>
                      <span className="font-mono text-[10px] tracking-[0.05em] text-zinc-400 mt-1">
                        {meta.metricLabel}
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-white group-hover:text-brand-400 transition-colors">
                      <span>View product</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

export default HomeSelectedWork;
