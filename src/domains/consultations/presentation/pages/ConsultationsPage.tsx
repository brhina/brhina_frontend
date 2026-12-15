import { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router';
import {
  Calendar,
  Search,
  GraduationCap,
  Video,
  Layers,
  FolderTree,
  Plus,
} from 'lucide-react';
import { useAuthStore } from '@/core/auth/auth.store';
import { useConsultations } from '../../application/use-cases/useConsultations';
import { useCreateConsultation } from '../../application/use-cases/useCreateConsultation';
import { useUpdateConsultation } from '../../application/use-cases/useUpdateConsultation';
import { ConsultationType } from '../../domain/enums/consultation-type.enum';
import { ConsultationStatus } from '../../domain/enums/consultation-status.enum';
import type { ConsultationEntity } from '../../domain/entities/consultation.entity';
import type {
  CreateConsultationDto,
  UpdateConsultationDto,
} from '../../infrastructure/consultations.dto';
import { ConsultationCard } from '../components/ConsultationCard';
import { ConsultationTable } from '../components/ConsultationTable';
import { ConsultationBookingForm } from '../components/ConsultationBookingForm';
import { ConsultationForm } from '../components/ConsultationForm';
import { ConsultationSubmissionsDrawer } from '../components/ConsultationSubmissionsDrawer';
import { Drawer } from '@/shared/ui/drawer';
import { Button } from '@/shared/ui/button';
import { Badge } from '@/shared/ui/badge';
import { HeaderBanner } from '@/layouts/components';

export function ConsultationsPage() {
  const { user, hasPermission } = useAuthStore();
  const isStaff = Boolean(user?.isAdmin || hasPermission('consultations:read'));
  const canWrite = Boolean(user?.isAdmin || hasPermission('consultations:write'));

  const [searchParams] = useSearchParams();
  const initialMode = searchParams.get('type') === 'training' ? 'training' : 'consultation';
  const initialOpen = searchParams.get('book') === 'true';
  const initialSessionId = searchParams.get('session') || searchParams.get('parentId') || undefined;

  // View state
  const [activeView, setActiveView] = useState<'grid' | 'table'>('grid');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Drawer & Form state
  const [isDrawerOpen, setIsDrawerOpen] = useState(initialOpen);
  const [selectedParentOffering, setSelectedParentOffering] = useState<ConsultationEntity | null>(
    null,
  );
  const [drawerMode, setDrawerMode] = useState<'consultation' | 'training'>(initialMode);
  const [isAdminFormOpen, setIsAdminFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ConsultationEntity | null>(null);
  const [adminChildParent, setAdminChildParent] = useState<ConsultationEntity | null>(null);

  // Submissions Inspector Drawer state (Admin)
  const [inspectingOffering, setInspectingOffering] = useState<ConsultationEntity | null>(null);
  const [returnToOffering, setReturnToOffering] = useState<ConsultationEntity | null>(null);

  // Queries & Mutations
  const { data, isLoading, refetch } = useConsultations({
    isAdminView: isStaff,
    ...(isStaff ? { scope: 'parents' as const } : {}),
    type: selectedType !== 'all' ? selectedType : undefined,
    search: searchQuery || undefined,
  });

  // Also fetch pending child submission count for admin KPI bar
  const { data: pendingChildrenData, refetch: refetchPendingChildren } = useConsultations({
    isAdminView: true,
    scope: 'children',
    status: ConsultationStatus.PENDING,
    limit: 1,
    enabled: isStaff,
  });

  const createConsultation = useCreateConsultation();
  const updateConsultation = useUpdateConsultation();

  // Loaded parent offerings from backend database API
  const sessions = useMemo(() => {
    return (data?.items || []).filter((item) => !item.parentId);
  }, [data?.items]);

  // Client-side filtering for search & tabs
  const filteredSessions = useMemo(() => {
    let result = [...sessions];

    if (selectedType !== 'all') {
      result = result.filter((s) => s.type === selectedType);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (s) =>
          s.title?.toLowerCase().includes(q) ||
          s.trainingTopic?.toLowerCase().includes(q) ||
          s.projectDescription?.toLowerCase().includes(q) ||
          s.instructor?.toLowerCase().includes(q) ||
          s.company?.toLowerCase().includes(q) ||
          s.name?.toLowerCase().includes(q),
      );
    }

    return result;
  }, [sessions, selectedType, searchQuery]);

  // Summary counts for filter tabs & KPI strip
  const stats = useMemo(() => {
    const trainings = sessions.filter((s) => s.type === ConsultationType.TRAINING).length;
    const consultations = sessions.filter((s) => s.type === ConsultationType.CONSULTATION).length;
    const totalSubmissions = sessions.reduce((sum, s) => sum + (s.submissionsCount ?? 0), 0);
    return {
      total: sessions.length,
      trainings,
      consultations,
      totalSubmissions,
      pendingSubmissions: pendingChildrenData?.total ?? 0,
    };
  }, [sessions, pendingChildrenData?.total]);

  const handleOpenPublicBooking = (mode: 'consultation' | 'training') => {
    setEditingItem(null);
    setAdminChildParent(null);
    setSelectedParentOffering(null);
    setDrawerMode(mode);
    setIsAdminFormOpen(false);
    setIsDrawerOpen(true);
  };

  const handleOpenAdminCreate = (mode?: 'consultation' | 'training') => {
    if (mode) setDrawerMode(mode);
    setEditingItem(null);
    setAdminChildParent(null);
    setIsAdminFormOpen(true);
    setIsDrawerOpen(true);
  };

  const handleOpenEdit = (item: ConsultationEntity) => {
    setEditingItem(item);
    setAdminChildParent(null);
    setDrawerMode(item.type === ConsultationType.TRAINING ? 'training' : 'consultation');
    setIsAdminFormOpen(true);
    setIsDrawerOpen(true);
  };

  const handleAddChildSubmission = (parent: ConsultationEntity) => {
    setEditingItem(null);
    setAdminChildParent(parent);
    setDrawerMode(parent.type === ConsultationType.TRAINING ? 'training' : 'consultation');
    setIsAdminFormOpen(true);
    setIsDrawerOpen(true);
  };

  const handleCloseDrawer = () => {
    setIsDrawerOpen(false);
    setSelectedParentOffering(null);
    setIsAdminFormOpen(false);
    setEditingItem(null);
    setAdminChildParent(null);
    if (returnToOffering) {
      setInspectingOffering(returnToOffering);
      setReturnToOffering(null);
    }
  };

  const handleSelectOfferingToBook = (consultation: ConsultationEntity) => {
    setSelectedParentOffering(consultation);
    setDrawerMode(
      consultation.type === ConsultationType.TRAINING ? 'training' : 'consultation',
    );
    setIsAdminFormOpen(false);
    setIsDrawerOpen(true);
  };

  const handleAdminFormSubmit = async (
    dto: CreateConsultationDto | UpdateConsultationDto,
  ) => {
    if (editingItem?.id) {
      await updateConsultation.mutateAsync({
        id: editingItem.id,
        data: dto as UpdateConsultationDto,
      });
    } else {
      await createConsultation.mutateAsync(dto as CreateConsultationDto);
    }
    handleCloseDrawer();
    void refetch();
    if (isStaff) void refetchPendingChildren();
  };

  return (
    <div className="max-w-7xl mx-auto w-full px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* 1. Header Banner */}
      <HeaderBanner
        title="Talk to us or arrange team training"
        description="Ask us about a project, get advice on your current software or tell us what your team wants to learn."
      >
        {!isStaff && (
          <>
            <Button
              type="button"
              variant="primary"
              onClick={() => handleOpenPublicBooking('consultation')}
            >
              Book a Session
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenPublicBooking('training')}
            >
              Book Team Training
            </Button>
          </>
        )}
      </HeaderBanner>

      {/* 2. Staff Dispatch Desk Toolbar & KPI Overview (when staff with permission) */}
      {isStaff && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-slate-100/80 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Consultations &amp; Discovery Desk
              </h2>
              <Badge variant="brand" size="sm">
                Active Dispatch
              </Badge>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* View Switcher: Grid Showcase vs Table Dispatch Desk */}
              <div className="flex bg-white dark:bg-slate-900 rounded-xl p-1 border border-slate-200 dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => setActiveView('grid')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                    activeView === 'grid'
                      ? 'bg-brand-50 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                  title="Programs Showcase Grid"
                >
                  <span>Programs Grid</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveView('table')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                    activeView === 'table'
                      ? 'bg-brand-50 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                  title="Offerings Table"
                >
                  <span>Table View</span>
                </button>
              </div>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => handleOpenPublicBooking('consultation')}
                className="text-xs"
              >
                <span>Public Booking Preview</span>
              </Button>

              {canWrite && (
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={() => handleOpenAdminCreate()}
                  className="text-xs"
                >
                  <Plus className="w-3.5 h-3.5 mr-1" />
                  <span>Create Consultation / Training</span>
                </Button>
              )}
            </div>
          </div>

          {/* Admin KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-brand-50 dark:bg-brand-950/60 text-brand-600 dark:text-brand-400">
                <Layers className="w-4 h-4" />
              </div>
              <div>
                <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Admin Offerings
                </div>
                <div className="text-lg font-extrabold text-slate-900 dark:text-white">
                  {stats.total}
                </div>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
                <GraduationCap className="w-4 h-4" />
              </div>
              <div>
                <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Trainings
                </div>
                <div className="text-lg font-extrabold text-slate-900 dark:text-white">
                  {stats.trainings}
                </div>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400">
                <Video className="w-4 h-4" />
              </div>
              <div>
                <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Consultations
                </div>
                <div className="text-lg font-extrabold text-slate-900 dark:text-white">
                  {stats.consultations}
                </div>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400">
                <FolderTree className="w-4 h-4" />
              </div>
              <div>
                <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Child Submissions
                </div>
                <div className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <span>{stats.totalSubmissions}</span>
                  {stats.pendingSubmissions > 0 && (
                    <Badge variant="warning" size="sm" className="text-[10px]">
                      {stats.pendingSubmissions} pending
                    </Badge>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. Main Content: Table or Showcase Grid */}
      {isStaff && activeView === 'table' ? (
        <ConsultationTable
          onOpenCreate={canWrite ? () => handleOpenAdminCreate() : undefined}
          onEdit={handleOpenEdit}
          onViewSubmissions={(offering) => setInspectingOffering(offering)}
        />
      ) : (
        <div className="space-y-6">
          {/* Segmented Type Filter Tabs & Search Bar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-3 rounded-2xl bg-slate-50/80 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800">
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { id: 'all', label: 'All Offerings', count: stats.total },
                {
                  id: ConsultationType.TRAINING,
                  label: 'Corporate Trainings',
                  count: stats.trainings,
                },
                {
                  id: ConsultationType.CONSULTATION,
                  label: '1-on-1 Consultations',
                  count: stats.consultations,
                },
              ].map((tab) => {
                const active = selectedType === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setSelectedType(tab.id)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                      active
                        ? 'bg-white dark:bg-slate-800 text-brand-700 dark:text-brand-300 shadow-xs border border-slate-200 dark:border-slate-700'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                        active
                          ? 'bg-brand-100 text-brand-700 dark:bg-brand-900/60 dark:text-brand-300'
                          : 'bg-slate-200/70 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                      }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Quick Search */}
            <div className="relative w-full md:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search workshops, consultations, topics..."
                className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </div>

          {/* Scheduled Sessions Showcase Grid */}
          {isLoading && sessions.length === 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="h-64 rounded-2xl border border-slate-200 bg-white/50 p-6 dark:border-slate-800 dark:bg-slate-900/50 animate-pulse"
                />
              ))}
            </div>
          ) : filteredSessions.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredSessions.map((session) => (
                <ConsultationCard
                  key={session.id}
                  consultation={session}
                  onBookSimilar={isStaff ? undefined : handleSelectOfferingToBook}
                  onSelect={handleOpenEdit}
                  onViewSubmissions={(offering) => setInspectingOffering(offering)}
                  isAdmin={isStaff}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-16 px-4 rounded-3xl border border-dashed border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50">
              <Calendar className="mx-auto h-10 w-10 text-slate-400 mb-3" />
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                No matching consultations or trainings found
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
                {canWrite
                  ? 'Create a consultation track or corporate training program so public users can select it and submit their registration.'
                  : 'No offerings match your current filter. Try clearing the search or request a custom session.'}
              </p>
              <div className="mt-4 flex items-center justify-center gap-2">
                {canWrite ? (
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    onClick={() => handleOpenAdminCreate()}
                  >
                    Create Consultation / Training
                  </Button>
                ) : (
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    onClick={() => handleOpenPublicBooking('consultation')}
                  >
                    Request a Session
                  </Button>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 4. Slide-Out Booking & Admin Creation Drawer */}
      <Drawer
        isOpen={isDrawerOpen}
        onClose={handleCloseDrawer}
        title={
          isAdminFormOpen
            ? editingItem
              ? `Edit: ${editingItem.displayTitle}`
              : adminChildParent
                ? `Add Submission to ${adminChildParent.displayTitle}`
                : drawerMode === 'training'
                  ? 'Create Corporate Training Program'
                  : 'Create Consultation Track'
            : drawerMode === 'training'
              ? 'Request team training'
              : 'Request a consultation'
        }
        description={
          isAdminFormOpen
            ? adminChildParent
              ? 'Register a participant or team directly under this admin offering.'
              : 'Publish a consultation track or corporate training workshop for public registration.'
            : drawerMode === 'training'
              ? 'Select a training program and tell us what your team would like to practice.'
              : 'Select a consultation track and choose a time that works for you.'
        }
        size="xl"
      >
        {isAdminFormOpen ? (
          <ConsultationForm
            initialData={editingItem}
            defaultType={drawerMode}
            parentOffering={adminChildParent}
            onSubmit={handleAdminFormSubmit}
            onCancel={handleCloseDrawer}
            isLoading={createConsultation.isPending || updateConsultation.isPending}
          />
        ) : (
          <ConsultationBookingForm
            initialType={drawerMode}
            initialParentId={selectedParentOffering?.id || initialSessionId}
            initialService={selectedParentOffering?.serviceInterest?.[0]}
            initialTopic={selectedParentOffering?.trainingTopic}
            availableOfferings={sessions.length > 0 ? sessions : undefined}
            onSuccess={() => {
              void refetch();
              if (isStaff) void refetchPendingChildren();
            }}
          />
        )}
      </Drawer>

      {/* 5. Admin Consultation / Training Detail Drawer (includes Submitted Forms inside) */}
      <ConsultationSubmissionsDrawer
        offering={inspectingOffering}
        isOpen={Boolean(inspectingOffering)}
        onClose={() => setInspectingOffering(null)}
        onEditOffering={(offering) => {
          setReturnToOffering(offering);
          setInspectingOffering(null);
          handleOpenEdit(offering);
        }}
        onEditSubmission={(submission) => {
          setReturnToOffering(inspectingOffering);
          setInspectingOffering(null);
          handleOpenEdit(submission);
        }}
        onAddSubmission={(offering) => {
          setReturnToOffering(offering);
          setInspectingOffering(null);
          handleAddChildSubmission(offering);
        }}
        onMutated={() => {
          void refetch();
          if (isStaff) void refetchPendingChildren();
        }}
      />
    </div>
  );
}

export default ConsultationsPage;
export { ConsultationsPage as Component };
