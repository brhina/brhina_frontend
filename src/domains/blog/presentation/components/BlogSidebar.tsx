import { Link } from 'react-router';
import { TrendingUp, Tag, Mail } from 'lucide-react';
import type { BlogPostEntity } from '../../domain/entities/blog-post.entity';
import type { BlogCategoryEntity } from '../../domain/entities/blog-category.entity';
import { Card, CardHeader, CardTitle, CardContent } from '@/shared/ui/card';
import { useNewsletterContent } from '@/domains/settings/application/use-cases/usePageContent';

export interface BlogSidebarProps {
  featuredPosts?: BlogPostEntity[];
  categories?: BlogCategoryEntity[];
}

export function BlogSidebar({ featuredPosts = [], categories = [] }: BlogSidebarProps) {
  const { content: newsletter } = useNewsletterContent();

  return (
    <aside className="space-y-6">
      {/* Featured Articles Widget */}
      {featuredPosts.length > 0 && (
        <Card className="rounded-2xl border-concrete-200 bg-white dark:border-carbon-800 dark:bg-carbon-900">
          <CardHeader className="pb-3 border-b border-concrete-200 dark:border-carbon-800">
            <CardTitle className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-carbon-950 dark:text-white flex items-center gap-2">
              <TrendingUp className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400" />
              <span>Featured Engineering</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 pt-4">
            {featuredPosts.slice(0, 4).map((post) => (
              <div key={post.id} className="space-y-1">
                <Link
                  to={`/blog/${post.slug}`}
                  className="text-xs font-semibold text-carbon-950 hover:text-brand-700 dark:text-zinc-200 dark:hover:text-brand-400 line-clamp-2 transition-colors"
                >
                  {post.title}
                </Link>
                <div className="flex items-center gap-2 font-mono text-[10px] text-graphite-500 dark:text-zinc-400">
                  <span>{post.readingTime} min read</span>
                  <span>&bull;</span>
                  <span>{post.viewCount} views</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Categories Widget */}
      {categories.length > 0 && (
        <Card className="rounded-2xl border-concrete-200 bg-white dark:border-carbon-800 dark:bg-carbon-900">
          <CardHeader className="pb-3 border-b border-concrete-200 dark:border-carbon-800">
            <CardTitle className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-carbon-950 dark:text-white flex items-center gap-2">
              <Tag className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400" />
              <span>Explore Categories</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-3">
            <div className="space-y-1">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  to={`/blog/category/${cat.slug}`}
                  className="flex items-center justify-between rounded-[8px] px-2.5 py-2 text-xs font-medium text-graphite-600 hover:bg-concrete-100 hover:text-carbon-950 dark:text-zinc-300 dark:hover:bg-carbon-800 dark:hover:text-white transition-colors"
                >
                  <span>{cat.name}</span>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Newsletter Mini CTA (Carbon Ink Band) */}
      <div className="rounded-2xl border border-carbon-800 bg-carbon-950 p-6 text-white space-y-3">
        <div className="flex items-center gap-2 text-brand-500 font-mono font-bold text-[10px] uppercase tracking-[0.08em]">
          <Mail className="h-3.5 w-3.5" />
          <span>{newsletter.badge}</span>
        </div>
        <p className="text-xs text-zinc-300 leading-relaxed">
          {newsletter.description}
        </p>
        <Link
          to="/newsletter"
          className="block rounded-[10px] bg-brand-600 px-3 py-2.5 text-center text-sm font-semibold text-white transition-colors hover:bg-brand-700"
        >
          Subscribe
        </Link>
      </div>
    </aside>
  );
}

export default BlogSidebar;
