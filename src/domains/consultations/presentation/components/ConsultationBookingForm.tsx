import { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router';
import { useForm, Controller, useWatch } from 'react-hook-form';
import { isFallbackId } from '@/core/cache/fallback.utils';
import {
  consultationMatchesServiceSlug,
  getFallbackConsultationServiceInterest,
} from '../../domain/consultations.fallback';
import { useConsultations } from '../../application/use-cases/useConsultations';
import { useBookConsultation } from '../../application/use-cases/useBookConsultation';
import { useServiceOptions } from '@/domains/services/application/use-cases/useServiceOptions';
import type { ConsultationEntity } from '../../domain/entities/consultation.entity';
import type { CreateConsultationDto } from '../../infrastructure/consultations.dto';
import { MeetingType } from '../../domain/enums/meeting-type.enum';
import { ConsultationType } from '../../domain/enums/consultation-type.enum';
import { DeliveryFormat } from '../../domain/enums/delivery-format.enum';
import { MeetingTypePicker } from './MeetingTypePicker';
import { ServiceInterestSelect } from './ServiceInterestSelect';
import { ConsultationCalendar } from './ConsultationCalendar';
import { Button } from '@/shared/ui/button';
import { Form, FormGrid } from '@/shared/ui/form';
import { Input } from '@/shared/ui/input';
import { Textarea } from '@/shared/ui/textarea';
import { Badge } from '@/shared/ui/badge';
import { PrivacyNotice } from '@/domains/legal/presentation/components/PrivacyNotice';
import { formatDate } from '@/shared/utils/format';
import {
  CheckCircle2,
  Building2,
  Users,
  GraduationCap,
  Sparkles,
  Laptop,
  UserRound,
  Calendar,
  Clock,
  Timer,
  UserCheck,
  Check,
  AlertCircle,
} from 'lucide-react';

export interface ConsultationBookingFormProps {
  initialType?: 'consultation' | 'training';
  initialParentId?: string;
  initialTopic?: string;
  initialService?: string;
  availableOfferings?: ConsultationEntity[];
  /** When embedded on a dedicated Consultation/Training Detail Page, locks submission to this offering. */
  lockedOffering?: ConsultationEntity;
  onSuccess?: () => void;
  className?: string;
}

function getDefaultPreferredDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 2);
  return d.toISOString().slice(0, 10);
}

const SECTION_LABEL_CLASS =
  'text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider';

