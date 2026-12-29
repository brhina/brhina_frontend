import { useState, useMemo } from 'react';
import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { useAuthStore } from '@/core/auth/auth.store';
import { useUIStore } from '@/core/stores/ui.store';
import { useBlogPosts } from '../../application/use-cases/useBlogPosts';
import { useFeaturedPosts } from '../../application/use-cases/useFeaturedPosts';
import { useCreateBlogPost } from '../../application/use-cases/useCreateBlogPost';
import { useUpdateBlogPost } from '../../application/use-cases/useUpdateBlogPost';
import { usePublishBlogPost } from '../../application/use-cases/usePublishBlogPost';
import { useDeleteBlogPost } from '../../application/use-cases/useDeleteBlogPost';
import { BlogPostStatus } from '../../domain/enums/blog-post-status.enum';
import type { BlogPostEntity } from '../../domain/entities/blog-post.entity';
import type { CreateBlogPostDto, UpdateBlogPostDto } from '../../infrastructure/blog.dto';
import { BlogCard } from '../components/BlogCard';
import { BlogTable } from '../components/BlogTable';
import { BlogPostForm } from '../components/BlogPostForm';
import { NewsletterSignupForm } from '@/domains/newsletter/presentation/components/NewsletterSignupForm';
import { Drawer } from '@/shared/ui/drawer';
import { Modal } from '@/shared/ui/modal';
import { Button } from '@/shared/ui/button';
import { cn } from '@/shared/utils/cn';

