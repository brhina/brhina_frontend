import { HeaderBanner } from '@/layouts/components/HeaderBanner';

export interface BlogHeroProps {
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
  totalArticles?: number;
}

export function BlogHero({ totalArticles = 0 }: BlogHeroProps) {
  return (
    <HeaderBanner
      badge={
        <>
          <span>Engineering Insights & Architecture</span>
          {totalArticles > 0 && (
            <>
              <span className="text-brand-500 mx-1.5">&bull;</span>
              <span>{totalArticles} Articles Published</span>
            </>
          )}
        </>
      }
      title={
        <>
          Architectural Blueprints <br className="hidden sm:inline" />
          <span className="text-brand-600 dark:text-brand-400">
            &amp; Engineering Radar
          </span>
        </>
      }
      description="Deep dives into distributed systems, event-driven microservices, high-throughput pipelines, and production AI engineering."
    />
  );
}

export default BlogHero;
