import { useServiceOptions } from '@/domains/services/application/use-cases/useServiceOptions';
import { useState, type FormEvent } from 'react';
import type { ConsultationEntity } from '../../domain/entities/consultation.entity';
import type {
  CreateConsultationDto,
  UpdateConsultationDto,
} from '../../infrastructure/consultations.dto';
import { ConsultationType } from '../../domain/enums/consultation-type.enum';
import { ConsultationStatus } from '../../domain/enums/consultation-status.enum';
import { DeliveryFormat } from '../../domain/enums/delivery-format.enum';
import { MeetingType } from '../../domain/enums/meeting-type.enum';
import { Input } from '@/shared/ui/input';
import { Textarea } from '@/shared/ui/textarea';
import { Select } from '@/shared/ui/select';
import { Button } from '@/shared/ui/button';
import { Badge } from '@/shared/ui/badge';
import { Form, FormSection, FormGrid, FormActions } from '@/shared/ui/form';
import {
  Video,
  GraduationCap,
  Calendar,
  Clock,
  Users,
  Building2,
  Link as LinkIcon,
  DollarSign,
  Layers,
  UserCheck,
  Timer,
  Sparkles,
} from 'lucide-react';

export interface ConsultationFormProps {
  initialData?: ConsultationEntity | null;
  defaultType?: 'consultation' | 'training';
  parentOffering?: ConsultationEntity | null;
  onSubmit: (dto: CreateConsultationDto | UpdateConsultationDto) => void | Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

const TIMEZONE_OPTIONS = [
  { value: 'UTC', label: 'UTC (Coordinated Universal Time)' },
  { value: 'America/New_York', label: 'America/New_York (EST/EDT)' },
  { value: 'America/Chicago', label: 'America/Chicago (CST/CDT)' },
  { value: 'America/Los_Angeles', label: 'America/Los_Angeles (PST/PDT)' },
  { value: 'Europe/London', label: 'Europe/London (GMT/BST)' },
  { value: 'Europe/Paris', label: 'Europe/Paris (CET/CEST)' },
  { value: 'Africa/Addis_Ababa', label: 'Africa/Addis_Ababa (EAT)' },
  { value: 'Asia/Dubai', label: 'Asia/Dubai (GST)' },
  { value: 'Asia/Kolkata', label: 'Asia/Kolkata (IST)' },
  { value: 'Asia/Singapore', label: 'Asia/Singapore (SGT)' },
];

function formatDateForInput(date?: Date | string): string {
  if (!date) {
    const d = new Date();
    d.setDate(d.getDate() + 3);
    return d.toISOString().slice(0, 10);
  }
  const d = new Date(date);
  return d.toISOString().slice(0, 10);
}

export function ConsultationForm({
  initialData,
  defaultType,
  parentOffering,
  onSubmit,
  onCancel,
  isLoading = false,
}: ConsultationFormProps) {
  const isEditing = Boolean(initialData?.id);
  const isChildSubmission = Boolean(initialData?.parentId || parentOffering?.id);
  const { options, message } = useServiceOptions({ disableFallback: true });
  const trainingTopics = options.filter((item) => item.training).map((item) => item.label);

  // Offering Type
  const [type, setType] = useState<ConsultationType>(
    (initialData?.type as ConsultationType) ||
      (parentOffering?.type as ConsultationType) ||
      (defaultType === 'training' ? ConsultationType.TRAINING : ConsultationType.CONSULTATION),
  );

  // Status
  const [status, setStatus] = useState<ConsultationStatus>(
    (initialData?.status as ConsultationStatus) ||
      (isChildSubmission ? ConsultationStatus.PENDING : ConsultationStatus.SCHEDULED),
  );

  // Offering / Program Identity (Parents)
  const [title, setTitle] = useState(
    initialData?.title ||
      (initialData?.type === ConsultationType.TRAINING ? initialData?.trainingTopic || '' : '') ||
      parentOffering?.title ||
      '',
  );
  const [instructor, setInstructor] = useState(initialData?.instructor || '');
  const [durationMinutes, setDurationMinutes] = useState<string>(
    initialData?.durationMinutes
      ? String(initialData.durationMinutes)
      : type === ConsultationType.TRAINING
        ? '180'
        : '45',
  );
  const [maxCapacity, setMaxCapacity] = useState<string>(
    initialData?.maxCapacity
      ? String(initialData.maxCapacity)
      : type === ConsultationType.TRAINING
        ? '25'
        : '',
  );

  // Contact / Organizer Details (Required for child submissions, optional for parent offerings)
  const [name, setName] = useState(initialData?.name || '');
  const [email, setEmail] = useState(initialData?.email || '');
  const [phone, setPhone] = useState(initialData?.phone || '');
  const [company, setCompany] = useState(initialData?.company || '');

  // Offering Specifics
  const [trainingTopic, setTrainingTopic] = useState(
    initialData?.trainingTopic ?? parentOffering?.trainingTopic ?? '',
  );
  const [attendeesCount, setAttendeesCount] = useState<number>(
    initialData?.attendeesCount || (type === ConsultationType.TRAINING ? 12 : 1),
  );
  const [deliveryFormat, setDeliveryFormat] = useState<string>(
    initialData?.deliveryFormat ||
      parentOffering?.deliveryFormat ||
      (type === ConsultationType.TRAINING
        ? DeliveryFormat.VIRTUAL_INTERACTIVE
        : MeetingType.VIDEO),
  );
  const [meetingType, setMeetingType] = useState<MeetingType>(
    initialData?.meetingType || parentOffering?.meetingType || MeetingType.VIDEO,
  );

  // Scope & Budget
  const [projectDescription, setProjectDescription] = useState(
    initialData?.projectDescription || '',
  );
  const [budget, setBudget] = useState<string>(
    initialData?.budget !== undefined ? String(initialData.budget) : '',
  );
  const [serviceInterest, setServiceInterest] = useState<string[]>(
    initialData?.serviceInterest || parentOffering?.serviceInterest || [],
  );

  // Schedule & Logistics
  const [preferredDate, setPreferredDate] = useState<string>(
    formatDateForInput(initialData?.preferredDate || parentOffering?.preferredDate),
  );
  const [preferredTime, setPreferredTime] = useState<string>(
    initialData?.preferredTime || parentOffering?.preferredTime || '14:00',
  );
  const [timezone, setTimezone] = useState<string>(
    initialData?.timezone || parentOffering?.timezone || 'UTC',
  );
  const [meetingLink, setMeetingLink] = useState(
    initialData?.meetingLink || parentOffering?.meetingLink || '',
  );
  const [notes, setNotes] = useState(initialData?.notes || '');

  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleTogglePractice = (id: string) => {
    setServiceInterest((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id],
    );
  };

  const handleTypeChange = (newType: ConsultationType) => {
    setType(newType);
    if (newType === ConsultationType.TRAINING) {
      if (attendeesCount <= 1) setAttendeesCount(12);
      if (!maxCapacity) setMaxCapacity('25');
      if (durationMinutes === '45') setDurationMinutes('180');
      setDeliveryFormat(DeliveryFormat.VIRTUAL_INTERACTIVE);
    } else {
      if (attendeesCount > 5) setAttendeesCount(1);
      if (durationMinutes === '180') setDurationMinutes('45');
      setDeliveryFormat(MeetingType.VIDEO);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    const resolvedTitle = title.trim() || trainingTopic.trim();

    if (!isChildSubmission && !resolvedTitle) {
      newErrors.title = 'Session or program title is required';
    }

    if (isChildSubmission) {
      if (!name.trim()) newErrors.name = 'Attendee name is required';
      if (!email.trim() || !email.includes('@')) newErrors.email = 'Valid email is required';
    } else if (email.trim() && !email.includes('@')) {
      newErrors.email = 'Enter a valid email address';
    }

    if (meetingLink.trim() && (!/^https?:\/\//i.test(meetingLink.trim()) || !URL.canParse(meetingLink))) {
      newErrors.meetingLink = 'Enter a complete http or https meeting URL.';
    }
    if (!projectDescription.trim()) {
      newErrors.projectDescription = 'Overview / objectives description is required';
    }
    if (type === ConsultationType.TRAINING && !trainingTopic.trim() && !resolvedTitle) {
      newErrors.trainingTopic = 'Training topic curriculum track is required';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const effectiveTopic =
      type === ConsultationType.TRAINING
        ? trainingTopic.trim() || resolvedTitle
        : undefined;

    const payload: CreateConsultationDto = {
      parentId: initialData?.parentId || parentOffering?.id || undefined,
      title: resolvedTitle || undefined,
      instructor: instructor.trim() || undefined,
      durationMinutes: durationMinutes ? Number(durationMinutes) : undefined,
      maxCapacity: maxCapacity ? Number(maxCapacity) : undefined,
      name: name.trim() || undefined,
      email: email.trim() || undefined,
      phone: phone.trim() || undefined,
      company: company.trim() || undefined,
      projectDescription: projectDescription.trim(),
      serviceInterest,
      budget: budget ? Number(budget) : undefined,
      preferredDate: preferredDate || undefined,
      preferredTime: preferredTime.trim() || undefined,
      timezone: timezone || 'UTC',
      meetingType,
      meetingLink: meetingLink.trim() || undefined,
      status,
      type,
      attendeesCount: Number(attendeesCount) || 1,
      trainingTopic: effectiveTopic,
      deliveryFormat,
      notes: notes.trim() || undefined,
    };

    onSubmit(payload);
  };

  return (
    <Form onSubmit={handleSubmit} noValidate>
      {/* Parent Context Banner when managing/creating a child registration */}
      {isChildSubmission && (
        <div className="p-3.5 rounded-xl bg-brand-50/70 dark:bg-brand-950/30 border border-brand-200 dark:border-brand-800 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[11px] font-bold uppercase tracking-wider text-brand-700 dark:text-brand-300">
              Attached to Parent Program
            </div>
            <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
              {parentOffering?.displayTitle ||
                initialData?.parent?.title ||
                initialData?.parent?.trainingTopic ||
                initialData?.title ||
                'Admin Session'}
            </div>
          </div>
          <Badge variant="brand" size="sm">
            Child Submission
          </Badge>
        </div>
      )}

      {/* 1. Offering Type Selection (only when creating/editing a top-level offering) */}
      {!isChildSubmission && (
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
            Offering Type *
          </label>
          <FormGrid className="gap-3">
            <button
              type="button"
              onClick={() => handleTypeChange(ConsultationType.TRAINING)}
              className={`flex items-start gap-3 p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                type === ConsultationType.TRAINING
                  ? 'border-brand-500 bg-brand-50/50 dark:bg-brand-950/30 ring-2 ring-brand-500/20'
                  : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 bg-white dark:bg-slate-900'
              }`}
            >
              <div
                className={`p-2 rounded-lg shrink-0 ${
                  type === ConsultationType.TRAINING
                    ? 'bg-brand-500 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                }`}
              >
                <GraduationCap className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-slate-900 dark:text-white flex flex-wrap items-center gap-1.5">
                  <span>Corporate Training</span>
                  <Badge variant="brand" size="sm" className="text-[10px]">
                    Team Cohort
                  </Badge>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Hands-on workshops &amp; masterclasses open for public team registration.
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleTypeChange(ConsultationType.CONSULTATION)}
              className={`flex items-start gap-3 p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                type === ConsultationType.CONSULTATION
                  ? 'border-brand-500 bg-brand-50/60 dark:bg-brand-950/30 ring-2 ring-brand-500/20'
                  : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 bg-white dark:bg-slate-900'
              }`}
            >
              <div
                className={`p-2 rounded-lg shrink-0 ${
                  type === ConsultationType.CONSULTATION
                    ? 'bg-brand-500 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                }`}
              >
                <Video className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-slate-900 dark:text-white flex flex-wrap items-center gap-1.5">
                  <span>1-on-1 Consultation</span>
                  <Badge variant="info" size="sm" className="text-[10px]">
                    Advisory Track
                  </Badge>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Architecture discovery &amp; technical advisory track clients can book into.
                </p>
              </div>
            </button>
          </FormGrid>
        </div>
      )}

      {/* 2. Program Identity, Capacity & Lifecycle Status */}
      <FormSection
        variant="surface"
        title={
          <span className="flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-brand-500" />
            <span>
              {isChildSubmission ? 'Submission Status & Headcount' : 'Program Identity & Capacity'}
            </span>
          </span>
        }
      >
        {!isChildSubmission && (
          <Input
            label={
              type === ConsultationType.TRAINING
                ? 'Training Program Title *'
                : 'Consultation Track Title *'
            }
            placeholder={
              type === ConsultationType.TRAINING
                ? 'e.g. Enterprise Cloud & Kubernetes Engineering Masterclass'
                : 'e.g. Cloud Architecture & Scalability Discovery'
            }
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (type === ConsultationType.TRAINING && !trainingTopic) {
                setTrainingTopic(e.target.value);
              }
              if (errors.title) setErrors((prev) => ({ ...prev, title: '' }));
            }}
            error={errors.title}
          />
        )}

        <FormGrid>
          <Select
            label="Lifecycle Status *"
            value={status}
            onChange={(e) => setStatus(e.target.value as ConsultationStatus)}
            options={[
              {
                value: ConsultationStatus.SCHEDULED,
                label: isChildSubmission
                  ? 'Confirmed & Scheduled'
                  : 'Published & Open for Registration',
              },
              {
                value: ConsultationStatus.PENDING,
                label: isChildSubmission ? 'Pending Review' : 'Draft / Hidden from Public',
              },
              { value: ConsultationStatus.COMPLETED, label: 'Completed' },
              { value: ConsultationStatus.CANCELLED, label: 'Cancelled' },
            ]}
          />

          <Input
            label={
              isChildSubmission
                ? 'Participant / Team Headcount *'
                : type === ConsultationType.TRAINING
                  ? 'Default Cohort Size *'
                  : 'Attendees per Slot *'
            }
            type="number"
            min={1}
            max={200}
            value={attendeesCount}
            onChange={(e) => setAttendeesCount(Math.max(1, parseInt(e.target.value) || 1))}
            placeholder={type === ConsultationType.TRAINING ? '15' : '1'}
            leftIcon={<Users className="w-4 h-4 text-slate-400" />}
          />

          {!isChildSubmission && (
            <>
              <Input
                label="Lead Instructor / Architect"
                placeholder="e.g. Principal Cloud Architect"
                value={instructor}
                onChange={(e) => setInstructor(e.target.value)}
                leftIcon={<UserCheck className="w-4 h-4 text-slate-400" />}
              />

              <Input
                label="Duration (Minutes)"
                type="number"
                min={15}
                max={2400}
                placeholder={type === ConsultationType.TRAINING ? '180' : '45'}
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(e.target.value)}
                leftIcon={<Timer className="w-4 h-4 text-slate-400" />}
              />

              <Input
                label="Max Seat Capacity"
                type="number"
                min={1}
                max={5000}
                placeholder="Optional seat limit (e.g. 25)"
                helperText="Leave empty for unlimited public registrations"
                value={maxCapacity}
                onChange={(e) => setMaxCapacity(e.target.value)}
                leftIcon={<Users className="w-4 h-4 text-slate-400" />}
              />

              <Input
                label="Reference Budget / Fee (USD)"
                type="number"
                min={0}
                step={500}
                placeholder={type === ConsultationType.TRAINING ? '25000' : '5000'}
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                leftIcon={<DollarSign className="w-4 h-4 text-slate-400" />}
              />
            </>
          )}
        </FormGrid>
      </FormSection>

      {/* 3. Offering Specifics (Training Curriculum or Consultation Practice) */}
      <FormSection>
        {!isChildSubmission && type === ConsultationType.TRAINING && (
          <div className="space-y-3">
            <Select
              label="Curriculum Track / Training Topic *"
              value={trainingTopics.includes(trainingTopic) ? trainingTopic : 'custom'}
              onChange={(e) => {
                if (e.target.value !== 'custom') {
                  setTrainingTopic(e.target.value);
                  if (!title.trim()) setTitle(e.target.value);
                } else {
                  setTrainingTopic('');
                }
              }}
              options={[
                ...trainingTopics.map((topic) => ({ value: topic, label: topic })),
                { value: 'custom', label: 'Other / Bespoke Custom Curriculum...' },
              ]}
            />
            {!trainingTopics.includes(trainingTopic) && (
              <Input
                label="Custom Curriculum Title"
                placeholder="Enter custom curriculum or workshop topic name"
                value={trainingTopic}
                onChange={(e) => {
                  setTrainingTopic(e.target.value);
                  if (!title.trim()) setTitle(e.target.value);
                }}
                error={errors.trainingTopic}
              />
            )}
          </div>
        )}

        <FormGrid>
          <Select
            label="Delivery & Meeting Format *"
            value={deliveryFormat}
            onChange={(e) => {
              setDeliveryFormat(e.target.value);
              if (e.target.value === 'on_site_intensive') {
                setMeetingType(MeetingType.IN_PERSON);
              } else if (e.target.value === 'phone') {
                setMeetingType(MeetingType.PHONE);
              } else {
                setMeetingType(MeetingType.VIDEO);
              }
            }}
            options={
              type === ConsultationType.TRAINING
                ? [
                    {
                      value: DeliveryFormat.VIRTUAL_INTERACTIVE,
                      label: 'Virtual Interactive Lab (Zoom / Meet + Web Sandboxes)',
                    },
                    {
                      value: DeliveryFormat.ON_SITE_INTENSIVE,
                      label: 'On-Site Intensive (Instructor Dispatched)',
                    },
                    {
                      value: DeliveryFormat.HYBRID,
                      label: 'Hybrid Cohort (On-Site Kickoff + Virtual Labs)',
                    },
                    {
                      value: 'phone',
                      label: 'Phone / Audio Masterclass',
                    },
                  ]
                : [
                    { value: MeetingType.VIDEO, label: 'Virtual Video Conference' },
                    { value: MeetingType.PHONE, label: 'Direct Phone Call' },
                    { value: MeetingType.IN_PERSON, label: 'In-Person Executive Advisory' },
                  ]
            }
          />

          {isChildSubmission && (
            <Input
              label="Estimated Budget (USD)"
              type="number"
              min={0}
              step={500}
              placeholder="5000"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              leftIcon={<DollarSign className="w-4 h-4 text-slate-400" />}
            />
          )}
        </FormGrid>

        {/* Practice Areas / Service Interest Tags */}
        <div className="space-y-1.5">
          <label className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-slate-400" />
            <span>Associated Practice &amp; Technology Tags</span>
          </label>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {message && <p role="status" className="text-sm text-slate-500">{message}</p>}
            {options.map((p) => {
              const isSelected = serviceInterest.includes(p.id);
              return (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => handleTogglePractice(p.id)}
                  className={`text-xs px-2.5 py-1 rounded-lg border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-900 dark:border-white shadow-xs'
                      : 'bg-white text-slate-600 border-slate-200 dark:bg-slate-900 dark:text-slate-400 dark:border-slate-800 hover:border-slate-300'
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
          </div>
        </div>

        <Textarea
          label={
            isChildSubmission
              ? 'Submitted Goals & Technical Background *'
              : 'Public Program Overview, Syllabus & Objectives *'
          }
          rows={3}
          placeholder={
            isChildSubmission
              ? 'Goals submitted by the participant or team...'
              : type === ConsultationType.TRAINING
                ? 'Describe the workshop syllabus, target skill level, hands-on labs, and key outcomes visitors will see...'
                : 'Describe what this consultation track covers, ideal participants, and expected takeaways...'
          }
          value={projectDescription}
          onChange={(e) => {
            setProjectDescription(e.target.value);
            if (errors.projectDescription) {
              setErrors((prev) => ({ ...prev, projectDescription: '' }));
            }
          }}
          error={errors.projectDescription}
        />
      </FormSection>

      {/* 4. Schedule & Virtual Bridge Logistics */}
      <FormSection
        variant="surface"
        title={
          <span className="flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-brand-500" />
            <span>Schedule &amp; Virtual Bridge Logistics</span>
          </span>
        }
      >
        <FormGrid>
          <Input
            label="Scheduled Date"
            type="date"
            value={preferredDate}
            onChange={(e) => setPreferredDate(e.target.value)}
            leftIcon={<Calendar className="w-4 h-4 text-slate-400" />}
          />

          <Input
            label="Time Slot"
            type="text"
            placeholder="14:00"
            value={preferredTime}
            onChange={(e) => setPreferredTime(e.target.value)}
            leftIcon={<Clock className="w-4 h-4 text-slate-400" />}
          />

          <Select
            label="Operating Timezone"
            wrapperClassName="@md:col-span-2"
            value={timezone}
            onChange={(e) => setTimezone(e.target.value)}
            options={TIMEZONE_OPTIONS}
          />
        </FormGrid>

        <Input
          label="Meeting Link / Sandbox Lab Portal URL"
          placeholder="https://meet.veyroo.tech/session-xyz or lab bridge URL"
          type="url"
          helperText="Shared with confirmed attendees (never exposed publicly before confirmation)."
          error={errors.meetingLink}
          value={meetingLink}
          onChange={(e) => setMeetingLink(e.target.value)}
          leftIcon={<LinkIcon className="w-4 h-4 text-slate-400" />}
        />

        <Textarea
          label="Internal Staff Briefing & Lab Provisioning Notes"
          rows={2}
          placeholder="Provisioning details, dedicated sandbox credentials, or pre-call checklist..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </FormSection>

      {/* 5. Attendee / Organizer Contact Details */}
      <FormSection
        variant="surface"
        title={
          <span className="flex items-center gap-1.5">
            <Building2 className="w-3.5 h-3.5 text-brand-500" />
            <span>
              {isChildSubmission
                ? 'Participant & Organization Details'
                : 'Optional Coordinator / Sponsor Contact'}
            </span>
          </span>
        }
      >
        <FormGrid>
          <Input
            label={isChildSubmission ? 'Attendee / Contact Name *' : 'Coordinator Name (Optional)'}
            placeholder="e.g. Sarah Jenkins"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (errors.name) setErrors((prev) => ({ ...prev, name: '' }));
            }}
            error={errors.name}
          />

          <Input
            label={isChildSubmission ? 'Attendee Email *' : 'Coordinator Email (Optional)'}
            type="email"
            placeholder="e.g. sarah.jenkins@company.com"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
            }}
            error={errors.email}
          />

          <Input
            label="Company / Organization"
            placeholder="e.g. DataMetric Labs"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
          />

          <Input
            label="Direct Phone Number"
            placeholder="e.g. +1 415 555 9321"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </FormGrid>
      </FormSection>

      {/* Form Action Buttons */}
      <FormActions>
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isLoading}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          variant="primary"
          isLoading={isLoading}
        >
          <span>
            {isEditing
              ? 'Save Changes'
              : isChildSubmission
                ? 'Add Registration'
                : type === ConsultationType.TRAINING
                  ? 'Publish Training Program'
                  : 'Publish Consultation Track'}
          </span>
        </Button>
      </FormActions>
    </Form>
  );
}
