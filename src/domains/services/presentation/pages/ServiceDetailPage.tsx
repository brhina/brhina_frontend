import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router';
import {
  Clock,
  CheckCircle2,
  Code2,
  Package,
} from 'lucide-react';
import { useService } from '../../application/use-cases/useService';
import { useUpdateService } from '../../application/use-cases/useUpdateService';
import { useDeleteService } from '../../application/use-cases/useDeleteService';
import type { UpdateServiceDto } from '../../infrastructure/services.dto';
import { ServiceCategoryBadge } from '../components/ServiceCategoryBadge';
import { ServiceForm } from '../components/ServiceForm';
import { PermissionGate } from '@/core/auth/guards/PermissionGate';
import { NotFoundError } from '@/core/errors/AppError';
import { ImageWithFallback } from '@/domains/media/presentation/components/ImageWithFallback';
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

  if (error || !service) {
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

  return (
    <div className="max-w-7xl mx-auto w-full px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Staff Inline Control Header */}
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

      {/* Hero Header */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <ServiceCategoryBadge category={service.category} />
          {service.isFeatured && (
            <Badge variant="warning" size="sm">
              Featured Offering
            </Badge>
          )}
        </div>

        <h1 className="text-3xl font-black text-slate-900 sm:text-5xl dark:text-white">
          {service.name}
        </h1>

        <p className="text-lg font-medium text-brand-600 dark:text-brand-400 max-w-3xl">
          {service.tagline}
        </p>
      </div>

      {/* Main Grid: Left Spec Details & Right Commercial Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Specification (2 Columns) */}
        <div className="lg:col-span-2 space-y-8">
          {service.coverImage && (
            <ImageWithFallback
              key={service.coverImage}
              src={service.coverImage}
              alt=""
              className="aspect-video w-full rounded-2xl object-cover"
            />
          )}
          {/* Overview */}
          <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              How this helps
            </h2>
            <div className="prose prose-slate dark:prose-invert max-w-none text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
              {service.description}
            </div>
          </section>

          {/* Scope & Capabilities (Features) */}
          {service.features && service.features.length > 0 && (
            <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-brand-500" />
                <span>What’s included</span>
              </h2>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {service.features.map((feat, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 rounded-lg bg-slate-50 p-3 text-xs font-medium text-slate-700 dark:bg-slate-800/60 dark:text-slate-300"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-brand-500 mt-1.5 shrink-0" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Deliverables */}
          {service.deliverables && service.deliverables.length > 0 && (
            <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Package className="h-5 w-5 text-brand-500" />
                <span>What you’ll receive</span>
              </h2>
              <div className="space-y-2 pt-2">
                {service.deliverables.map((deliv, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/50 px-4 py-3 text-xs text-slate-700 dark:border-slate-800/60 dark:bg-slate-800/40 dark:text-slate-200"
                  >
                    <CheckCircle2 className="h-4 w-4 text-brand-500 shrink-0" />
                    <span className="font-medium">{deliv}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Tech Stack */}
          {service.technologies && service.technologies.length > 0 && (
            <details className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <summary className="cursor-pointer text-base font-bold text-slate-900 dark:text-white">
                <Code2 aria-hidden="true" className="mx-2 inline h-5 w-5 text-brand-500" />
                <span>Technical details for your team</span>
              </summary>
              <div className="flex flex-wrap gap-2 pt-2">
                {service.technologies.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-lg bg-brand-500/10 border border-brand-500/20 px-3 py-1.5 text-xs font-semibold text-brand-600 dark:bg-brand-500/15 dark:text-brand-400 dark:border-brand-500/30"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </details>
          )}
        </div>

        {/* Right Summary & Booking CTA (1 Column) */}
        <div className="space-y-6">
          <Card className="sticky top-20 border-slate-200 dark:border-slate-800">
            <CardHeader className="pb-4">
              <CardTitle className="text-base">Cost and timing</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Pricing breakdown */}
              <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60 space-y-2">
                <span className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold">
                  Starting price
                </span>
                <div className="text-2xl font-black text-slate-900 dark:text-white">
                  {service.startingPrice != null
                    ? `$${service.startingPrice.toLocaleString('en-US')}`
                    : 'Ask for a quote'}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {service.pricingModel === 'hourly' ? 'Per hour'
                    : service.pricingModel === 'retainer' ? 'Per month'
                    : service.pricingModel === 'fixed' ? 'Fixed price for the agreed work'
                    : 'Final price depends on what you need'}
                </div>
              </div>

              {/* Timeline */}
              {service.estimatedTimeline && (
                <div className="flex items-center gap-3 text-xs text-slate-600 dark:text-slate-400">
                  <Clock className="h-4 w-4 text-brand-500" />
                  <span>Estimated time <strong className="text-slate-900 dark:text-white">{service.estimatedTimeline}</strong></span>
                </div>
              )}

              {/* CTAs */}
              <div className="space-y-2.5 pt-2">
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
                      <Button variant="outline" size="md" className="w-full">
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
                      <Button variant="outline" size="md" className="w-full">
                        <span>Request a quote</span>
                      </Button>
                    </Link>
                  </>
                )}
              </div>

              <p className="text-[11px] text-center text-slate-500 dark:text-slate-400">
                {service.category === 'training'
                  ? 'Tell us how many people will attend and what they want to learn.'
                  : 'Tell us what you want to change. We’ll discuss the work, price and timing with you.'}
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
