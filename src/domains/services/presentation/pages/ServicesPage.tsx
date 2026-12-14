import { useState, useMemo } from 'react';
import { useAuthStore } from '@/core/auth/auth.store';
import { useUIStore } from '@/core/stores/ui.store';
import { useServices } from '../../application/use-cases/useServices';
import { useCreateService } from '../../application/use-cases/useCreateService';
import { useUpdateService } from '../../application/use-cases/useUpdateService';
import { useDeleteService } from '../../application/use-cases/useDeleteService';
import { serviceCategoryLabels } from '../../domain/enums/service-category.enum';
import type { ServiceEntity } from '../../domain/entities/service.entity';
import type { CreateServiceDto, UpdateServiceDto } from '../../infrastructure/services.dto';
import { ServiceCard } from '../components/ServiceCard';
import { ServiceTable } from '../components/ServiceTable';
import { ServiceForm } from '../components/ServiceForm';
import { Drawer } from '@/shared/ui/drawer';
import { Modal } from '@/shared/ui/modal';
import { Button } from '@/shared/ui/button';
import { HeaderBanner } from '@/layouts/components';
import {
  SearchFilterBar,
  FilterGroup,
  FilterSelect,
} from '@/shared/ui/filter';

const categoryTabs = [
  { id: 'all', label: 'All Services' },
  ...Object.entries(serviceCategoryLabels).map(([id, label]) => ({ id, label })),
];