export function ConsultationBookingForm({
  initialType,
  initialParentId,
  initialTopic,
  initialService,
  availableOfferings,
  lockedOffering,
  onSuccess,
  className = '',
}: ConsultationBookingFormProps) {
  const [searchParams] = useSearchParams();
  const queryType = searchParams.get('type') as 'consultation' | 'training' | null;
  const querySessionId = searchParams.get('session') || searchParams.get('parentId') || undefined;
  const queryTopic = searchParams.get('topic') || undefined;
  const queryService = searchParams.get('service') || undefined;

  const defaultParentId = lockedOffering?.id || initialParentId || querySessionId;
  const [activeType, setActiveType] = useState<'consultation' | 'training'>(
    (lockedOffering?.type as 'consultation' | 'training') ||
      initialType ||
      queryType ||
      ConsultationType.CONSULTATION,
  );
  const defaultService = initialService || queryService;
  const isTraining = activeType === ConsultationType.TRAINING;
  const defaultTopic = isTraining && !defaultService ? initialTopic || queryTopic || '' : '';

  const { data: fetchedOfferings, isLoading: isLoadingOfferings } = useConsultations({
    isAdminView: false,
    limit: 100,
    enabled: !availableOfferings && !lockedOffering,
  });

  const offerings = useMemo(
    () => (lockedOffering ? [lockedOffering] : (availableOfferings ?? fetchedOfferings?.items ?? [])),
    [lockedOffering, availableOfferings, fetchedOfferings?.items],
  );

  const { options, message } = useServiceOptions();
  const trainingTracks = useMemo(
    () => options.filter((option) => option.training),
    [options],
  );
  const [isChangingSelection, setIsChangingSelection] = useState(false);
  const [selectionError, setSelectionError] = useState<string | null>(null);
  const [isBooked, setIsBooked] = useState<boolean>(false);
  const bookConsultation = useBookConsultation();

  const matchedServiceOfferingId = useMemo(() => {
    if (defaultParentId || !defaultService || !offerings.length) return '';
    return offerings.find((o) => consultationMatchesServiceSlug(o, defaultService))?.id || '';
  }, [defaultParentId, defaultService, offerings]);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    reset,
    formState: { errors },
  } = useForm<CreateConsultationDto>({
    defaultValues: {
      parentId: defaultParentId || matchedServiceOfferingId || '',
      name: '',
      email: '',
      phone: '',
      company: '',
      type: activeType,
      attendeesCount: activeType === ConsultationType.TRAINING ? 10 : 1,
      trainingTopic: defaultTopic,
      deliveryFormat: DeliveryFormat.VIRTUAL_INTERACTIVE,
      projectDescription: '',
      serviceInterest: defaultService ? [defaultService] : [],
      preferredDate: getDefaultPreferredDate(),
      preferredTime: '14:00',
      timezone: 'America/New_York',
      meetingType: MeetingType.VIDEO,
      notes: '',
    },
  });

  const formValues = useWatch({ control });
  const selectedParentId = formValues.parentId || matchedServiceOfferingId;
  const selectedAttendees = formValues.attendeesCount;
  const selectedTopic = formValues.trainingTopic;
  const selectedService = formValues.serviceInterest?.[0];
  const selectedDeliveryFormat = formValues.deliveryFormat;

  const selectedOffering = useMemo(
    () => lockedOffering ?? offerings.find((o) => o.id === selectedParentId),
    [lockedOffering, offerings, selectedParentId],
  );

  const filteredOfferings = useMemo(
    () => offerings.filter((item) => item.type === activeType),
    [offerings, activeType],
  );

  // Sync form values when a parent offering is matched/selected
  useEffect(() => {
    if (!selectedOffering) return;
    if (selectedOffering.id && formValues.parentId !== selectedOffering.id) {
      setValue('parentId', selectedOffering.id);
    }
    if (selectedOffering.type === ConsultationType.TRAINING || selectedOffering.type === ConsultationType.CONSULTATION) {
      setValue('type', selectedOffering.type);
    }
    if (selectedOffering.trainingTopic || selectedOffering.title) {
      setValue(
        'trainingTopic',
        selectedOffering.type === ConsultationType.TRAINING
          ? selectedOffering.trainingTopic || selectedOffering.title
          : undefined,
      );
      setValue('title', selectedOffering.title || selectedOffering.trainingTopic);
    }
    if (selectedOffering.serviceInterest?.length) {
      setValue('serviceInterest', selectedOffering.serviceInterest);
    }
    if (selectedOffering.deliveryFormat) {
      setValue('deliveryFormat', selectedOffering.deliveryFormat);
    }
    if (selectedOffering.meetingType) {
      setValue('meetingType', selectedOffering.meetingType);
    }
    if (selectedOffering.preferredDate) {
      setValue(
        'preferredDate',
        new Date(selectedOffering.preferredDate).toISOString().slice(0, 10),
      );
    }
    if (selectedOffering.preferredTime) {
      setValue('preferredTime', selectedOffering.preferredTime.replace(/\s*UTC$/i, ''));
    }
    if (selectedOffering.timezone) {
      setValue('timezone', selectedOffering.timezone);
    }
  }, [selectedOffering, formValues.parentId, setValue]);

  const handleSelectOffering = (offering: ConsultationEntity) => {
    if (!offering.id) return;
    setSelectionError(null);
    setValue('parentId', offering.id);
    setValue('type', offering.type);
    setActiveType(offering.type);
    setValue(
      'attendeesCount',
      offering.type === ConsultationType.TRAINING ? 10 : 1,
    );
    setIsChangingSelection(false);
  };

  const handleSwitchType = (nextType: 'consultation' | 'training') => {
    setActiveType(nextType);
    setValue('type', nextType);
    setValue('attendeesCount', nextType === ConsultationType.TRAINING ? 10 : 1);
    if (selectedOffering && selectedOffering.type !== nextType) {
      setValue('parentId', '');
      setIsChangingSelection(true);
    }
  };

  const onSubmit = async (data: CreateConsultationDto) => {
    if (offerings.length > 0 && !data.parentId) {
      setSelectionError(
        `Please select an admin-created ${isTraining ? 'training program' : 'consultation'} before submitting.`,
      );
      setIsChangingSelection(true);
      return;
    }

    const fallbackService = options.find((option) => option.id === data.serviceInterest?.[0]);
    const resolvedParentId = (() => {
      if (!data.parentId) return undefined;
      if (!isFallbackId(data.parentId)) return data.parentId;
      const liveMatch = offerings.find(
        (item) =>
          item.id &&
          !isFallbackId(item.id) &&
          selectedOffering &&
          item.displayTitle.toLowerCase() === selectedOffering.displayTitle.toLowerCase(),
      );
      return liveMatch?.id;
    })();
    const fallbackInterest = getFallbackConsultationServiceInterest(data.parentId);
    const resolvedInterest = selectedOffering?.serviceInterest?.length
      ? selectedOffering.serviceInterest
      : fallbackInterest.length > 0
        ? fallbackInterest
        : fallbackService
          ? [fallbackService.id]
          : [];

    try {
      await bookConsultation.mutateAsync({
        ...data,
        parentId: resolvedParentId,
        type: selectedOffering?.type || activeType,
        serviceInterest: resolvedInterest,
        trainingTopic:
          (selectedOffering?.type || activeType) === ConsultationType.TRAINING
            ? selectedOffering?.trainingTopic ||
              selectedOffering?.title ||
              fallbackService?.label ||
              defaultTopic
            : undefined,
      });
      setIsBooked(true);
      if (onSuccess) onSuccess();
    } catch (err) {
      console.error('Failed to submit consultation or training form', err);
    }
  };

  if (isBooked) {
    return (
      <div
        className={`p-8 sm:p-12 text-center space-y-5 bg-brand-500/10 dark:bg-brand-950/20 border border-brand-500/20 dark:border-brand-800 rounded-3xl ${className}`}
      >
        <div className="w-16 h-16 mx-auto rounded-full bg-brand-500/20 dark:bg-brand-900/60 flex items-center justify-center text-brand-500 dark:text-brand-400">
          <CheckCircle2 className="w-10 h-10" />
        </div>
        <div className="space-y-2">
          <Badge variant="brand" size="md">
            Pending review
          </Badge>
          <h3 className="text-2xl font-bold text-slate-900 dark:text-white">
            {isTraining ? 'Training registration received' : 'Consultation request received'}
          </h3>
          {selectedOffering && (
            <p className="text-sm font-semibold text-brand-700 dark:text-brand-300">
              Program: {selectedOffering.displayTitle}
            </p>
          )}
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-lg mx-auto leading-relaxed">
            Your submission for{' '}
            <strong className="text-slate-900 dark:text-white">
              {formValues.preferredDate} at {formValues.preferredTime} ({formValues.timezone})
            </strong>{' '}
            has been attached to this {isTraining ? 'training program' : 'consultation'}. Our team
            will confirm and send details to {formValues.email}.
          </p>
        </div>

        <div className="pt-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setIsBooked(false);
              reset();
              setIsChangingSelection(!defaultParentId);
            }}
          >
            {isTraining ? 'Register for Another Training' : 'Book Another Consultation'}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className={className}>
      <Form onSubmit={handleSubmit(onSubmit)} className="space-y-7">
        {bookConsultation.isError && (
          <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-sm text-red-700 dark:text-red-300">
            {bookConsultation.error?.message ||
              'Failed to complete submission. Please verify required fields.'}
          </div>
        )}

        {/* Header (hidden when embedded with lockedOffering on detail page) */}
        {!lockedOffering && (
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-brand-600 text-white shrink-0 shadow-xs">
                {isTraining ? (
                  <GraduationCap className="w-5 h-5" />
                ) : (
                  <UserRound className="w-5 h-5" />
                )}
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                  {isTraining ? 'Plan training for your team' : 'Tell us about your project'}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {isTraining
                    ? 'Select a training program created by our team and register your cohort.'
                    : 'Select a consultation track and submit your goals to book a session.'}
                </p>
              </div>
            </div>
            <Badge variant="brand" size="sm" className="shrink-0">
              {isTraining ? 'Team Training' : '1-on-1 Advisory'}
            </Badge>
          </div>
        )}

        {/* Step 1: Select Admin-Created Consultation or Training (omitted when locked to detail page offering) */}
        {!lockedOffering && (
        <div className="space-y-3 p-4 rounded-2xl bg-slate-50/90 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/80">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className={SECTION_LABEL_CLASS}>
                1. Select {isTraining ? 'Training Program' : 'Consultation Track'} *
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Your form submission will be recorded directly under your selected program.
              </p>
            </div>

            {/* Type Switcher Pills */}
            <div className="flex bg-white dark:bg-slate-900 rounded-xl p-1 border border-slate-200 dark:border-slate-700">
              <button
                type="button"
                onClick={() => handleSwitchType(ConsultationType.CONSULTATION)}
                className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                  !isTraining
                    ? 'bg-brand-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Consultations
              </button>
              <button
                type="button"
                onClick={() => handleSwitchType(ConsultationType.TRAINING)}
                className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                  isTraining
                    ? 'bg-brand-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Trainings
              </button>
            </div>
          </div>

          {selectionError && (
            <div
              role="alert"
              className="flex items-center gap-2 p-2.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-xs font-medium text-red-700 dark:text-red-300"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{selectionError}</span>
            </div>
          )}

          {/* Selected Offering Summary Card */}
          {selectedOffering && !isChangingSelection ? (
            <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border-2 border-brand-500 shadow-xs space-y-2.5">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge variant="brand" size="sm">
                      Selected {selectedOffering.type === ConsultationType.TRAINING ? 'Training' : 'Consultation'}
                    </Badge>
                    {selectedOffering.durationMinutes && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        <Timer className="w-3 h-3" />
                        {selectedOffering.durationMinutes} min
                      </span>
                    )}
                    {selectedOffering.instructor && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        <UserCheck className="w-3 h-3" />
                        {selectedOffering.instructor}
                      </span>
                    )}
                  </div>
                  <h5 className="text-sm font-bold text-slate-900 dark:text-white">
                    {selectedOffering.displayTitle}
                  </h5>
                  <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                    {selectedOffering.projectDescription}
                  </p>
                </div>

                {filteredOfferings.length > 1 && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setIsChangingSelection(true)}
                    className="shrink-0 text-xs"
                  >
                    Change
                  </Button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400">
                {selectedOffering.preferredDate && (
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-brand-500" />
                    {formatDate(selectedOffering.preferredDate, 'MMM d, yyyy')}
                  </span>
                )}
                {selectedOffering.preferredTime && (
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3 h-3 text-brand-500" />
                    {selectedOffering.preferredTime} ({selectedOffering.timezone})
                  </span>
                )}
                {selectedOffering.maxCapacity && (
                  <span className="inline-flex items-center gap-1">
                    <Users className="w-3 h-3 text-brand-500" />
                    {Math.max(
                      0,
                      selectedOffering.maxCapacity - (selectedOffering.submissionsCount ?? 0),
                    )}{' '}
                    / {selectedOffering.maxCapacity} spots left
                  </span>
                )}
              </div>
            </div>
          ) : isLoadingOfferings ? (
            <div className="space-y-2">
              {[1, 2].map((n) => (
                <div
                  key={n}
                  className="h-20 rounded-xl bg-white/70 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 animate-pulse"
                />
              ))}
            </div>
          ) : filteredOfferings.length > 0 ? (
            <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
              {filteredOfferings.map((offering) => {
                const isSelected = selectedParentId === offering.id;
                const isFull = Boolean(
                  offering.maxCapacity &&
                    (offering.submissionsCount ?? 0) >= offering.maxCapacity,
                );
                return (
                  <button
                    key={offering.id}
                    type="button"
                    disabled={isFull}
                    aria-pressed={isSelected}
                    onClick={() => handleSelectOffering(offering)}
                    className={`w-full p-3.5 rounded-xl border text-left transition-all ${
                      isFull
                        ? 'opacity-60 cursor-not-allowed border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900'
                        : isSelected
                          ? 'cursor-pointer border-brand-500 bg-brand-50/70 dark:bg-brand-950/40 ring-2 ring-brand-500/20 shadow-xs'
                          : 'cursor-pointer border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-brand-400'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="font-bold text-sm text-slate-900 dark:text-white">
                        {offering.displayTitle}
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {isFull ? (
                          <Badge variant="danger" size="sm">
                            Full
                          </Badge>
                        ) : isSelected ? (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-brand-600 dark:text-brand-400">
                            <Check className="w-3.5 h-3.5" /> Selected
                          </span>
                        ) : (
                          <Badge variant="neutral" size="sm">
                            Select
                          </Badge>
                        )}
                      </div>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                      {offering.projectDescription}
                    </p>
                    <div className="flex flex-wrap items-center gap-3 mt-2 text-[11px] text-slate-500 dark:text-slate-400">
                      {offering.preferredDate && (
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-brand-500" />
                          {formatDate(offering.preferredDate, 'MMM d, yyyy')}
                        </span>
                      )}
                      {offering.durationMinutes && (
                        <span className="inline-flex items-center gap-1">
                          <Timer className="w-3 h-3 text-brand-500" />
                          {offering.durationMinutes} min
                        </span>
                      )}
                      {offering.instructor && (
                        <span className="inline-flex items-center gap-1">
                          <UserCheck className="w-3 h-3 text-brand-500" />
                          {offering.instructor}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="p-4 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/60 text-center space-y-1">
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                No {isTraining ? 'training programs' : 'consultation tracks'} are currently scheduled.
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                You can still submit a direct request below and our team will coordinate a session.
              </p>
            </div>
          )}
        </div>
        )}

        {/* Team Size (Training only) */}
        {isTraining && (
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 space-y-2">
            <label className={`${SECTION_LABEL_CLASS} flex items-center gap-1.5`}>
              <Users className="w-3.5 h-3.5 text-brand-500" />
              How many people will attend?
            </label>
            <div className="grid grid-cols-1 @sm:grid-cols-2 gap-2.5 pt-1">
              {[
                { value: 5, label: 'Small Team (1-5)' },
                { value: 12, label: 'Core Team (6-15)' },
                { value: 25, label: 'Department (16-30)' },
                { value: 50, label: 'Enterprise (30+)' },
              ].map((tier) => (
                <button
                  key={tier.value}
                  type="button"
                  onClick={() => setValue('attendeesCount', tier.value)}
                  className={`py-2 px-2 rounded-xl text-xs font-semibold border transition-all text-center cursor-pointer active:scale-95 ${
                    selectedAttendees === tier.value
                      ? 'bg-brand-500 text-white border-brand-500 shadow-xs'
                      : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-brand-500'
                  }`}
                >
                  {tier.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 2: Contact Details */}
        <div className="space-y-4">
          <h4 className={SECTION_LABEL_CLASS}>2. Contact Details</h4>
          <FormGrid>
            <Input
              label="Your Full Name"
              required
              placeholder="e.g. Sarah Johnson"
              {...register('name', { required: 'Please enter your full name' })}
              error={errors.name?.message}
            />
            <Input
              label="Work Email"
              type="email"
              required
              placeholder="e.g. sarah@techcorp.com"
              {...register('email', { required: 'Please enter a valid work email' })}
              error={errors.email?.message}
            />
            <Input
              label="Company / Organization"
              required={isTraining}
              placeholder="e.g. TechCorp Inc."
              {...register('company', {
                required: isTraining ? 'Company name is required for training sessions' : false,
              })}
              error={errors.company?.message}
            />
            <Input
              label="Phone Number"
              type="tel"
              placeholder="e.g. +1 (415) 555-2671"
              helperText="Optional — for urgent coordination"
              {...register('phone')}
            />
          </FormGrid>
        </div>

        {/* Step 3: Goals / Requirements */}
        <div className="space-y-4">
          <h4 className={SECTION_LABEL_CLASS}>
            3. {isTraining ? 'Team Goals & Skill Level' : 'Your Goals & Questions'}
          </h4>

          {isTraining && filteredOfferings.length === 0 && trainingTracks.length > 0 && (
            <div className="space-y-2.5">
              {message && (
                <p role="status" className="text-sm text-slate-500">
                  {message}
                </p>
              )}
              {trainingTracks.map((track) => {
                const isSelected = selectedService
                  ? selectedService === track.id
                  : selectedTopic === track.label;
                return (
                  <button
                    key={track.id}
                    aria-pressed={isSelected}
                    type="button"
                    onClick={() => {
                      setValue('trainingTopic', track.label);
                      setValue('serviceInterest', [track.id]);
                    }}
                    className={`w-full p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'border-brand-500 bg-brand-500/10 dark:bg-brand-950/40 ring-1 ring-brand-500/30 shadow-xs'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-slate-900 dark:text-white">
                        {track.label}
                      </span>
                      {isSelected && (
                        <Badge variant="brand" size="sm">
                          Selected
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      {track.description}
                    </p>
                  </button>
                );
              })}
            </div>
          )}

          {!isTraining && (
            <Controller
              control={control}
              name="serviceInterest"
              render={({ field }) => (
                <ServiceInterestSelect
                  options={options}
                  helperText={message}
                  value={field.value || []}
                  onChange={field.onChange}
                />
              )}
            />
          )}

          <Textarea
            label={
              isTraining
                ? 'What should your team focus on during this training?'
                : 'What would you like to discuss in this consultation?'
            }
            required
            rows={4}
            placeholder={
              isTraining
                ? 'Share your team’s current experience level, tech stack, and specific exercises you want covered...'
                : 'Describe your current architecture, timeline, bottlenecks, or questions you want to cover...'
            }
            {...register('projectDescription', {
              required: isTraining
                ? 'Please describe what your team wants to learn.'
                : 'Please describe what you would like to discuss.',
            })}
            error={errors.projectDescription?.message}
          />
        </div>

        {/* Step 4: Schedule & Format */}
        <div className="space-y-4">
          <div>
            <h4 className={SECTION_LABEL_CLASS}>
              4. {isTraining ? 'Delivery Format & Schedule' : 'Session Time & Format'}
            </h4>
            <p className="text-xs text-slate-500 mt-1">
              {isTraining
                ? 'Choose your preferred delivery format and date.'
                : 'Choose your preferred date, time, and meeting format.'}
            </p>
          </div>

          {isTraining ? (
            <div className="grid grid-cols-1 @lg:grid-cols-3 gap-3">
              {[
                {
                  format: DeliveryFormat.VIRTUAL_INTERACTIVE,
                  icon: Laptop,
                  label: 'Online workshop',
                  desc: 'Practice together online with an instructor',
                },
                {
                  format: DeliveryFormat.ON_SITE_INTENSIVE,
                  icon: Building2,
                  label: 'At your workplace',
                  desc: 'Work through examples together in person',
                },
                {
                  format: DeliveryFormat.HYBRID,
                  icon: Sparkles,
                  label: 'Online and self-paced',
                  desc: 'Practice on your own and meet weekly to ask questions',
                },
              ].map((item) => {
                const isSelected = selectedDeliveryFormat === item.format;
                const Icon = item.icon;
                return (
                  <button
                    key={item.format}
                    type="button"
                    onClick={() => {
                      setValue('deliveryFormat', item.format);
                      setValue(
                        'meetingType',
                        item.format === DeliveryFormat.ON_SITE_INTENSIVE
                          ? MeetingType.IN_PERSON
                          : MeetingType.VIDEO,
                      );
                    }}
                    className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer active:scale-95 ${
                      isSelected
                        ? 'border-brand-500 bg-brand-500/10 dark:bg-brand-950/40 ring-1 ring-brand-500/30 shadow-xs'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center mb-2 ${
                        isSelected
                          ? 'bg-brand-500 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="font-bold text-xs text-slate-900 dark:text-white">
                      {item.label}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {item.desc}
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <Controller
              control={control}
              name="meetingType"
              render={({ field }) => (
                <MeetingTypePicker
                  value={field.value || MeetingType.VIDEO}
                  onChange={field.onChange}
                />
              )}
            />
          )}

          <ConsultationCalendar
            selectedDate={formValues.preferredDate}
            onSelectDate={(date) => {
              setValue('preferredDate', date);
            }}
            selectedTime={formValues.preferredTime}
            onSelectTime={(time) => {
              setValue('preferredTime', time);
            }}
            timezone={formValues.timezone || 'America/New_York'}
            onTimezoneChange={(tz) => {
              setValue('timezone', tz);
            }}
          />
        </div>

        <PrivacyNotice purpose="scheduling and delivering your consultation or training session" />

        {/* Submit */}
        <div className="pt-4 flex flex-col @md:flex-row items-stretch @md:items-center justify-between gap-4 border-t border-slate-200 dark:border-slate-800">
          <p className="text-xs text-slate-500 dark:text-slate-400 text-center @md:text-left">
            We’ll email the session details after your request is confirmed.
          </p>
          <Button
            type="submit"
            variant="primary"
            size="lg"
            isLoading={bookConsultation.isPending}
            className="w-full @md:w-auto shrink-0"
          >
            {isTraining ? 'Submit Training Registration' : 'Submit Consultation Request'}
          </Button>
        </div>
      </Form>
    </div>
  );
}
