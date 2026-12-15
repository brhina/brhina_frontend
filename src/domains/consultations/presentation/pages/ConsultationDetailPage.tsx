import { useState, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router';
import {
  Calendar,
  Clock,
  Users,
  Timer,
  UserCheck,
  Video,
  GraduationCap,
  Mail,
  Phone,
  Building2,
  ExternalLink,
  Link as LinkIcon,
  Search,
  Inbox,
  FileText,
  Loader2,
} from 'lucide-react';
import { useAuthStore } from '@/core/auth/auth.store';
import { useConsultation } from '../../application/use-cases/useConsultation';
import { useCreateConsultation } from '../../application/use-cases/useCreateConsultation';
import { useUpdateConsultation } from '../../application/use-cases/useUpdateConsultation';
import { useConfirmConsultation } from '../../application/use-cases/useConfirmConsultation';
import { useCancelConsultation } from '../../application/use-cases/useCancelConsultation';
import { useCompleteConsultation } from '../../application/use-cases/useCompleteConsultation';
import { useDeleteConsultation } from '../../application/use-cases/useDeleteConsultation';
import type { ConsultationEntity } from '../../domain/entities/consultation.entity';
import type {
  CreateConsultationDto,
  UpdateConsultationDto,
} from '../../infrastructure/consultations.dto';
import { ConsultationStatus } from '../../domain/enums/consultation-status.enum';
import { ConsultationType } from '../../domain/enums/consultation-type.enum';
import { ConsultationForm } from '../components/ConsultationForm';
import { ConsultationBookingForm } from '../components/ConsultationBookingForm';
import { NotFoundError } from '@/core/errors/AppError';
import { Modal } from '@/shared/ui/modal';
import { Button } from '@/shared/ui/button';
import { Badge } from '@/shared/ui/badge';
import { Input } from '@/shared/ui/input';
import { Card, CardHeader, CardTitle, CardContent } from '@/shared/ui/card';
import { sanitizeHref } from '@/shared/utils/url';
import { formatDate } from '@/shared/utils/format';

export function ConsultationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, hasPermission } = useAuthStore();

  const isStaff = Boolean(user?.isAdmin || hasPermission('consultations:read'));
  const canWrite = Boolean(user?.isAdmin || hasPermission('consultations:write'));
  const canDelete = Boolean(user?.isAdmin || hasPermission('consultations:delete'));

  const {
    data: consultation,
    isLoading,
    error,
    refetch,
  } = useConsultation(id, { isAdminView: isStaff });

  const createConsultation = useCreateConsultation();
  const updateConsultation = useUpdateConsultation();
  const confirmConsultation = useConfirmConsultation();
  const cancelConsultation = useCancelConsultation();
  const completeConsultation = useCompleteConsultation();
  const deleteConsultation = useDeleteConsultation();

  // UI state
  const [copiedLink, setCopiedLink] = useState(false);
  const [isEditDrawerOpen, setIsEditDrawerOpen] = useState(false);
  const [editingSubmission, setEditingSubmission] = useState<ConsultationEntity | null>(null);
  const [isAddingSubmission, setIsAddingSubmission] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  // Admin submitted-forms filtering & inline confirm
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [confirmingChildId, setConfirmingChildId] = useState<string | null>(null);
  const [meetingLinkInput, setMeetingLinkInput] = useState('');
  const [confirmNotesInput, setConfirmNotesInput] = useState('');

  const submissions = useMemo(
    () => consultation?.submissions ?? [],
    [consultation?.submissions],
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
    let activeSeats = 0;
    for (const s of submissions) {
      if (s.status === ConsultationStatus.PENDING) pending++;
      if (s.status === ConsultationStatus.SCHEDULED) scheduled++;
      if (s.status === ConsultationStatus.COMPLETED) completed++;
      if (s.status !== ConsultationStatus.CANCELLED) {
        activeSeats += s.attendeesCount || 1;
      }
    }
    return { pending, scheduled, completed, activeSeats };
  }, [submissions]);

  const handleShare = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      void navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  const handleFormSubmit = async (
    dto: CreateConsultationDto | UpdateConsultationDto,
  ) => {
    if (editingSubmission?.id) {
      await updateConsultation.mutateAsync({
        id: editingSubmission.id,
        data: dto as UpdateConsultationDto,
      });
      setEditingSubmission(null);
    } else if (isAddingSubmission) {
      await createConsultation.mutateAsync(dto as CreateConsultationDto);
      setIsAddingSubmission(false);
    } else if (consultation?.id) {
      await updateConsultation.mutateAsync({
        id: consultation.id,
        data: dto as UpdateConsultationDto,
      });
      setIsEditDrawerOpen(false);
    }
    void refetch();
  };

  const handleDeleteOffering = async () => {
    if (!consultation?.id) return;
    await deleteConsultation.mutateAsync(consultation.id);
    setIsDeleteModalOpen(false);
    navigate('/consultations', { replace: true });
  };

  const handleStartConfirm = (child: ConsultationEntity) => {
    if (!child.id) return;
    setConfirmingChildId(child.id);
    setMeetingLinkInput(child.meetingLink || consultation?.meetingLink || '');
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
  };

  const handleCompleteChild = async (childId: string) => {
    await completeConsultation.mutateAsync(childId);
    void refetch();
  };

  const handleCancelChild = async (childId: string) => {
    const reason = window.prompt('Provide an optional cancellation reason:');
    if (reason !== null) {
      await cancelConsultation.mutateAsync({ id: childId, data: { reason } });
      void refetch();
    }
  };

  const handleDeleteChild = async (childId: string) => {
    if (window.confirm('Delete this submitted form permanently?')) {
      await deleteConsultation.mutateAsync(childId);
      void refetch();
    }
  };

  const renderStatusBadge = (status: ConsultationStatus, forOffering = false) => {
    switch (status) {
      case ConsultationStatus.PENDING:
        return (
          <Badge variant="warning" size="sm">
            {forOffering ? 'Draft / Hidden' : 'Pending Review'}
          </Badge>
        );
      case ConsultationStatus.SCHEDULED:
        return (
          <Badge variant="brand" size="sm">
            {forOffering ? 'Open for Registration' : 'Confirmed'}
          </Badge>
        );
      case ConsultationStatus.COMPLETED:
        return (
          <Badge variant="success" size="sm">
            Completed
          </Badge>
        );
      case ConsultationStatus.CANCELLED:
        return (
          <Badge variant="neutral" size="sm">
            Cancelled
          </Badge>
        );
      default:
        return (
          <Badge variant="neutral" size="sm">
            {status}
          </Badge>
        );
    }
  };

  if (isLoading) {
    return (
      <div className="py-24 flex flex-col items-center justify-center gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-brand-500" />
        <p className="text-sm text-slate-500">Loading session details...</p>
      </div>
    );
  }

  if (error || !consultation) {
    const missing = error instanceof NotFoundError;
    return (
      <div role="alert" className="mx-auto max-w-xl px-4 py-20 text-center space-y-4">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
          {missing ? 'Session Not Found' : 'Could not load session details'}
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {missing
            ? 'This consultation or training program is no longer available.'
            : 'Please try again or return to the consultations directory.'}
        </p>
        <div className="flex justify-center gap-2 pt-2">
          {!missing && (
            <Button size="sm" variant="outline" onClick={() => void refetch()}>
              Try again
            </Button>
          )}
          <Link to="/consultations">
            <Button variant="primary" size="sm">
              Consultations &amp; Trainings
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const isTraining = consultation.type === ConsultationType.TRAINING;
  const dateFormatted = consultation.preferredDate
    ? formatDate(consultation.preferredDate, 'MMM d, yyyy')
    : 'Flexible Schedule';
  const totalSubmissions = consultation.submissionsCount ?? submissions.length;
  const usedSeats = isStaff ? counts.activeSeats : totalSubmissions;
  const isFull = Boolean(
    consultation.maxCapacity && usedSeats >= consultation.maxCapacity,
  );
  const remainingSpots = consultation.maxCapacity
    ? Math.max(0, consultation.maxCapacity - usedSeats)
    : null;

  const overviewCard = (
    <Card className="border-slate-200 dark:border-slate-800 rounded-2xl">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg">
          {isTraining ? 'Program Overview & Curriculum' : 'Consultation Overview'}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
          {consultation.projectDescription}
        </p>

        {consultation.serviceInterest.length > 0 && (
          <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Focus Areas
            </div>
            <div className="flex flex-wrap gap-1.5">
              {consultation.serviceInterest.map((tag) => (
                <span
                  key={tag}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-300 capitalize"
                >
                  {tag.replace(/-/g, ' ')}
                </span>
              ))}
            </div>
          </div>
        )}

        {isStaff && consultation.meetingLink && (
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2 text-xs">
            <span className="font-semibold text-slate-500">Default Meeting Bridge:</span>
            <a
              href={sanitizeHref(consultation.meetingLink)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-brand-600 dark:text-brand-400 hover:underline truncate"
            >
              <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{consultation.meetingLink}</span>
            </a>
          </div>
        )}

        {isStaff && consultation.notes && (
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 flex items-start gap-2">
            <FileText className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                Internal Staff Notes:{' '}
              </span>
              {consultation.notes}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );

  return (
    <div className="max-w-7xl mx-auto w-full px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Staff Control Header */}
      {isStaff && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-900/60">
          <div className="flex flex-wrap items-center gap-2">
            {renderStatusBadge(consultation.status, true)}
            <Badge variant="neutral" size="sm">
              {totalSubmissions} {totalSubmissions === 1 ? 'submission' : 'submissions'}
            </Badge>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {canWrite && (
              <>
                <Button
                  type="button"
                  variant="outline"
                  size="xs"
                  onClick={() => setIsEditDrawerOpen(true)}
                >
                  Edit Program
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  size="xs"
                  onClick={() => setIsAddingSubmission(true)}
                >
                  Add Submission
                </Button>
              </>
            )}
            {canDelete && (
              <Button
                type="button"
                variant="danger"
                size="xs"
                onClick={() => setIsDeleteModalOpen(true)}
              >
                Delete
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Title Header */}
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={isTraining ? 'brand' : 'info'} size="sm">
              {isTraining ? 'Corporate Training' : '1-on-1 Consultation'}
            </Badge>
            {renderStatusBadge(consultation.status, true)}
            {consultation.deliveryFormat && (
              <Badge variant="neutral" size="sm" className="capitalize">
                {consultation.deliveryFormat.replace(/_/g, ' ')}
              </Badge>
            )}
          </div>

          {!isStaff && (
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={handleShare}
              className="text-xs text-slate-600 dark:text-slate-300"
            >
              {copiedLink ? 'Link Copied' : 'Share'}
            </Button>
          )}
        </div>

        <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
          {consultation.displayTitle}
        </h1>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm text-slate-500 dark:text-slate-400 pt-1">
          <div className="flex items-center gap-1.5">
            <Calendar className="h-4 w-4 text-brand-500" />
            <span>{dateFormatted}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Clock className="h-4 w-4 text-brand-500" />
            <span>
              {consultation.preferredTime || 'Flexible time'} ({consultation.timezone || 'UTC'})
            </span>
          </div>
          {consultation.durationMinutes && (
            <div className="flex items-center gap-1.5">
              <Timer className="h-4 w-4 text-brand-500" />
              <span>{consultation.durationMinutes} minutes</span>
            </div>
          )}
          {consultation.instructor && (
            <div className="flex items-center gap-1.5">
              <UserCheck className="h-4 w-4 text-brand-500" />
              <span>Led by {consultation.instructor}</span>
            </div>
          )}
          {remainingSpots !== null && (
            <div className="flex items-center gap-1.5">
              <Users className="h-4 w-4 text-brand-500" />
              <span>
                {remainingSpots} of {consultation.maxCapacity} spots available
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Main Content: Single clean stack for Admin; 2-column Overview + Form for Public */}
      {isStaff ? (
        <div className="space-y-6">
          {overviewCard}

          <Card className="border-slate-200 dark:border-slate-800 rounded-2xl">
            <CardHeader className="pb-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <span>Submitted Forms</span>
                    <Badge variant="brand" size="sm">
                      {submissions.length}
                    </Badge>
                  </CardTitle>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    {counts.pending} pending · {counts.scheduled} confirmed · {counts.completed}{' '}
                    completed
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
            </CardHeader>

            <CardContent className="space-y-4">
              {submissions.length > 0 && (
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Filter submitted forms by attendee, email, company..."
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>
              )}

              {filteredSubmissions.length === 0 ? (
                <div className="py-10 px-4 text-center rounded-xl border border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 space-y-2">
                  <Inbox className="w-8 h-8 mx-auto text-slate-400" />
                  <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                    {submissions.length === 0
                      ? 'No submitted forms yet'
                      : 'No submitted forms match this filter'}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                    When public visitors select this {isTraining ? 'training' : 'consultation'} and submit the form, their submissions appear here.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredSubmissions.map((child) => {
                    const isConfirming = confirmingChildId === child.id;
                    return (
                      <div
                        key={child.id}
                        className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3"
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

                        <p className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/60 p-3 rounded-lg border border-slate-100 dark:border-slate-800">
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

                        {isConfirming && child.id && (
                          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-3">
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

                        <div className="flex flex-wrap items-center justify-end gap-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                          {child.status === ConsultationStatus.PENDING &&
                            child.id &&
                            !isConfirming && (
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
                                Cancel
                              </Button>
                            )}
                          {canWrite && (
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              onClick={() => setEditingSubmission(child)}
                              className="h-7 text-xs"
                            >
                              Edit
                            </Button>
                          )}
                          {canDelete && child.id && (
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              onClick={() => handleDeleteChild(child.id!)}
                              className="h-7 text-xs text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40"
                            >
                              Delete
                            </Button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-6">
            {overviewCard}

            <Card className="border-slate-200 dark:border-slate-800 rounded-2xl">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">How It Works</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 space-y-1">
                    <div className="font-bold text-slate-900 dark:text-white">
                      1. Submit Request
                    </div>
                    <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                      Share your contact details, team size, and goals using the form.
                    </p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 space-y-1">
                    <div className="font-bold text-slate-900 dark:text-white">
                      2. Schedule Review
                    </div>
                    <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                      Our team confirms your slot and prepares any session materials.
                    </p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 space-y-1">
                    <div className="font-bold text-slate-900 dark:text-white">
                      3. Join Session
                    </div>
                    <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                      Receive your meeting or workshop link by email before start time.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-5 lg:sticky lg:top-20">
            <Card className="border-slate-200 dark:border-slate-800 rounded-2xl">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2 text-brand-600 dark:text-brand-400 font-bold text-xs uppercase tracking-wider">
                  {isTraining ? (
                    <GraduationCap className="h-4 w-4" />
                  ) : (
                    <Video className="h-4 w-4" />
                  )}
                  <span>{isTraining ? 'Team Registration' : 'Session Booking'}</span>
                </div>
                <CardTitle className="text-lg">
                  {isTraining ? 'Register Your Team' : 'Book This Consultation'}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {isFull ? (
                  <div className="p-6 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-center space-y-2">
                    <p className="text-sm font-bold text-slate-900 dark:text-white">
                      Session at Full Capacity
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      All available spots for this offering have been reserved.
                    </p>
                  </div>
                ) : (
                  <ConsultationBookingForm
                    lockedOffering={consultation}
                    onSuccess={() => void refetch()}
                  />
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* Staff Edit Program Modal */}
      <Modal
        isOpen={isEditDrawerOpen}
        onClose={() => setIsEditDrawerOpen(false)}
        title={`Edit: ${consultation.displayTitle}`}
        description="Update program overview, schedule, capacity, or publication status."
        size="2xl"
      >
        <ConsultationForm
          initialData={consultation}
          onSubmit={handleFormSubmit}
          onCancel={() => setIsEditDrawerOpen(false)}
          isLoading={updateConsultation.isPending}
        />
      </Modal>

      {/* Staff Add / Edit Child Submission Modal */}
      <Modal
        isOpen={isAddingSubmission || Boolean(editingSubmission)}
        onClose={() => {
          setIsAddingSubmission(false);
          setEditingSubmission(null);
        }}
        title={
          editingSubmission
            ? `Edit Submission: ${editingSubmission.name || 'Attendee'}`
            : `Add Submission to ${consultation.displayTitle}`
        }
        description="Manage a participant or team registration attached to this program."
        size="2xl"
      >
        <ConsultationForm
          initialData={editingSubmission}
          parentOffering={editingSubmission ? undefined : consultation}
          onSubmit={handleFormSubmit}
          onCancel={() => {
            setIsAddingSubmission(false);
            setEditingSubmission(null);
          }}
          isLoading={createConsultation.isPending || updateConsultation.isPending}
        />
      </Modal>

      {/* Staff Delete Program Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Delete Program?"
      >
        <div className="space-y-4 pt-2">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Are you sure you want to delete{' '}
            <strong className="text-slate-900 dark:text-white">
              {consultation.displayTitle}
            </strong>
            ? All submitted forms attached to this program will also be removed.
          </p>
          <div className="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsDeleteModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="danger"
              size="sm"
              isLoading={deleteConsultation.isPending}
              onClick={handleDeleteOffering}
            >
              Delete Program
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default ConsultationDetailPage;
export { ConsultationDetailPage as Component };