export function ServicesPage() {
  const { user } = useAuthStore();
  const { viewMode, setViewMode } = useUIStore();

  const isStaff = user?.isAdmin || (Array.isArray(user?.permissions) && user.permissions.includes('services:read'));
  const canWrite = user?.isAdmin || (Array.isArray(user?.permissions) && user.permissions.includes('services:write'));

  // Filtering state
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isFilterExpanded, setIsFilterExpanded] = useState(false);
  const [pricingTier, setPricingTier] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'featured' | 'name' | 'newest'>('featured');

  // Drawer & modal state
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [editingService, setEditingService] = useState<ServiceEntity | null>(null);
  const [serviceToDelete, setServiceToDelete] = useState<ServiceEntity | null>(null);

  // Queries & Mutations
  const { data, isLoading, isError, refetch } = useServices({
    isAdminView: isStaff,
    limit: 100,
    category: selectedCategory !== 'all' ? selectedCategory : undefined,
    search: searchQuery || undefined,
  });

  const createMutation = useCreateService();
  const updateMutation = useUpdateService();
  const deleteMutation = useDeleteService();

  const services = useMemo(() => data?.services || [], [data?.services]);

  // Active filter count
  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (selectedCategory !== 'all') count++;
    if (pricingTier !== 'all') count++;
    if (sortBy !== 'featured') count++;
    return count;
  }, [selectedCategory, pricingTier, sortBy]);

  // Active filter chips
  const activeChips = useMemo(() => {
    const chips = [];
    if (searchQuery) {
      chips.push({
        id: 'search',
        label: `Search: "${searchQuery}"`,
        onRemove: () => setSearchQuery(''),
      });
    }
    if (selectedCategory !== 'all') {
      const tab = categoryTabs.find((t) => t.id === selectedCategory);
      chips.push({
        id: 'category',
        label: `Category: ${tab?.label || selectedCategory}`,
        onRemove: () => setSelectedCategory('all'),
      });
    }
    if (pricingTier !== 'all') {
      chips.push({
        id: 'tier',
        label: `Pricing: ${pricingTier}`,
        onRemove: () => setPricingTier('all'),
      });
    }
    if (sortBy !== 'featured') {
      chips.push({
        id: 'sort',
        label: `Sort: ${sortBy === 'name' ? 'Name (A-Z)' : 'Newest'}`,
        onRemove: () => setSortBy('featured'),
      });
    }
    return chips;
  }, [searchQuery, selectedCategory, pricingTier, sortBy]);

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setPricingTier('all');
    setSortBy('featured');
  };

  // Filtered and sorted services
  const displayedServices = useMemo(() => {
    let list = [...services];
    if (pricingTier !== 'all') {
      list = list.filter((s) => s.pricingModel?.toLowerCase() === pricingTier.toLowerCase());
    }
    if (sortBy === 'featured') {
      list.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured) || a.order - b.order);
    }
    if (sortBy === 'newest') {
      list.sort((a, b) => Date.parse(b.createdAt || '') - Date.parse(a.createdAt || ''));
    }
    if (sortBy === 'name') {
      list.sort((a, b) => a.name.localeCompare(b.name));
    }
    return list;
  }, [services, pricingTier, sortBy]);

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
    <div className="max-w-7xl mx-auto w-full px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Header Banner */}
      <HeaderBanner
        title="Services for your business"
        description="Start with what you need to do. Compare services, see what you’ll receive and check the starting price and estimated time."
      />

      {/* Unified Search & Advanced Filters Bar */}
      <SearchFilterBar
        search={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Search for booking, mobile apps, backup…"
        isExpanded={isFilterExpanded}
        onToggleExpanded={setIsFilterExpanded}
        activeFilterCount={activeFilterCount}
        hasActiveFilters={activeFilterCount > 0 || Boolean(searchQuery)}
        onReset={handleResetFilters}
        totalCount={services.length}
        filteredCount={displayedServices.length}
        resultsLabel="services"
        activeChips={activeChips}
        actions={
          <>
            {isStaff && (
              <div className="flex items-center rounded-xl bg-slate-100 p-0.5 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold cursor-pointer transition ${
                    viewMode === 'grid'
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                  title="Grid layout"
                >
                  <span>Grid</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('table')}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold cursor-pointer transition ${
                    viewMode === 'table'
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                  title="Table layout"
                >
                  <span>Table</span>
                </button>
              </div>
            )}

            {canWrite && (
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={handleOpenCreate}
                className="shrink-0"
              >
                Add Service
              </Button>
            )}
          </>
        }
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
          {/* Category Filter */}
          <FilterGroup label="Type of service" count={categoryTabs.length}>
            <FilterSelect
              aria-label="Filter by type of service"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              options={categoryTabs.map((tab) => ({
                value: tab.id,
                label: tab.label,
              }))}
            />
          </FilterGroup>

          {/* Pricing Model Filter */}
          <FilterGroup label="How you pay">
            <FilterSelect
              value={pricingTier}
              onChange={(e) => setPricingTier(e.target.value)}
              options={[
                { value: 'all', label: 'All pricing options' },
                { value: 'fixed', label: 'Fixed project price' },
                { value: 'hourly', label: 'Hourly rate' },
                { value: 'retainer', label: 'Monthly fee' },
                { value: 'custom', label: 'Custom quote' },
              ]}
            />
          </FilterGroup>

          {/* Sort Order */}
          <FilterGroup label="Sort services">
            <FilterSelect
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'featured' | 'name' | 'newest')}
              options={[
                { value: 'featured', label: 'Featured services' },
                { value: 'name', label: 'Service name (A-Z)' },
                { value: 'newest', label: 'Recently Added' },
              ]}
            />
          </FilterGroup>
        </div>
      </SearchFilterBar>

      {/* Services Content Presentation */}
      {isError ? (
        <div role="alert" className="space-y-3 py-12 text-center">
          <p>Could not load the latest services. Please try again.</p>
          <Button size="sm" onClick={() => refetch()}>Try again</Button>
        </div>
      ) : viewMode === 'table' && isStaff ? (
        <ServiceTable
          services={displayedServices}
          onEdit={handleOpenEdit}
          onDelete={(s) => setServiceToDelete(s)}
          isLoading={isLoading}
        />
      ) : (
        <div>
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div
                  key={i}
                  className="h-80 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-800"
                />
              ))}
            </div>
          ) : displayedServices.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 p-12 text-center dark:border-slate-800">
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                No matching services
              </h3>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Try a different word or clear the filters.
              </p>
              {canWrite && (
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={handleOpenCreate}
                  className="mt-4"
                >
                  Create New Offering
                </Button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {displayedServices.map((service) => (
                <ServiceCard
                  key={service.id || service.slug}
                  service={service}
                  onEdit={handleOpenEdit}
                  showAdminActions={canWrite}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Add / Edit Service Drawer */}
      <Drawer
        isOpen={isDrawerOpen}
        onClose={handleCloseDrawer}
        title={editingService ? 'Edit Service Offering' : 'Add Service Offering'}
        description={
          editingService
            ? `Editing "${editingService.name}"`
            : 'Configure deliverable specs, pricing model, and capabilities.'
        }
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
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
            "{serviceToDelete?.name}"
          </p>
          <div className="flex items-center justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setServiceToDelete(null)}
              disabled={deleteMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="danger"
              size="sm"
              onClick={handleConfirmDelete}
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

export default ServicesPage;
export { ServicesPage as Component };
