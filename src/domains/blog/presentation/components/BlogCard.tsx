import { Link } from 'react-router';
import { Clock, Eye, Heart, Calendar } from 'lucide-react';
import type { BlogPostEntity } from '../../domain/entities/blog-post.entity';
import { BlogPostStatus } from '../../domain/enums/blog-post-status.enum';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import { PermissionGate } from '@/core/auth/guards/PermissionGate';
import { Tilt3DCard } from '@/shared/ui/motion';

export interface BlogCardProps {
  post: BlogPostEntity;
  onEdit?: (post: BlogPostEntity) => void;
  showAdminActions?: boolean;
}

export function BlogCard({ post, onEdit, showAdminActions = true }: BlogCardProps) {
  const formattedDate = post.publishedAt
    ? new Date(post.publishedAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : post.createdAt
      ? new Date(post.createdAt).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        })
      : 'Unpublished';

  return (
    <Tilt3DCard maxTilt={3} className="rounded-2xl">
      <article className="group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-concrete-200 border-t-2 border-t-concrete-300 bg-white p-6 transition-colors hover:border-concrete-300 hover:border-t-brand-500 dark:border-carbon-800 dark:border-t-carbon-700 dark:bg-carbon-900 dark:hover:border-zinc-700 dark:hover:border-t-brand-500">
        {/* Top Meta Header (Zero Redundant Thumbnail Clutter) */}
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {post.categoryName && (
                <Badge variant="brand" size="sm" className="font-mono text-[10px] font-bold uppercase tracking-wider">
                  {post.categoryName}
                </Badge>
              )}
              {post.status !== BlogPostStatus.PUBLISHED && (
                <Badge variant="neutral" size="sm" className="capitalize">
                  {post.status}
                </Badge>
              )}
            </div>

            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 font-mono text-[10px] text-graphite-500 dark:text-zinc-400">
                <Clock className="h-3 w-3" />
                <span>{post.readingTime} min</span>
              </span>

              {showAdminActions && onEdit && (
                <PermissionGate permission="blog:write">
                  <Button
                    type="button"
                    variant="secondary"
                    size="xs"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      onEdit(post);
                    }}
                    title="Edit Post"
                  >
                    <span>Edit</span>
                  </Button>
                </PermissionGate>
              )}
            </div>
          </div>

          {/* Title Link */}
          <h3 className="font-display text-xl font-bold leading-snug tracking-[-0.02em] text-carbon-950 transition-colors group-hover:text-brand-600 dark:text-white dark:group-hover:text-brand-400 line-clamp-2">
            <Link to={`/blog/${post.slug}`}>
              {post.title}
            </Link>
          </h3>

          {/* Excerpt */}
          <p className="text-sm text-graphite-600 dark:text-zinc-300 line-clamp-2 leading-relaxed">
            {post.excerpt}
          </p>
        </div>

        {/* Card Footer: Date, Author + Metrics */}
        <div className="mt-6 pt-4 border-t border-concrete-200 dark:border-carbon-800 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 font-mono text-[11px] text-graphite-500 dark:text-zinc-400">
            <Calendar className="h-3.5 w-3.5 shrink-0" />
            <span>{formattedDate}</span>
          </div>

          <div className="flex items-center gap-3 text-graphite-500 dark:text-zinc-400">
            <span className="flex items-center gap-1 font-mono text-[11px]">
              <Eye className="h-3.5 w-3.5" />
              <span>{post.viewCount}</span>
            </span>
            <span className="flex items-center gap-1 font-mono text-[11px]">
              <Heart className="h-3.5 w-3.5" />
              <span>{post.likeCount}</span>
            </span>
            <Link
              to={`/blog/${post.slug}`}
              className="ml-1 font-mono text-[11px] font-bold text-brand-600 hover:text-brand-700 dark:text-brand-400"
              aria-label={`Read ${post.title}`}
            >
              <span>Read →</span>
            </Link>
          </div>
        </div>
      </article>
    </Tilt3DCard>
  );
}

export default BlogCard;
