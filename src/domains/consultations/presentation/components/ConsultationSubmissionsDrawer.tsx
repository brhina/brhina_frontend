import { useState, useMemo } from 'react';
import { useConsultation } from '../../application/use-cases/useConsultation';
import { useConfirmConsultation } from '../../application/use-cases/useConfirmConsultation';
import { useCancelConsultation } from '../../application/use-cases/useCancelConsultation';
import { useCompleteConsultation } from '../../application/use-cases/useCompleteConsultation';
import { useDeleteConsultation } from '../../application/use-cases/useDeleteConsultation';
import type { ConsultationEntity } from '../../domain/entities/consultation.entity';
import { ConsultationStatus } from '../../domain/enums/consultation-status.enum';
import { ConsultationType } from '../../domain/enums/consultation-type.enum';
import { Drawer } from '@/shared/ui/drawer';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import { Input } from '@/shared/ui/input';
import { sanitizeHref } from '@/shared/utils/url';
import { formatDate } from '@/shared/utils/format';
import {
  Calendar,
  Clock,
  Users,
  Mail,
  Phone,
  Building2,
  ExternalLink,
  CheckCircle,
  XCircle,
  Trash2,
  Pencil,
  UserCheck,
  Timer,
  Inbox,
  Link as LinkIcon,
  Plus,
  GraduationCap,
  Video,
  Search,
  Laptop,
  FileText,
} from 'lucide-react';

export interface ConsultationSubmissionsDrawerProps {
  offering: ConsultationEntity | null;
  isOpen: boolean;
  onClose: () => void;
  onEditOffering?: (offering: ConsultationEntity) => void;
  onEditSubmission?: (submission: ConsultationEntity) => void;
  onAddSubmission?: (offering: ConsultationEntity) => void;
  onMutated?: () => void;
}

