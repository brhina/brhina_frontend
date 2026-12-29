import { useState } from 'react';
import { Calendar, Clock, Eye } from 'lucide-react';
import type { BlogPostEntity } from '../../domain/entities/blog-post.entity';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import { toast } from '@/shared/ui/toast/toast.store';
import { sanitizeHtml } from '@/shared/utils/sanitize-html';
import { RevealSection } from '@/shared/ui/motion';

export interface BlogPostContentProps {
  post: BlogPostEntity;
  onLike?: () => void;
  isLiking?: boolean;
}

export function BlogPostContent({ post, onLike, isLiking = false }: BlogPostContentProps) {
  const [copied, setCopied] = useState(false);

  const formattedDate = post.publishedAt
    ? new Date(post.publishedAt).toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      })
    : post.createdAt
      ? new Date(post.createdAt).toLocaleDateString('en-US', {
          month: 'long',
          day: 'numeric',
          year: 'numeric',
        })
      : 'Unpublished';

  const handleShare = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      toast.success('Article link copied to clipboard!', 'Link Copied');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="w-full space-y-10">
      {/* Header + Cover Visual */}
      <header className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-12 border-b border-concrete-200 dark:border-carbon-800 pb-10">
        <div className="lg:col-span-7 space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            {post.categoryName && (
              <Badge variant="info" size="md" className="font-mono text-[10px] font-bold uppercase tracking-wider">
                {post.categoryName}
              </Badge>
            )}
            {post.isFeatured && (
              <Badge variant="warning" size="md" className="font-mono text-[10px] font-bold uppercase tracking-wider">
                Featured
              </Badge>
            )}
          </div>

          <h1 className="font-display text-3xl font-extrabold tracking-[-0.03em] sm:text-4xl lg:text-5xl text-carbon-950 dark:text-white leading-[1.1] text-balance">
            {post.title}
          </h1>

          {post.excerpt && (
            <p className="text-base sm:text-lg text-graphite-600 dark:text-zinc-300 leading-relaxed max-w-2xl">
              {post.excerpt}
            </p>
          )}

          {/* Metadata Bar */}
          <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-graphite-500 dark:text-zinc-400 pt-1">
            <span className="flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" />
              <span>{formattedDate}</span>
            </span>
            <span>&bull;</span>
            <span className="flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" />
              <span>{post.readingTime} min read</span>
            </span>
            <span>&bull;</span>
            <span className="flex items-center gap-1.5">
              <Eye className="h-3.5 w-3.5" />
              <span>{post.viewCount} views</span>
            </span>
          </div>
        </div>

        {/* Borderless Cover Visual */}
        <div className="lg:col-span-5">
          <div className="aspect-[16/10] w-full overflow-hidden rounded-2xl bg-concrete-100 dark:bg-carbon-900">
            <img
              src={post.coverImage || '/visuals/ai-pipeline.jpg'}
              alt={post.title}
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </header>

      {/* Main Content + Sticky Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 items-start gap-10">
        <RevealSection className="lg:col-span-8">
          <div
            className="prose prose-zinc prose-lg dark:prose-invert max-w-none prose-headings:font-display prose-headings:font-bold prose-headings:tracking-tight prose-a:text-brand-600 prose-pre:bg-carbon-950 prose-pre:text-zinc-100 dark:prose-pre:bg-carbon-950 prose-img:rounded-xl leading-relaxed"
            dangerouslySetInnerHTML={{ __html: sanitizeHtml(post.content) }}
          />
        </RevealSection>

        <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
          {/* Author & Actions */}
          <div className="rounded-2xl border border-concrete-200 bg-concrete-100/80 p-6 dark:border-carbon-800 dark:bg-carbon-900 space-y-5">
            <div className="flex items-center gap-3.5">
              {post.authorAvatar ? (
                <img
                  src={post.authorAvatar}
                  alt={post.authorName || 'Author'}
                  className="h-12 w-12 rounded-full object-cover ring-2 ring-brand-500/30 shrink-0"
                />
              ) : (
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-carbon-950 font-display text-base font-bold text-white dark:bg-brand-600 shrink-0">
                  {(post.authorName || 'V')[0]}
                </div>
              )}
              <div>
                <div className="font-display font-bold text-sm text-carbon-950 dark:text-white">
                  {post.authorName || 'Veyroo Engineering'}
                </div>
                <div className="text-xs text-graphite-600 dark:text-zinc-400">
                  Veyroo Tech
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5 pt-3 border-t border-concrete-200 dark:border-carbon-800">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onLike}
                isLoading={isLiking}
                className="flex-1 justify-center hover:text-brand-500 hover:border-brand-500/50"
              >
                <span>Like ({post.likeCount})</span>
              </Button>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleShare}
                className="flex-1 justify-center"
              >
                <span>{copied ? 'Copied' : 'Share'}</span>
              </Button>
            </div>
          </div>

          {/* Topics */}
          {post.tags && post.tags.length > 0 && (
            <div className="rounded-2xl border border-concrete-200 bg-white p-6 dark:border-carbon-800 dark:bg-carbon-900 space-y-3">
              <span className="block font-mono text-[11px] font-bold text-graphite-500 dark:text-zinc-400 uppercase tracking-[0.08em]">
                Topics
              </span>
              <div className="flex flex-wrap gap-2">
                {post.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md bg-brand-500/10 border border-brand-500/20 px-2.5 py-1 font-mono text-xs font-medium text-brand-700 dark:bg-brand-500/15 dark:text-brand-400 dark:border-brand-500/30"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

export default BlogPostContent;
