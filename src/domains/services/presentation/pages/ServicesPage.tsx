import { useState, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router';
import { ArrowRight, ArrowUpRight, Pencil } from 'lucide-react';
import { useAuthStore } from '@/core/auth/auth.store';
import { useUIStore } from '@/core/stores/ui.store';
import { useServices } from '../../application/use-cases/useServices';
import { useCreateService } from '../../application/use-cases/useCreateService';
import { useUpdateService } from '../../application/use-cases/useUpdateService';
import { useDeleteService } from '../../application/use-cases/useDeleteService';
import type { ServiceEntity } from '../../domain/entities/service.entity';
import type { CreateServiceDto, UpdateServiceDto } from '../../infrastructure/services.dto';
import { ServiceTable } from '../components/ServiceTable';
import { ServiceForm } from '../components/ServiceForm';
import { Drawer } from '@/shared/ui/drawer';
import { Modal } from '@/shared/ui/modal';
import { Button } from '@/shared/ui/button';
import { cn } from '@/shared/utils/cn';
import { RevealSection } from '@/shared/ui/motion';
import { getServiceCoverImage, getServiceFallbackVisual } from '../../domain/service-visuals';

export function ServicesPage() {
  const { user } = useAuthStore();
  const { viewMode, setViewMode } = useUIStore();

  const isStaff = user?.isAdmin || (Array.isArray(user?.permissions) && user.permissions.includes('services:read'));
  const canWrite = user?.isAdmin || (Array.isArray(user?.permissions) && user.permissions.includes('services:write'));

  const [searchParams, setSearchParams] = useSearchParams();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [editingService, setEditingService] = useState<ServiceEntity | null>(null);
  const [serviceToDelete, setServiceToDelete] = useState<ServiceEntity | null>(null);
  const isCreateQueryOpen = Boolean(canWrite && searchParams.get('create') === 'true');
  const drawerOpen = isDrawerOpen || isCreateQueryOpen;

  const { data, isLoading, isError, refetch } = useServices({
    isAdminView: isStaff,
    limit: 100,
  });

  const createMutation = useCreateService();
  const updateMutation = useUpdateService();
  const deleteMutation = useDeleteService();

  const services = useMemo(() => {
    const list = [...(data?.services || [])];
    list.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured) || a.order - b.order);
    return list;
  }, [data?.services]);

  const showEditorialSplit = services.length > 3;
  const spotlightService = showEditorialSplit
    ? services.find((s) => s.slug === 'ai-intelligent-automation') ?? services[0]
    : null;
  const coreServices = showEditorialSplit
    ? services.filter((s) => s.id !== spotlightService?.id && s.category !== 'training')
    : services;
  const trainingServices = showEditorialSplit
    ? services.filter((s) => s.category === 'training')
    : [];

  const handleOpenCreate = () => {
    setEditingService(null);
    setIsDrawerOpen(true);
  };

  const handleOpenEdit = (service: ServiceEntity) => {
    setEditingService(service);
    setIsDrawerOpen(true);
  };

  const handleCloseDrawer = () => {
    setIsDrawerOpen(false);
    setEditingService(null);
    if (searchParams.has('create')) {
      const next = new URLSearchParams(searchParams);
      next.delete('create');
      setSearchParams(next, { replace: true });
    }
  };

  const handleFormSubmit = (dto: CreateServiceDto | UpdateServiceDto) => {
    if (editingService?.id) {
      updateMutation.mutate({ id: editingService.id, dto }, { onSuccess: handleCloseDrawer });
    } else {
      createMutation.mutate(dto as CreateServiceDto, { onSuccess: handleCloseDrawer });
    }
  };

  const handleConfirmDelete = () => {
    if (!serviceToDelete?.id) return;
    deleteMutation.mutate(serviceToDelete.id, { onSuccess: () => setServiceToDelete(null) });
  };

  return (
    <div className="w-full bg-white dark:bg-carbon-950">
      {/* Editorial Hero */}
      <section className="w-full border-b border-concrete-200 dark:border-carbon-800">
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-10 pb-8 sm:pt-14 sm:pb-10">
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5 lg:gap-10">
            <div className="space-y-3 max-w-2xl">
              <span className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-brand-700 dark:text-brand-400">
                Services &amp; Workshops
              </span>
              <h1 className="font-display text-4xl sm:text-5xl font-extrabold leading-[1.06] tracking-[-0.035em] text-carbon-950 dark:text-white text-balance">
                Software and training built around your work.
              </h1>
            </div>
            <div className="flex flex-col lg:items-end gap-3.5 max-w-sm">
              <p className="text-[15px] leading-6 text-graphite-600 dark:text-slate-300 lg:text-right">
                Compare services, see what is included, and check timelines.
              </p>
              {(isStaff || canWrite) && (
                <div className="flex items-center gap-2 shrink-0">
                  {isStaff && (
                    <div className="flex items-center rounded-xl bg-concrete-100 p-0.5 dark:bg-carbon-900 border border-concrete-200 dark:border-carbon-800">
                      <button
                        type="button"
                        onClick={() => setViewMode('grid')}
                        className={cn(
                          'rounded-lg px-2.5 py-1 text-xs font-semibold cursor-pointer transition',
                          viewMode === 'grid'
                            ? 'bg-white text-carbon-950 shadow-xs dark:bg-carbon-800 dark:text-white'
                            : 'text-graphite-600 dark:text-zinc-400',
                        )}
                        title="Grid layout"
                      >
                        <span>Grid</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setViewMode('table')}
                        className={cn(
                          'rounded-lg px-2.5 py-1 text-xs font-semibold cursor-pointer transition',
                          viewMode === 'table'
                            ? 'bg-white text-carbon-950 shadow-xs dark:bg-carbon-800 dark:text-white'
                            : 'text-graphite-600 dark:text-zinc-400',
                        )}
                        title="Table layout"
                      >
                        <span>Table</span>
                      </button>
                    </div>
                  )}
                  {canWrite && (
                    <Button type="button" variant="primary" size="sm" onClick={handleOpenCreate}>
                      Add Service
                    </Button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-12">
        {isError && services.length === 0 ? (
          <div role="alert" className="space-y-3 py-12 text-center">
            <p className="text-graphite-600 dark:text-slate-300">Could not load the latest services. Please try again.</p>
            <Button size="sm" onClick={() => refetch()}>Try again</Button>
          </div>
        ) : viewMode === 'table' && isStaff ? (
          <ServiceTable
            services={services}
            onEdit={handleOpenEdit}
            onDelete={(s) => setServiceToDelete(s)}
            isLoading={isLoading}
          />
        ) : isLoading ? (
          <div className="space-y-4">
            <div className="h-72 animate-pulse rounded-[20px] bg-concrete-100 dark:bg-carbon-900" />
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-20 animate-pulse rounded-xl bg-concrete-100 dark:bg-carbon-900" />
            ))}
          </div>
        ) : services.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-concrete-300 p-12 text-center dark:border-carbon-800">
            <h3 className="font-display text-lg font-bold text-carbon-950 dark:text-white">No services available</h3>
            <p className="mt-1 text-sm text-graphite-600 dark:text-slate-400">Check back soon for updated offerings.</p>
          </div>
        ) : (
          <div className="space-y-14">
            {/* Dark Carbon Featured Spotlight */}
            {spotlightService && (
              <RevealSection>
                <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-10 rounded-[20px] bg-carbon-950 p-6 sm:p-9 text-white dark:border dark:border-carbon-800">
                  <div className="flex flex-col justify-between gap-6 lg:col-span-6">
                    <div className="space-y-3.5">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-800 bg-brand-950/90 px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.06em] text-brand-300">
                          <span className="h-1.5 w-1.5 rounded-full bg-brand-500" aria-hidden="true" />
                          Most Requested
                        </span>
                        {spotlightService.estimatedTimeline && (
                          <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-zinc-400">
                            {spotlightService.estimatedTimeline}
                          </span>
                        )}
                      </div>
                      <h2 className="font-display text-3xl sm:text-4xl font-extrabold leading-[1.08] tracking-[-0.03em] text-white">
                        <Link to={`/services/${spotlightService.slug}`} className="hover:text-brand-300 transition-colors">
                          {spotlightService.name}
                        </Link>
                      </h2>
                      <p className="text-[15px] leading-6 text-zinc-300 max-w-xl">
                        {spotlightService.tagline || spotlightService.shortDescription}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <Link
                        to={`/services/${spotlightService.slug}`}
                        className="inline-flex items-center gap-2 rounded-[10px] bg-brand-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
                      >
                        <span>View service details</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                      <Link
                        to="/consultations?book=true"
                        className="inline-flex items-center rounded-[10px] border border-carbon-800 px-5 py-3 text-sm font-semibold text-white transition-colors hover:border-zinc-500"
                      >
                        <span>Book discovery call</span>
                      </Link>
                      {canWrite && (
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(spotlightService)}
                          className="inline-flex items-center gap-1.5 rounded-[10px] border border-carbon-800 px-4 py-3 font-mono text-xs text-zinc-300 hover:border-zinc-500 cursor-pointer"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Edit</span>
                        </button>
                      )}
                    </div>
                  </div>

                  <Link
                    to={`/services/${spotlightService.slug}`}
                    className="lg:col-span-6 group block overflow-hidden rounded-2xl bg-carbon-900"
                  >
                    <div className="aspect-[16/10] w-full overflow-hidden">
                      <img
                        src={getServiceCoverImage(spotlightService)}
                        alt={spotlightService.name}
                        onError={(e) => {
                          e.currentTarget.src = getServiceFallbackVisual(spotlightService.category, spotlightService.slug);
                        }}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    </div>
                  </Link>
                </div>
              </RevealSection>
            )}

            {/* Core Services Visual Grid */}
            {coreServices.length > 0 && (
              <RevealSection>
                <div className="space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-[-0.025em] text-carbon-950 dark:text-white">
                      {showEditorialSplit ? 'Core Services' : 'Services'}
                    </h2>
                    <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-graphite-500 dark:text-zinc-400">
                      {coreServices.length} Offerings
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {coreServices.map((service) => (
                      <div
                        key={service.id || service.slug}
                        className="group flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-concrete-200 bg-white transition-colors hover:border-concrete-300 dark:border-carbon-800 dark:bg-carbon-900 dark:hover:border-zinc-700"
                      >
                        <div>
                          <Link
                            to={`/services/${service.slug}`}
                            className="block aspect-[16/10] w-full overflow-hidden bg-concrete-100 dark:bg-carbon-950"
                          >
                            <img
                              src={getServiceCoverImage(service)}
                              alt={service.name}
                              onError={(e) => {
                                e.currentTarget.src = getServiceFallbackVisual(service.category, service.slug);
                              }}
                              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                            />
                          </Link>

                          <div className="p-6 space-y-2">
                            <h3 className="font-display text-xl font-bold leading-snug tracking-[-0.02em] text-carbon-950 dark:text-white group-hover:text-brand-700 dark:group-hover:text-brand-300 transition-colors">
                              <Link to={`/services/${service.slug}`}>{service.name}</Link>
                            </h3>
                            <p className="text-[13px] leading-5 text-graphite-600 dark:text-slate-300 line-clamp-2">
                              {service.tagline || service.shortDescription}
                            </p>
                          </div>
                        </div>

                        <div className="mx-6 mb-5 pt-4 border-t border-concrete-200 dark:border-carbon-800 flex items-center justify-between gap-3">
                          <Link
                            to={`/services/${service.slug}`}
                            className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-carbon-950 hover:text-brand-700 dark:text-white dark:hover:text-brand-400"
                          >
                            <span>View details</span>
                            <ArrowUpRight className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400" aria-hidden="true" />
                          </Link>
                          <div className="flex items-center gap-3">
                            {service.estimatedTimeline && (
                              <span className="font-mono text-[11px] text-graphite-500 dark:text-zinc-400">
                                {service.estimatedTimeline}
                              </span>
                            )}
                            {canWrite && (
                              <button
                                type="button"
                                onClick={() => handleOpenEdit(service)}
                                className="font-mono text-[11px] font-semibold text-graphite-500 hover:text-carbon-950 dark:text-zinc-400 dark:hover:text-white cursor-pointer"
                              >
                                Edit
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </RevealSection>
            )}

            {/* Hands-On Team Workshops */}
            {trainingServices.length > 0 && (
              <RevealSection delay={0.05}>
                <div className="space-y-6 pt-2">
                  <div className="space-y-1.5">
                    <span className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-sky-700 dark:text-sky-400">
                      Team Workshops
                    </span>
                    <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-[-0.025em] text-carbon-950 dark:text-white">
                      Practical training for your team.
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {trainingServices.map((ws) => (
                      <Link
                        key={ws.id || ws.slug}
                        to={`/services/${ws.slug}`}
                        className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-concrete-200 bg-concrete-100/80 transition-colors hover:border-concrete-300 hover:bg-concrete-100 dark:border-carbon-800 dark:bg-carbon-900 dark:hover:border-zinc-600 dark:hover:bg-carbon-800/80"
                      >
                        <div>
                          <div className="aspect-[16/10] w-full overflow-hidden bg-concrete-200 dark:bg-carbon-950">
                            <img
                              src={getServiceCoverImage(ws)}
                              alt={ws.name}
                              onError={(e) => {
                                e.currentTarget.src = getServiceFallbackVisual(ws.category, ws.slug);
                              }}
                              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                            />
                          </div>

                          <div className="p-6 space-y-2">
                            <h3 className="font-display text-lg font-bold leading-snug text-carbon-950 group-hover:text-brand-700 dark:text-white dark:group-hover:text-brand-300 transition-colors">
                              {ws.name}
                            </h3>
                            <p className="text-[13px] leading-5 text-graphite-600 dark:text-slate-300 line-clamp-2">
                              {ws.tagline || ws.shortDescription}
                            </p>
                          </div>
                        </div>

                        <div className="mx-6 mb-5 flex items-center justify-between border-t border-concrete-200 pt-3.5 font-mono text-[11px] dark:border-carbon-800">
                          <span className="font-semibold text-carbon-950 dark:text-white truncate pr-2">
                            {ws.estimatedTimeline || 'Custom schedule'}
                          </span>
                          <span className="shrink-0 font-semibold text-brand-700 dark:text-brand-400">
                            Request &rarr;
                          </span>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              </RevealSection>
            )}
          </div>
        )}
      </div>

      {/* Add / Edit Service Drawer */}
      <Drawer
        isOpen={drawerOpen}
        onClose={handleCloseDrawer}
        title={editingService ? 'Edit Service Offering' : 'Add Service Offering'}
        description={editingService ? `Editing "${editingService.name}"` : 'Configure deliverable specs, pricing model, and capabilities.'}
        size="xl"
      >
        <ServiceForm
          key={editingService?.id ?? 'new'}
          initialData={editingService}
          onSubmit={handleFormSubmit}
          onCancel={handleCloseDrawer}
          isLoading={createMutation.isPending || updateMutation.isPending}
        />
      </Drawer>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(serviceToDelete)}
        onClose={() => setServiceToDelete(null)}
        title="Delete Service Offering"
        description="Are you sure you want to delete this service offering? This cannot be undone."
      >
        <div className="space-y-4">
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">"{serviceToDelete?.name}"</p>
          <div className="flex items-center justify-end gap-3 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setServiceToDelete(null)} disabled={deleteMutation.isPending}>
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

export default ServicesPage;
export { ServicesPage as Component };
