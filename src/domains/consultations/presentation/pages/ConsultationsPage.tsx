import { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router';
import {
  Calendar,
  Search,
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
import { Modal } from '@/shared/ui/modal';
import { Button } from '@/shared/ui/button';
import { Badge } from '@/shared/ui/badge';
import { Card, CardContent } from '@/shared/ui/card';
import { HeaderBanner } from '@/layouts/components';

export function ConsultationsPage() {
  const { user, hasPermission } = useAuthStore();
  const isStaff = Boolean(user?.isAdmin || hasPermission('consultations:read'));
  const canWrite = Boolean(user?.isAdmin || hasPermission('consultations:write'));

  const [searchParams, setSearchParams] = useSearchParams();
  const initialMode = searchParams.get('type') === 'training' ? 'training' : 'consultation';
  const showInlineBooking = !isStaff && searchParams.get('book') === 'true';
  const initialSessionId = searchParams.get('session') || searchParams.get('parentId') || undefined;

  // View state
  const [activeView, setActiveView] = useState<'grid' | 'table'>('grid');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Admin Create/Edit Modal state
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'consultation' | 'training'>(initialMode);
  const [editingItem, setEditingItem] = useState<ConsultationEntity | null>(null);

  // Queries & Mutations
  const { data, isLoading, refetch } = useConsultations({
    isAdminView: isStaff,
    ...(isStaff ? { scope: 'parents' as const } : {}),
    type: selectedType !== 'all' ? selectedType : undefined,
    search: searchQuery || undefined,
  });

  const { data: pendingChildrenData, refetch: refetchPendingChildren } = useConsultations({
    isAdminView: true,
    scope: 'children',
    status: ConsultationStatus.PENDING,
    limit: 1,
    enabled: isStaff,
  });

  const createConsultation = useCreateConsultation();
  const updateConsultation = useUpdateConsultation();

  const sessions = useMemo(() => {
    return (data?.items || []).filter((item) => !item.parentId);
  }, [data?.items]);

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

  const handleOpenAdminCreate = (mode?: 'consultation' | 'training') => {
    if (mode) setModalMode(mode);
    setEditingItem(null);
    setIsAdminModalOpen(true);
  };

  const handleOpenEdit = (item: ConsultationEntity) => {
    setEditingItem(item);
    setModalMode(item.type === ConsultationType.TRAINING ? 'training' : 'consultation');
    setIsAdminModalOpen(true);
  };

  const handleCloseAdminModal = () => {
    setIsAdminModalOpen(false);
    setEditingItem(null);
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
    handleCloseAdminModal();
    void refetch();
    if (isStaff) void refetchPendingChildren();
  };

  return (
    <div className="max-w-7xl mx-auto w-full px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      {/* 1. Top Header: Clean Public Banner OR Clean Admin Header */}
      {!isStaff ? (
        <HeaderBanner
          title="Talk to us or arrange team training"
          description="Select a consultation or team training below to view full details and submit your request."
        />
      ) : (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-concrete-200 dark:border-carbon-800">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="font-display text-2xl sm:text-[28px] font-extrabold tracking-[-0.025em] text-carbon-950 dark:text-white">
                  Consultations &amp; Trainings
                </h1>
                <Badge variant="brand" size="sm" dot className="font-mono text-[10px] font-bold uppercase tracking-wider">
                  Admin
                </Badge>
              </div>
              <p className="text-xs sm:text-sm text-graphite-500 dark:text-zinc-400 mt-1">
                Create consultation tracks and training programs. Open any program to review submitted forms.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex bg-concrete-100 dark:bg-carbon-800 rounded-[10px] p-0.5 border border-concrete-200 dark:border-zinc-700">
                <button
                  type="button"
                  onClick={() => setActiveView('grid')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-[8px] transition-all cursor-pointer ${
                    activeView === 'grid'
                      ? 'bg-white dark:bg-carbon-950 text-carbon-950 dark:text-white shadow-xs'
                      : 'text-graphite-600 dark:text-zinc-400 hover:text-carbon-950 dark:hover:text-white'
                  }`}
                >
                  Grid
                </button>
                <button
                  type="button"
                  onClick={() => setActiveView('table')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-[8px] transition-all cursor-pointer ${
                    activeView === 'table'
                      ? 'bg-white dark:bg-carbon-950 text-carbon-950 dark:text-white shadow-xs'
                      : 'text-graphite-600 dark:text-zinc-400 hover:text-carbon-950 dark:hover:text-white'
                  }`}
                >
                  Table
                </button>
              </div>

              {canWrite && (
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={() => handleOpenAdminCreate()}
                  className="text-xs"
                >
                  Create Consultation / Training
                </Button>
              )}
            </div>
          </div>

          {/* Architectural 4-Metric Admin Overview Row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="px-5 py-4 rounded-2xl bg-white dark:bg-carbon-900 border border-concrete-200 dark:border-carbon-800">
              <div className="font-mono text-[10px] font-bold uppercase tracking-[0.06em] text-graphite-500 dark:text-zinc-400">
                Total Programs
              </div>
              <div className="font-display text-2xl font-extrabold tracking-[-0.02em] text-carbon-950 dark:text-white mt-1">
                {stats.total}
              </div>
            </div>

            <div className="px-5 py-4 rounded-2xl bg-white dark:bg-carbon-900 border border-concrete-200 dark:border-carbon-800">
              <div className="font-mono text-[10px] font-bold uppercase tracking-[0.06em] text-graphite-500 dark:text-zinc-400">
                Trainings
              </div>
              <div className="font-display text-2xl font-extrabold tracking-[-0.02em] text-carbon-950 dark:text-white mt-1">
                {stats.trainings}
              </div>
            </div>

            <div className="px-5 py-4 rounded-2xl bg-white dark:bg-carbon-900 border border-concrete-200 dark:border-carbon-800">
              <div className="font-mono text-[10px] font-bold uppercase tracking-[0.06em] text-graphite-500 dark:text-zinc-400">
                Consultations
              </div>
              <div className="font-display text-2xl font-extrabold tracking-[-0.02em] text-brand-600 dark:text-brand-400 mt-1">
                {stats.consultations}
              </div>
            </div>

            <div className="px-5 py-4 rounded-2xl bg-white dark:bg-carbon-900 border border-concrete-200 dark:border-carbon-800">
              <div className="font-mono text-[10px] font-bold uppercase tracking-[0.06em] text-graphite-500 dark:text-zinc-400">
                Submitted Forms
              </div>
              <div className="font-display text-2xl font-extrabold tracking-[-0.02em] text-carbon-950 dark:text-white mt-1 flex items-center gap-2">
                <span>{stats.totalSubmissions}</span>
                {stats.pendingSubmissions > 0 && (
                  <Badge variant="warning" size="sm" dot className="font-mono text-[10px]">
                    {stats.pendingSubmissions} pending
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. Inline Booking View ONLY when explicitly navigated via ?book=true (e.g. from Services / About) */}
      {showInlineBooking ? (
        <Card className="max-w-3xl mx-auto border-slate-200 dark:border-slate-800 rounded-2xl">
          <CardContent className="p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Booking Request
              </div>
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={() => setSearchParams({})}
              >
                Browse All Programs
              </Button>
            </div>
            <ConsultationBookingForm
              initialType={initialMode}
              initialParentId={initialSessionId}
              availableOfferings={sessions.length > 0 ? sessions : undefined}
              onSuccess={() => {
                void refetch();
              }}
            />
          </CardContent>
        </Card>
      ) : isStaff && activeView === 'table' ? (
        <ConsultationTable
          onOpenCreate={canWrite ? () => handleOpenAdminCreate() : undefined}
          onEdit={handleOpenEdit}
        />
      ) : (
        <div className="space-y-6">
          {/* Clean Segmented Filter Tabs & Search */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="inline-flex flex-wrap items-center gap-1 p-0.5 rounded-[10px] bg-concrete-100 dark:bg-carbon-800 border border-concrete-200 dark:border-zinc-700 self-start">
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
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] text-xs font-semibold transition-all cursor-pointer ${
                      active
                        ? 'bg-white dark:bg-carbon-950 text-carbon-950 dark:text-white shadow-xs'
                        : 'text-graphite-600 dark:text-zinc-400 hover:text-carbon-950 dark:hover:text-white'
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span className="font-mono text-[10px] text-graphite-500 dark:text-zinc-500">
                      ({tab.count})
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="relative w-full md:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-graphite-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search trainings, consultations..."
                className="w-full pl-9 pr-3 py-2 text-xs rounded-[10px] border border-concrete-200 bg-white dark:border-carbon-800 dark:bg-carbon-900 text-carbon-950 dark:text-white placeholder:text-graphite-500 focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </div>

          {/* Showcase Grid */}
          {isLoading && sessions.length === 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="h-60 rounded-2xl border border-slate-200 bg-white/50 p-6 dark:border-slate-800 dark:bg-slate-900/50 animate-pulse"
                />
              ))}
            </div>
          ) : filteredSessions.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredSessions.map((session) => (
                <ConsultationCard
                  key={session.id}
                  consultation={session}
                  onSelect={handleOpenEdit}
                  isAdmin={isStaff}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-16 px-4 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50">
              <Calendar className="mx-auto h-10 w-10 text-slate-400 mb-3" />
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                No matching consultations or trainings found
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
                {canWrite
                  ? 'Create a consultation track or corporate training program so public users can view details and submit their registration.'
                  : 'No offerings match your current filter.'}
              </p>
              {canWrite && (
                <div className="mt-4">
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    onClick={() => handleOpenAdminCreate()}
                  >
                    Create Consultation / Training
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* 3. Centered Admin Create / Edit Program Modal */}
      {isStaff && (
        <Modal
          isOpen={isAdminModalOpen}
          onClose={handleCloseAdminModal}
          title={
            editingItem
              ? `Edit: ${editingItem.displayTitle}`
              : modalMode === 'training'
                ? 'Create Corporate Training Program'
                : 'Create Consultation Track'
          }
          description="Publish a consultation track or corporate training workshop for public registration."
          size="2xl"
        >
          <ConsultationForm
            initialData={editingItem}
            defaultType={modalMode}
            onSubmit={handleAdminFormSubmit}
            onCancel={handleCloseAdminModal}
            isLoading={createConsultation.isPending || updateConsultation.isPending}
          />
        </Modal>
      )}
    </div>
  );
}

export default ConsultationsPage;
export { ConsultationsPage as Component };
