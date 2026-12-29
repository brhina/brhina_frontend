import { useState, useMemo } from 'react';
import { MessageSquare } from 'lucide-react';
import { useAuthStore } from '@/core/auth/auth.store';
import { useTestimonials } from '../../application/use-cases/useTestimonials';
import { useAdminTestimonials } from '../../application/use-cases/useAdminTestimonials';
import { useFeaturedTestimonials } from '../../application/use-cases/useFeaturedTestimonials';
import { useSubmitTestimonial } from '../../application/use-cases/useSubmitTestimonial';
import { useApproveTestimonial } from '../../application/use-cases/useApproveTestimonial';
import { useRejectTestimonial } from '../../application/use-cases/useRejectTestimonial';
import { useUpdateTestimonial } from '../../application/use-cases/useUpdateTestimonial';
import { useDeleteTestimonial } from '../../application/use-cases/useDeleteTestimonial';
import type { TestimonialEntity } from '../../domain/entities/testimonial.entity';
import type { CreateTestimonialDto, UpdateTestimonialDto } from '../../infrastructure/testimonials.dto';
import { StarRating } from '../components/StarRating';
import { TestimonialCard } from '../components/TestimonialCard';
import { TestimonialCarousel } from '../components/TestimonialCarousel';
import { TestimonialForm } from '../components/TestimonialForm';
import { Button } from '@/shared/ui/button';
import { FilterSelect } from '@/shared/ui/filter';
import { Modal } from '@/shared/ui/modal';
import { Drawer } from '@/shared/ui/drawer';
import { Skeleton } from '@/shared/ui/skeleton';
import { useTestimonialsPageContent } from '@/domains/settings/application/use-cases/usePageContent';