export function ConsultationSubmissionsDrawer({
  offering,
  isOpen,
  onClose,
  onEditOffering,
  onEditSubmission,
  onAddSubmission,
  onMutated,
}: ConsultationSubmissionsDrawerProps) {
  const { data: freshOffering, isLoading, refetch } = useConsultation(
    isOpen && offering?.id ? offering.id : undefined,
  );

  const confirmConsultation = useConfirmConsultation();
  const cancelConsultation = useCancelConsultation();
  const completeConsultation = useCompleteConsultation();
  const deleteConsultation = useDeleteConsultation();

  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [confirmingChildId, setConfirmingChildId] = useState<string | null>(null);
  const [meetingLinkInput, setMeetingLinkInput] = useState('');
  const [confirmNotesInput, setConfirmNotesInput] = useState('');

  const activeOffering = freshOffering ?? offering;
  const submissions = useMemo(
    () => activeOffering?.submissions ?? [],
    [activeOffering?.submissions],
  );

  const filteredSubmissions = useMemo(() => {
    let list = submissions;
    if (statusFilter !== 'all') {
      list = list.filter((s) => s.status === statusFilter);
    }
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      list = list.filter(
        (s) =>
          s.name?.toLowerCase().includes(q) ||
          s.email?.toLowerCase().includes(q) ||
          s.company?.toLowerCase().includes(q) ||
          s.projectDescription?.toLowerCase().includes(q),
      );
    }
    return list;
  }, [submissions, statusFilter, searchTerm]);

  const counts = useMemo(() => {
    let pending = 0;
    let scheduled = 0;
    let completed = 0;
    let cancelled = 0;
    let activeSeats = 0;
    for (const s of submissions) {
      if (s.status === ConsultationStatus.PENDING) pending++;
      if (s.status === ConsultationStatus.SCHEDULED) scheduled++;
      if (s.status === ConsultationStatus.COMPLETED) completed++;
      if (s.status === ConsultationStatus.CANCELLED) cancelled++;
      if (s.status !== ConsultationStatus.CANCELLED) {
        activeSeats += s.attendeesCount || 1;
      }
    }
    return { pending, scheduled, completed, cancelled, activeSeats };
  }, [submissions]);

  const isTraining = activeOffering?.type === ConsultationType.TRAINING;

  const handleStartConfirm = (child: ConsultationEntity) => {
    if (!child.id) return;
    setConfirmingChildId(child.id);
    setMeetingLinkInput(child.meetingLink || activeOffering?.meetingLink || '');
    setConfirmNotesInput('');
    confirmConsultation.reset();
  };

  const handleConfirmChild = async (childId: string) => {
    await confirmConsultation.mutateAsync({
      id: childId,
      data: {
        meetingLink: meetingLinkInput.trim(),
        notes: confirmNotesInput.trim() || undefined,
      },
    });
    setConfirmingChildId(null);
    void refetch();
    onMutated?.();
  };

  const handleCompleteChild = async (childId: string) => {
    await completeConsultation.mutateAsync(childId);
    void refetch();
    onMutated?.();
  };

  const handleCancelChild = async (childId: string) => {
    const reason = window.prompt('Provide an optional cancellation reason:');
    if (reason !== null) {
      await cancelConsultation.mutateAsync({ id: childId, data: { reason } });
      void refetch();
      onMutated?.();
    }
  };

  const handleDeleteChild = async (childId: string) => {
    if (window.confirm('Delete this submitted form permanently?')) {
      await deleteConsultation.mutateAsync(childId);
      void refetch();
      onMutated?.();
    }
  };

  const renderStatusBadge = (status: ConsultationStatus) => {
    switch (status) {
      case ConsultationStatus.PENDING:
        return <Badge variant="warning" size="sm">Pending Review</Badge>;
      case ConsultationStatus.SCHEDULED:
        return <Badge variant="brand" size="sm">Confirmed</Badge>;
      case ConsultationStatus.COMPLETED:
        return <Badge variant="success" size="sm">Completed</Badge>;
      case ConsultationStatus.CANCELLED:
        return <Badge variant="neutral" size="sm">Cancelled</Badge>;
      default:
        return <Badge variant="neutral" size="sm">{status}</Badge>;
    }
  };

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      title={activeOffering?.displayTitle || 'Consultation / Training Detail'}
      description={
        isTraining
          ? 'Training program details and all public registrations submitted under this training.'
          : 'Consultation track details and all public bookings submitted under this consultation.'
      }
      size="xl"
    >
      {activeOffering && (
        <div className="space-y-6">
          {/* 1. Consultation / Training Detail Card */}
          <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/80 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-brand-600 text-white shrink-0">
                  {isTraining ? (
                    <GraduationCap className="w-5 h-5" />
                  ) : (
                    <Video className="w-5 h-5" />
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge variant={isTraining ? 'brand' : 'info'} size="sm">
                    {isTraining ? 'Corporate Training' : '1-on-1 Consultation'}
                  </Badge>
                  {renderStatusBadge(activeOffering.status)}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {onEditOffering && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => onEditOffering(activeOffering)}
                    className="text-xs"
                  >
                    <Pencil className="w-3.5 h-3.5 mr-1" />
                    Edit Details
                  </Button>
                )}
                {onAddSubmission && (
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    onClick={() => onAddSubmission(activeOffering)}
                    className="text-xs"
                  >
                    <Plus className="w-3.5 h-3.5 mr-1" />
                    Add Submission
                  </Button>
                )}
              </div>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {activeOffering.projectDescription}
            </p>

            {/* Detail Metadata Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-3 border-t border-slate-200 dark:border-slate-800 text-xs">
              <div className="space-y-0.5">
                <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">
                  Schedule
                </span>
                <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-brand-500 shrink-0" />
                  <span className="truncate">
                    {activeOffering.preferredDate
                      ? formatDate(activeOffering.preferredDate, 'MMM d, yyyy')
                      : 'Flexible'}
                  </span>
                </div>
              </div>

              <div className="space-y-0.5">
                <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">
                  Time &amp; Timezone
                </span>
                <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-brand-500 shrink-0" />
                  <span className="truncate">
                    {activeOffering.preferredTime || 'Flexible'} ({activeOffering.timezone || 'UTC'})
                  </span>
                </div>
              </div>

              <div className="space-y-0.5">
                <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">
                  Format
                </span>
                <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-1 capitalize">
                  <Laptop className="w-3.5 h-3.5 text-brand-500 shrink-0" />
                  <span className="truncate">
                    {(activeOffering.deliveryFormat || activeOffering.meetingType || 'video').replace(/_/g, ' ')}
                  </span>
                </div>
              </div>

              <div className="space-y-0.5">
                <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">
                  Duration
                </span>
                <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-1">
                  <Timer className="w-3.5 h-3.5 text-brand-500 shrink-0" />
                  <span>
                    {activeOffering.durationMinutes
                      ? `${activeOffering.durationMinutes} min`
                      : 'Standard'}
                  </span>
                </div>
              </div>

              <div className="space-y-0.5">
                <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">
                  Lead / Instructor
                </span>
                <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-1">
                  <UserCheck className="w-3.5 h-3.5 text-brand-500 shrink-0" />
                  <span className="truncate">
                    {activeOffering.instructor || 'Veyroo Team'}
                  </span>
                </div>
              </div>

              <div className="space-y-0.5">
                <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">
                  Capacity / Seats
                </span>
                <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-brand-500 shrink-0" />
                  <span>
                    {activeOffering.maxCapacity
                      ? `${counts.activeSeats} / ${activeOffering.maxCapacity} seats`
                      : `${submissions.length} submitted`}
                  </span>
                </div>
              </div>
            </div>

            {activeOffering.serviceInterest.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {activeOffering.serviceInterest.map((tag) => (
                  <span
                    key={tag}
                    className="px-2 py-0.5 rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] font-medium text-slate-600 dark:text-slate-300"
                  >
                    {tag.replace(/-/g, ' ')}
                  </span>
                ))}
              </div>
            )}

            {activeOffering.meetingLink && (
              <div className="pt-1 flex items-center gap-2 text-xs">
                <span className="text-slate-500 font-medium">Default Bridge:</span>
                <a
                  href={sanitizeHref(activeOffering.meetingLink)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-brand-600 dark:text-brand-400 hover:underline truncate"
                >
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{activeOffering.meetingLink}</span>
                </a>
              </div>
            )}

            {activeOffering.notes && (
              <div className="p-3 rounded-xl bg-white dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 flex items-start gap-2">
                <FileText className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    Internal Notes:{' '}
                  </span>
                  {activeOffering.notes}
                </div>
              </div>
            )}
          </div>

          {/* 2. Submitted Forms Section (Inside the Detail View) */}
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <span>Submitted Forms</span>
                  <Badge variant="brand" size="sm">
                    {submissions.length}
                  </Badge>
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {counts.pending} pending · {counts.scheduled} confirmed · {counts.completed} completed
                </p>
              </div>

              <div className="flex flex-wrap gap-1">
                {[
                  { id: 'all', label: `All (${submissions.length})` },
                  { id: ConsultationStatus.PENDING, label: `Pending (${counts.pending})` },
                  { id: ConsultationStatus.SCHEDULED, label: `Confirmed (${counts.scheduled})` },
                  { id: ConsultationStatus.COMPLETED, label: `Completed (${counts.completed})` },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setStatusFilter(tab.id)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
                      statusFilter === tab.id
                        ? 'bg-brand-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {submissions.length > 0 && (
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Filter submitted forms by name, email, company..."
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
            )}

            {/* Submitted Forms List */}
            {isLoading && submissions.length === 0 ? (
              <div className="space-y-3">
                {[1, 2].map((n) => (
                  <div
                    key={n}
                    className="h-28 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 animate-pulse"
                  />
                ))}
              </div>
            ) : filteredSubmissions.length === 0 ? (
              <div className="py-12 px-4 text-center rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 space-y-2">
                <Inbox className="w-8 h-8 mx-auto text-slate-400" />
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                  {submissions.length === 0
                    ? 'No submitted forms yet'
                    : 'No submitted forms match this filter'}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                  When public visitors select this {isTraining ? 'training program' : 'consultation'} and submit the form, their submissions will appear right here.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredSubmissions.map((child) => {
                  const isConfirming = confirmingChildId === child.id;
                  return (
                    <div
                      key={child.id}
                      className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3 shadow-2xs"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-bold text-sm text-slate-900 dark:text-white">
                              {child.name || 'Unnamed Registrant'}
                            </span>
                            {renderStatusBadge(child.status)}
                            <Badge variant="neutral" size="sm">
                              {child.attendeesCount || 1}{' '}
                              {(child.attendeesCount || 1) === 1 ? 'person' : 'people'}
                            </Badge>
                          </div>

                          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                            {child.email && (
                              <span className="inline-flex items-center gap-1">
                                <Mail className="w-3 h-3" />
                                {child.email}
                              </span>
                            )}
                            {child.company && (
                              <span className="inline-flex items-center gap-1">
                                <Building2 className="w-3 h-3" />
                                {child.company}
                              </span>
                            )}
                            {child.phone && (
                              <span className="inline-flex items-center gap-1">
                                <Phone className="w-3 h-3" />
                                {child.phone}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="text-[11px] text-slate-400 text-right">
                          {child.preferredDate && (
                            <div className="font-medium text-slate-600 dark:text-slate-300">
                              {formatDate(child.preferredDate, 'MMM d, yyyy')}
                              {child.preferredTime ? ` · ${child.preferredTime}` : ''}
                            </div>
                          )}
                          <div>{child.timezone}</div>
                        </div>
                      </div>

                      <p className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
                        {child.projectDescription}
                      </p>

                      {child.meetingLink && (
                        <div className="text-xs flex items-center gap-1.5">
                          <LinkIcon className="w-3.5 h-3.5 text-brand-500" />
                          <a
                            href={sanitizeHref(child.meetingLink)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-brand-600 dark:text-brand-400 font-semibold hover:underline truncate"
                          >
                            {child.meetingLink}
                          </a>
                        </div>
                      )}

                      {/* Inline Confirmation Form */}
                      {isConfirming && child.id && (
                        <div className="p-3.5 rounded-xl bg-brand-50/60 dark:bg-brand-950/30 border border-brand-200 dark:border-brand-800 space-y-3">
                          <Input
                            label="Meeting / Workshop Room URL *"
                            type="url"
                            placeholder="https://meet.google.com/abc-defg-hij"
                            value={meetingLinkInput}
                            onChange={(e) => setMeetingLinkInput(e.target.value)}
                            leftIcon={<LinkIcon className="w-4 h-4 text-slate-400" />}
                          />
                          <Input
                            label="Internal Confirmation Note (Optional)"
                            placeholder="Confirmed seat and calendar invite sent."
                            value={confirmNotesInput}
                            onChange={(e) => setConfirmNotesInput(e.target.value)}
                          />
                          {confirmConsultation.error && (
                            <p role="alert" className="text-xs text-red-600">
                              {confirmConsultation.error.message}
                            </p>
                          )}
                          <div className="flex justify-end gap-2">
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() => setConfirmingChildId(null)}
                            >
                              Cancel
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="primary"
                              disabled={
                                !/^https?:\/\//i.test(meetingLinkInput.trim()) ||
                                !URL.canParse(meetingLinkInput)
                              }
                              isLoading={confirmConsultation.isPending}
                              onClick={() => handleConfirmChild(child.id!)}
                            >
                              Confirm &amp; Email Attendee
                            </Button>
                          </div>
                        </div>
                      )}

                      {/* Submission Action Bar */}
                      <div className="flex flex-wrap items-center justify-end gap-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                        {child.status === ConsultationStatus.PENDING && child.id && !isConfirming && (
                          <Button
                            type="button"
                            size="sm"
                            variant="primary"
                            onClick={() => handleStartConfirm(child)}
                            className="h-7 text-xs"
                          >
                            Confirm &amp; Link
                          </Button>
                        )}
                        {child.status === ConsultationStatus.SCHEDULED && child.id && (
                          <Button
                            type="button"
                            size="sm"
                            variant="success"
                            onClick={() => handleCompleteChild(child.id!)}
                            isLoading={completeConsultation.isPending}
                            className="h-7 text-xs"
                          >
                            <CheckCircle className="w-3.5 h-3.5 mr-1" />
                            Complete
                          </Button>
                        )}
                        {child.status !== ConsultationStatus.CANCELLED &&
                          child.status !== ConsultationStatus.COMPLETED &&
                          child.id && (
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              onClick={() => handleCancelChild(child.id!)}
                              className="h-7 text-xs text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
                            >
                              <XCircle className="w-3.5 h-3.5 mr-1" />
                              Cancel
                            </Button>
                          )}
                        {onEditSubmission && (
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            onClick={() => onEditSubmission(child)}
                            className="h-7 text-xs"
                          >
                            <Pencil className="w-3.5 h-3.5 mr-1" />
                            Edit
                          </Button>
                        )}
                        {child.id && (
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            onClick={() => handleDeleteChild(child.id!)}
                            className="h-7 text-xs text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </Drawer>
  );
}