export function BlogPage() {
  const { user } = useAuthStore();
  const { viewMode, setViewMode } = useUIStore();

  const isStaff = user?.isAdmin || (Array.isArray(user?.permissions) && user.permissions.includes('blog:read'));
  const canWrite = user?.isAdmin || (Array.isArray(user?.permissions) && user.permissions.includes('blog:write'));

  const { data: featuredPosts = [] } = useFeaturedPosts();
  const { data: blogData, isLoading, refetch } = useBlogPosts({
    isAdminView: isStaff,
  });

  const posts = useMemo(() => blogData?.posts || [], [blogData?.posts]);

  const leadPost = featuredPosts[0] ?? posts[0] ?? null;
  const gridPosts = leadPost ? posts.filter((p) => p.id !== leadPost.id) : posts;

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<BlogPostEntity | null>(null);
  const [postToDelete, setPostToDelete] = useState<BlogPostEntity | null>(null);

  const createMutation = useCreateBlogPost();
  const updateMutation = useUpdateBlogPost();
  const publishMutation = usePublishBlogPost();
  const deleteMutation = useDeleteBlogPost();

  const handleOpenCreate = () => {
    setEditingPost(null);
    setIsDrawerOpen(true);
  };

  const handleOpenEdit = (post: BlogPostEntity) => {
    setEditingPost(post);
    setIsDrawerOpen(true);
  };

  const handleCloseDrawer = () => {
    setIsDrawerOpen(false);
    setEditingPost(null);
  };

  const handleFormSubmit = async (dto: CreateBlogPostDto | UpdateBlogPostDto) => {
    if (editingPost?.id) {
      await updateMutation.mutateAsync({ id: editingPost.id, dto: dto as UpdateBlogPostDto });
    } else {
      await createMutation.mutateAsync(dto as CreateBlogPostDto);
    }
    handleCloseDrawer();
    refetch();
  };

  const handlePublishToggle = async (post: BlogPostEntity) => {
    if (!post.id) return;
    const nextStatus = post.status === BlogPostStatus.PUBLISHED ? BlogPostStatus.DRAFT : BlogPostStatus.PUBLISHED;
    await publishMutation.mutateAsync({ id: post.id, dto: { status: nextStatus } });
    refetch();
  };

  const handleConfirmDelete = async () => {
    if (!postToDelete?.id) return;
    await deleteMutation.mutateAsync(postToDelete.id);
    setPostToDelete(null);
    refetch();
  };

  return (
    <div className="w-full bg-white dark:bg-carbon-950">
      {/* Editorial Hero */}
      <section className="w-full border-b border-concrete-200 dark:border-carbon-800">
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-10 pb-8 sm:pt-14 sm:pb-10">
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5">
            <div className="space-y-3 max-w-2xl">
              <span className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-brand-700 dark:text-brand-400">
                Blog
              </span>
              <h1 className="font-display text-4xl sm:text-5xl font-extrabold leading-[1.06] tracking-[-0.035em] text-carbon-950 dark:text-white text-balance">
                Notes from building software.
              </h1>
            </div>
            <div className="flex flex-col lg:items-end gap-3.5 max-w-sm">
              <p className="text-[15px] leading-6 text-graphite-600 dark:text-slate-300 lg:text-right">
                Practical guides, product updates, and lessons from our team.
              </p>
              {(isStaff || canWrite) && (
                <div className="flex items-center gap-2 shrink-0">
                  {isStaff && (
                    <div className="flex items-center rounded-xl bg-concrete-100 p-0.5 dark:bg-carbon-900 border border-concrete-200 dark:border-carbon-800">
                      <button
                        type="button"
                        onClick={() => setViewMode('grid')}
                        className={cn(
                          'flex items-center rounded-lg px-2.5 py-1 text-xs font-semibold cursor-pointer transition',
                          viewMode === 'grid'
                            ? 'bg-white text-carbon-950 shadow-xs dark:bg-carbon-800 dark:text-white'
                            : 'text-graphite-600 dark:text-zinc-400',
                        )}
                        title="Grid Showcase"
                      >
                        <span>Grid</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setViewMode('table')}
                        className={cn(
                          'flex items-center rounded-lg px-2.5 py-1 text-xs font-semibold cursor-pointer transition',
                          viewMode === 'table'
                            ? 'bg-white text-carbon-950 shadow-xs dark:bg-carbon-800 dark:text-white'
                            : 'text-graphite-600 dark:text-zinc-400',
                        )}
                        title="Management Table"
                      >
                        <span>Table</span>
                      </button>
                    </div>
                  )}

                  {canWrite && (
                    <Button type="button" variant="primary" size="sm" onClick={handleOpenCreate}>
                      New Article
                    </Button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 space-y-10">
        {/* Main Content */}
        {viewMode === 'table' && isStaff ? (
          <BlogTable
            posts={posts}
            onEdit={handleOpenEdit}
            onDelete={(post) => setPostToDelete(post)}
            onPublishToggle={handlePublishToggle}
            isLoading={isLoading}
          />
        ) : (
          <div className="space-y-12">
            {/* Dark Carbon Featured Dispatch */}
            {leadPost && !isLoading && (
              <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch gap-8 lg:gap-11 rounded-[20px] bg-carbon-950 p-6 sm:p-9 text-white dark:border dark:border-carbon-800">
                <div className="flex flex-col justify-between gap-6 lg:col-span-7">
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-800 bg-brand-950/90 px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.06em] text-brand-300">
                        <span className="h-1.5 w-1.5 rounded-full bg-brand-500" aria-hidden="true" />
                        Featured Article
                      </span>
                      <span className="font-mono text-[11px] uppercase tracking-[0.05em] text-zinc-400">
                        {leadPost.categoryName || 'Engineering'}
                        {leadPost.readingTime ? ` · ${leadPost.readingTime} min read` : ''}
                      </span>
                    </div>
                    <h2 className="font-display text-3xl sm:text-[34px] font-extrabold leading-[1.12] tracking-[-0.025em] text-white">
                      <Link to={`/blog/${leadPost.slug}`} className="hover:text-brand-300 transition-colors">
                        {leadPost.title}
                      </Link>
                    </h2>
                    {leadPost.excerpt && (
                      <p className="text-[15px] leading-6 text-zinc-400 max-w-xl line-clamp-3">
                        {leadPost.excerpt}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 border-t border-carbon-800 pt-5">
                    <span className="text-[13px] text-zinc-400">
                      {leadPost.publishedAt
                        ? new Date(leadPost.publishedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                        : 'Veyroo Engineering Team'}
                    </span>
                    <Link
                      to={`/blog/${leadPost.slug}`}
                      className="inline-flex items-center gap-2 rounded-[10px] bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
                    >
                      <span>Read article</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                </div>

                <Link
                  to={`/blog/${leadPost.slug}`}
                  className="lg:col-span-5 group block overflow-hidden rounded-[14px] bg-carbon-900"
                >
                  <div className="h-56 sm:h-64 overflow-hidden">
                    <img
                      src={leadPost.coverImage || '/visuals/ai-pipeline.jpg'}
                      alt={leadPost.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                </Link>
              </div>
            )}

            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-96 animate-pulse rounded-2xl bg-concrete-100 dark:bg-carbon-900" />
                ))}
              </div>
            ) : gridPosts.length === 0 && !leadPost ? (
              <div className="rounded-2xl border border-dashed border-concrete-300 p-12 text-center dark:border-carbon-800">
                <h3 className="font-display text-lg font-bold text-carbon-950 dark:text-white">No articles found</h3>
                <p className="mt-1 text-sm text-graphite-600 dark:text-slate-400">
                  Check back soon for new engineering dispatches.
                </p>
                {canWrite && (
                  <Button type="button" variant="primary" size="sm" onClick={handleOpenCreate} className="mt-4">
                    Create the First Article
                  </Button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {gridPosts.map((post) => (
                  <BlogCard
                    key={post.id || post.slug}
                    post={post}
                    onEdit={handleOpenEdit}
                    showAdminActions={canWrite}
                  />
                ))}
              </div>
            )}

            {/* Inline Newsletter Dispatch Strip */}
            <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-6 rounded-[20px] border border-concrete-200 bg-concrete-100 p-7 sm:p-10 dark:border-carbon-800 dark:bg-carbon-900">
              <div className="lg:col-span-7 space-y-1.5">
                <span className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-brand-700 dark:text-brand-400">
                  Monthly Dispatch
                </span>
                <h2 className="font-display text-2xl sm:text-[26px] font-extrabold tracking-[-0.02em] text-carbon-950 dark:text-white">
                  Practical ideas for your business &amp; engineering team.
                </h2>
              </div>
              <div className="lg:col-span-5 @container">
                <NewsletterSignupForm source="blog_page" compact />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Create / Edit Article Drawer */}
      <Drawer
        isOpen={isDrawerOpen}
        onClose={handleCloseDrawer}
        title={editingPost ? 'Edit Blog Article' : 'Compose New Article'}
        description={
          editingPost
            ? `Editing "${editingPost.title}"`
            : 'Author high-impact engineering articles with full rich-text formatting.'
        }
        size="xl"
      >
        <BlogPostForm
          initialData={editingPost}
          onSubmit={handleFormSubmit}
          onCancel={handleCloseDrawer}
          isLoading={createMutation.isPending || updateMutation.isPending}
        />
      </Drawer>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(postToDelete)}
        onClose={() => setPostToDelete(null)}
        title="Delete Blog Article"
        description="Are you sure you want to permanently delete this article? This action cannot be undone."
      >
        <div className="space-y-4">
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">"{postToDelete?.title}"</p>
          <div className="flex items-center justify-end gap-3 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setPostToDelete(null)} disabled={deleteMutation.isPending}>
              Cancel
            </Button>
            <Button type="button" variant="danger" size="sm" onClick={handleConfirmDelete} isLoading={deleteMutation.isPending}>
              Confirm Delete
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default BlogPage;
export { BlogPage as Component };