export function TestimonialsPage() {
  const { user } = useAuthStore();

  const isStaff =
    user?.isAdmin ||
    (Array.isArray(user?.permissions) &&
      (user.permissions.includes('testimonials:read') ||
        user.permissions.includes('testimonials:approve')));

  const canModerate =
    user?.isAdmin ||
    (Array.isArray(user?.permissions) &&
      (user.permissions.includes('testimonials:write') ||
        user.permissions.includes('testimonials:approve')));

  // State
  const [activeTab, setActiveTab] = useState<'wall' | 'pending' | 'rejected'>('wall');

  // Modals & Drawers
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
  const [isEditDrawerOpen, setIsEditDrawerOpen] = useState(false);
  const [editingTestimonial, setEditingTestimonial] = useState<TestimonialEntity | null>(null);
  const [testimonialToDelete, setTestimonialToDelete] = useState<TestimonialEntity | null>(null);

  // Queries
  const { data: publicList = [], isLoading: isLoadingPublic } = useTestimonials({});

  const { data: featuredList = [] } = useFeaturedTestimonials();

  // Admin query for all / moderation queue
  const { data: adminData, isLoading: isLoadingAdmin } = useAdminTestimonials({}, isStaff);

  const adminList = useMemo(() => adminData?.items || [], [adminData?.items]);

  // Mutations
  const submitMutation = useSubmitTestimonial();
  const approveMutation = useApproveTestimonial();
  const rejectMutation = useRejectTestimonial();
  const updateMutation = useUpdateTestimonial();
  const deleteMutation = useDeleteTestimonial();

  // Moderation counts
  const pendingCount = useMemo(() => {
    return adminList.filter((t) => t.status === 'pending').length;
  }, [adminList]);

  const rejectedCount = useMemo(() => {
    return adminList.filter((t) => t.status === 'rejected').length;
  }, [adminList]);

  // Display list depending on activeTab
  const sortedDisplayItems = useMemo(() => {
    let sourceList: TestimonialEntity[] = [];

    if (isStaff && activeTab === 'pending') {
      sourceList = adminList.filter((t) => t.status === 'pending');
    } else if (isStaff && activeTab === 'rejected') {
      sourceList = adminList.filter((t) => t.status === 'rejected');
    } else {
      sourceList = isStaff ? adminList.filter((t) => t.status === 'approved') : publicList;
    }

    return [...sourceList].sort((a, b) => b.rating - a.rating);
  }, [activeTab, isStaff, adminList, publicList]);

  // Average rating
  const avgRating = useMemo(() => {
    const list = publicList.length > 0 ? publicList : adminList;
    if (list.length === 0) return 5.0;
    const sum = list.reduce((acc, curr) => acc + curr.rating, 0);
    return (sum / list.length).toFixed(1);
  }, [publicList, adminList]);

  // Handlers
  const handlePublicSubmit = async (dto: CreateTestimonialDto | UpdateTestimonialDto) => {
    await submitMutation.mutateAsync(dto as CreateTestimonialDto);
    setIsSubmitModalOpen(false);
  };

  const handleAdminSubmit = async (dto: CreateTestimonialDto | UpdateTestimonialDto) => {
    if (editingTestimonial) {
      await updateMutation.mutateAsync({ id: editingTestimonial.id, dto });
    }
    setIsEditDrawerOpen(false);
    setEditingTestimonial(null);
  };

  const handleApprove = async (t: TestimonialEntity) => {
    await approveMutation.mutateAsync(t.id);
  };

  const handleReject = async (t: TestimonialEntity) => {
    await rejectMutation.mutateAsync(t.id);
  };

  const handleEdit = (t: TestimonialEntity) => {
    setEditingTestimonial(t);
    setIsEditDrawerOpen(true);
  };

  const handleDeletePrompt = (t: TestimonialEntity) => {
    setTestimonialToDelete(t);
  };

  const handleConfirmDelete = async () => {
    if (!testimonialToDelete) return;
    await deleteMutation.mutateAsync(testimonialToDelete.id);
    setTestimonialToDelete(null);
  };

  const isLoading = isStaff ? isLoadingAdmin : isLoadingPublic;
  const { content: bannerContent, isLoading: isLoadingSettings } = useTestimonialsPageContent();

  return (
    <div className="max-w-7xl mx-auto w-full px-4 py-8 sm:px-6 lg:px-8 space-y-10">
      {/* Editorial Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-concrete-200 dark:border-carbon-800 pb-8">
        <div className="space-y-3 max-w-2xl">
          <span className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-brand-700 dark:text-brand-400">
            Client Stories
          </span>
          {isLoadingSettings ? (
            <div className="space-y-2.5 animate-pulse">
              <div className="h-10 w-72 rounded-lg bg-concrete-200 dark:bg-carbon-800" />
              <div className="h-5 w-96 max-w-full rounded-lg bg-concrete-200/70 dark:bg-carbon-800/70" />
            </div>
          ) : (
            <>
              <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-[-0.03em] text-carbon-950 dark:text-white text-balance">
                {bannerContent.banner.title || 'What our clients say'}
              </h1>
              {bannerContent.banner.description && (
                <p className="text-[15px] leading-6 text-graphite-600 dark:text-slate-300">
                  {bannerContent.banner.description}
                </p>
              )}
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div className="inline-flex items-center gap-2 bg-concrete-100 dark:bg-carbon-900 px-3.5 py-2 rounded-xl border border-concrete-200 dark:border-carbon-800">
            <StarRating rating={5} size="sm" />
            <span className="text-sm font-bold text-carbon-950 dark:text-white">
              {avgRating} / 5.0
            </span>
          </div>
          <Button
            variant="primary"
            size="sm"
            onClick={() => setIsSubmitModalOpen(true)}
          >
            <span>Submit Review</span>
          </Button>
        </div>
      </div>

      {/* Featured Testimonials Carousel */}
      {featuredList.length > 0 && activeTab === 'wall' && (
        <TestimonialCarousel testimonials={featuredList} />
      )}

      {/* Moderation Queue (Staff) */}
      {(isStaff || sortedDisplayItems.length > 0) && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-concrete-200 dark:border-carbon-800 pb-4">
          {isStaff ? (
            <div className="w-full sm:w-72">
              <FilterSelect
                label="Moderation Queue"
                value={activeTab}
                onChange={(e) => setActiveTab(e.target.value as 'wall' | 'pending' | 'rejected')}
                options={[
                  { value: 'wall', label: 'Public Wall of Love' },
                  { value: 'pending', label: 'Pending Moderation Queue', count: pendingCount },
                  { value: 'rejected', label: 'Rejected', count: rejectedCount },
                ]}
              />
            </div>
          ) : (
            <span className="text-xs font-mono uppercase tracking-[0.06em] text-graphite-500 dark:text-zinc-400">
              {sortedDisplayItems.length} {sortedDisplayItems.length === 1 ? 'Review' : 'Reviews'}
            </span>
          )}
        </div>
      )}

      {/* Loading Skeletons */}
      {isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="rounded-3xl border border-slate-200 dark:border-slate-800 p-6 space-y-4"
            >
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-16 w-full" />
              <div className="flex items-center gap-3 pt-2">
                <Skeleton className="h-10 w-10 rounded-full" />
                <div className="space-y-1">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-3 w-32" />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!isLoading && sortedDisplayItems.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-200 p-12 text-center dark:border-slate-800">
          <MessageSquare className="mx-auto h-10 w-10 text-slate-400 mb-3" />
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">
            {activeTab === 'pending'
              ? 'Moderation Queue Clear'
              : 'No Testimonials Found'}
          </h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
            {activeTab === 'pending'
              ? 'All submitted client reviews have been processed and verified.'
              : 'No testimonials have been published yet.'}
          </p>
        </div>
      )}

      {/* Grid of Testimonials */}
      {!isLoading && sortedDisplayItems.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {sortedDisplayItems.map((testimonial) => (
            <TestimonialCard
              key={testimonial.id}
              testimonial={testimonial}
              canModerate={canModerate}
              onApprove={handleApprove}
              onReject={handleReject}
              onEdit={handleEdit}
              onDelete={handleDeletePrompt}
            />
          ))}
        </div>
      )}

      {/* Public Review Submission Modal */}
      <Modal
        isOpen={isSubmitModalOpen}
        onClose={() => setIsSubmitModalOpen(false)}
        title="Submit Your Client Review"
        size="xl"
      >
        <TestimonialForm
          onSubmit={handlePublicSubmit}
          onCancel={() => setIsSubmitModalOpen(false)}
          isLoading={submitMutation.isPending}
          isAdminMode={false}
        />
      </Modal>

      {/* Staff Edit Drawer */}
      <Drawer
        isOpen={isEditDrawerOpen}
        onClose={() => setIsEditDrawerOpen(false)}
        title={`Edit Review: ${editingTestimonial?.author || 'Testimonial'}`}
        size="xl"
      >
        <TestimonialForm
          initialData={editingTestimonial}
          onSubmit={handleAdminSubmit}
          onCancel={() => setIsEditDrawerOpen(false)}
          isLoading={updateMutation.isPending}
          isAdminMode={true}
        />
      </Drawer>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(testimonialToDelete)}
        onClose={() => setTestimonialToDelete(null)}
        title="Delete Testimonial"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Are you sure you want to permanently delete the review by{' '}
            <strong className="text-slate-900 dark:text-white">
              "{testimonialToDelete?.author}"
            </strong>
            ? This action cannot be undone.
          </p>
          <div className="flex items-center justify-end gap-3 pt-4">
            <Button
              variant="outline"
              onClick={() => setTestimonialToDelete(null)}
              disabled={deleteMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={handleConfirmDelete}
              isLoading={deleteMutation.isPending}
            >
              Delete Review
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default TestimonialsPage;
export { TestimonialsPage as Component };
