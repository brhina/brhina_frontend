import { HeaderBanner } from '@/layouts/components/HeaderBanner';

export interface BlogHeroProps {
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
  totalArticles?: number;
}

export function BlogHero(_props: BlogHeroProps) {
  return (
    <HeaderBanner
      title={
        <>
          Architectural Blueprints{' '}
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
