import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router';
import {
  Clock,
  CheckCircle2,
  Package,
} from 'lucide-react';
import { isFallbackId } from '@/core/cache/fallback.utils';
import { useService } from '../../application/use-cases/useService';
import { useUpdateService } from '../../application/use-cases/useUpdateService';
import { useDeleteService } from '../../application/use-cases/useDeleteService';
import type { UpdateServiceDto } from '../../infrastructure/services.dto';
import { ServiceCategoryBadge } from '../components/ServiceCategoryBadge';
import { ServiceForm } from '../components/ServiceForm';
import { PermissionGate } from '@/core/auth/guards/PermissionGate';
import { NotFoundError } from '@/core/errors/AppError';
import {
  RevealSection,
} from '@/shared/ui/motion';
import { getServiceCoverImage, getServiceFallbackVisual } from '../../domain/service-visuals';
import { Drawer } from '@/shared/ui/drawer';
import { Modal } from '@/shared/ui/modal';
import { Button } from '@/shared/ui/button';
import { Badge } from '@/shared/ui/badge';
import { Card, CardHeader, CardTitle, CardContent } from '@/shared/ui/card';

export function ServiceDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();

  const { data: service, isLoading, error, refetch } = useService(slug);
  const updateMutation = useUpdateService();
  const deleteMutation = useDeleteService();

  const [isEditDrawerOpen, setIsEditDrawerOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const handleUpdate = (dto: UpdateServiceDto) => {
    if (!service?.id) return;
    updateMutation.mutate({ id: service.id, dto }, {
      onSuccess: (saved) => {
        setIsEditDrawerOpen(false);
        if (saved.status !== 'active') {
          navigate('/services', { replace: true });
        } else if (saved.slug !== slug) {
          navigate(`/services/${saved.slug}`, { replace: true });
        }
      },
    });
  };

  const handleDelete = () => {
    if (!service?.id) return;
    deleteMutation.mutate(service.id, {
      onSuccess: () => navigate('/services', { replace: true }),
    });
  };

  if (isLoading) {
    return (
      <div className="w-full px-4 py-16 text-center">
        <div className="inline-block h-8 w-8 animate-spin rounded-full border-3 border-brand-500 border-t-transparent" />
        <p className="mt-3 text-sm text-slate-500">Loading service details...</p>
      </div>
    );
  }

  if ((error instanceof NotFoundError) || !service || (error && isLoading)) {
    const missing = error instanceof NotFoundError;
    return (
      <div role="alert" className="mx-auto max-w-xl px-4 py-20 text-center">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
          {missing ? 'Service Not Found' : 'Could not load this service'}
        </h2>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          {missing ? 'This service is no longer available at this address.' : 'Please try again to see the latest details.'}
        </p>
        <div className="mt-6 flex justify-center gap-2">
          {!missing && <Button size="sm" onClick={() => refetch()}>Try again</Button>}
          <Link to="/services">
            <Button variant="primary" size="sm">
              <span>Back to Services</span>
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const isFallback = isFallbackId(service.id);

  return (
    <div className="max-w-7xl mx-auto w-full px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Staff Inline Control Header */}
      {!isFallback && (
      <PermissionGate permission="services:write">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-brand-200 bg-brand-50/70 p-4 dark:border-brand-800/50 dark:bg-brand-950/20">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-800 dark:text-brand-300">
              Staff Controls:
            </span>
            <Badge
              variant={service.status === 'active' ? 'success' : 'neutral'}
              size="sm"
              className="capitalize font-mono text-xs"
            >
              Status: {service.status}
            </Badge>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={() => setIsEditDrawerOpen(true)}
            >
              <span>Edit Service</span>
            </Button>

            <PermissionGate permission="services:delete">
              <Button
                type="button"
                variant="danger"
                size="xs"
                onClick={() => setIsDeleteModalOpen(true)}
              >
                <span>Delete</span>
              </Button>
            </PermissionGate>
          </div>
        </div>
      </PermissionGate>
      )}

      {/* Hero Header */}
      <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-12 border-b border-concrete-200 dark:border-carbon-800 pb-8">
        <div className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <ServiceCategoryBadge category={service.category} />
            {service.isFeatured && (
              <Badge variant="warning" size="sm">
                Featured
              </Badge>
            )}
          </div>

          <h1 className="font-display text-3xl font-extrabold tracking-[-0.03em] text-carbon-950 sm:text-5xl dark:text-white text-balance">
            {service.name}
          </h1>

          <p className="text-lg text-graphite-600 dark:text-zinc-300 max-w-2xl leading-relaxed">
            {service.tagline}
          </p>
        </div>

        <div className="lg:col-span-5">
          <div className="aspect-[16/10] w-full overflow-hidden rounded-2xl bg-concrete-100 dark:bg-carbon-900">
            <img
              src={getServiceCoverImage(service)}
              alt={service.name}
              onError={(e) => {
                e.currentTarget.src = getServiceFallbackVisual(service.category, service.slug);
              }}
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </div>

      {/* Main Grid: Left Details & Right Next Steps */}
      <div className="grid grid-cols-1 lg:grid-cols-12 items-start gap-8">
        {/* Left Specification (8 Columns) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Overview */}
          <RevealSection>
            <section className="space-y-3 rounded-2xl border border-concrete-200 bg-white p-6 sm:p-8 dark:border-carbon-800 dark:bg-carbon-900">
              <h2 className="font-display text-lg font-bold text-carbon-950 dark:text-white">
                How this helps
              </h2>
              <div className="prose prose-zinc dark:prose-invert max-w-none text-sm sm:text-[15px] text-graphite-600 dark:text-zinc-300 leading-relaxed whitespace-pre-line">
                {service.description}
              </div>
            </section>
          </RevealSection>

          {/* Scope & Capabilities (Features) */}
          {service.features && service.features.length > 0 && (
            <RevealSection delay={0.05}>
              <section className="space-y-4 rounded-2xl border border-concrete-200 bg-white p-6 sm:p-8 dark:border-carbon-800 dark:bg-carbon-900">
                <h2 className="font-display text-lg font-bold text-carbon-950 dark:text-white flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-brand-600" />
                  <span>What’s included</span>
                </h2>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  {service.features.map((feat, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 rounded-xl border border-concrete-200/80 bg-concrete-100 p-3.5 text-xs sm:text-[13px] font-medium text-carbon-900 dark:border-carbon-800 dark:bg-carbon-950/60 dark:text-zinc-200"
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-brand-600 mt-1.5 shrink-0" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </section>
            </RevealSection>
          )}

          {/* Deliverables */}
          {service.deliverables && service.deliverables.length > 0 && (
            <RevealSection delay={0.1}>
              <section className="space-y-4 rounded-2xl border border-concrete-200 bg-white p-6 sm:p-8 dark:border-carbon-800 dark:bg-carbon-900">
                <h2 className="font-display text-lg font-bold text-carbon-950 dark:text-white flex items-center gap-2">
                  <Package className="h-5 w-5 text-brand-600" />
                  <span>What you’ll receive</span>
                </h2>
                <div className="space-y-2.5 pt-1">
                  {service.deliverables.map((deliv, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-3 rounded-xl border border-concrete-200 bg-concrete-100/70 px-4 py-3 text-xs sm:text-[13px] text-carbon-900 dark:border-carbon-800 dark:bg-carbon-950/50 dark:text-zinc-200"
                    >
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      <span className="font-medium">{deliv}</span>
                    </div>
                  ))}
                </div>
              </section>
            </RevealSection>
          )}
        </div>

        {/* Right Summary & Booking CTA (4 Columns — Sticky Carbon Card) */}
        <div className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
          <Card className="border-carbon-800 bg-carbon-950 text-white shadow-xl">
            <CardHeader className="pb-4 border-b border-carbon-800">
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-brand-400">
                Next Steps
              </p>
              <CardTitle className="font-display text-lg text-white">Timeline &amp; booking</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6 pt-5">
              {/* Timeline */}
              {service.estimatedTimeline && (
                <div className="flex items-center gap-3 rounded-xl border border-carbon-800 bg-carbon-900 px-3.5 py-2.5 text-xs text-zinc-300">
                  <Clock className="h-4 w-4 text-brand-400 shrink-0" />
                  <span>Estimated time <strong className="text-white">{service.estimatedTimeline}</strong></span>
                </div>
              )}

              {/* CTAs */}
              <div className="space-y-2.5 pt-1">
                {service.category === 'training' ? (
                  <>
                    <Link
                      to={`/consultations?book=true&type=training&topic=${encodeURIComponent(service.name)}&service=${service.slug}`}
                      className="w-full block"
                    >
                      <Button variant="primary" size="md" className="w-full">
                        <span>Request team training</span>
                      </Button>
                    </Link>

                    <Link
                      to={`/contact?subject=${encodeURIComponent('Training request for ' + service.name)}`}
                      className="w-full block"
                    >
                      <Button variant="outline" size="md" className="w-full border-carbon-800 bg-carbon-900 text-white hover:bg-carbon-800 hover:text-white">
                        <span>Ask about training topics</span>
                      </Button>
                    </Link>
                  </>
                ) : (
                  <>
                    <Link to={`/consultations?book=true&service=${encodeURIComponent(service.slug)}`} className="w-full block">
                      <Button variant="primary" size="md" className="w-full">
                        <span>Discuss your project</span>
                      </Button>
                    </Link>

                    <Link to={`/leads?service=${encodeURIComponent(service.slug)}`} className="w-full block">
                      <Button variant="outline" size="md" className="w-full border-carbon-800 bg-carbon-900 text-white hover:bg-carbon-800 hover:text-white">
                        <span>Request a quote</span>
                      </Button>
                    </Link>
                  </>
                )}
              </div>

              <p className="text-[11px] text-center text-zinc-400 leading-relaxed">
                {service.category === 'training'
                  ? 'Tell us how many people will attend and what they want to learn.'
                  : 'Tell us what you want to change. We’ll discuss the work and timing with you.'}
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Edit Service Drawer */}
      <Drawer
        isOpen={isEditDrawerOpen}
        onClose={() => setIsEditDrawerOpen(false)}
        title="Edit Service Offering"
        description={`Updating "${service.name}"`}
        size="xl"
      >
        <ServiceForm
          key={service.id}
          initialData={service}
          onSubmit={handleUpdate}
          onCancel={() => setIsEditDrawerOpen(false)}
          isLoading={updateMutation.isPending}
        />
      </Drawer>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Delete Service Offering"
        description="Are you sure you want to permanently delete this offering? This action cannot be reversed."
      >
        <div className="space-y-4">
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
            "{service.name}"
          </p>
          <div className="flex items-center justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsDeleteModalOpen(false)}
              disabled={deleteMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="danger"
              size="sm"
              onClick={handleDelete}
              isLoading={deleteMutation.isPending}
            >
              Confirm Delete
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default ServiceDetailPage;
export { ServiceDetailPage as Component };
