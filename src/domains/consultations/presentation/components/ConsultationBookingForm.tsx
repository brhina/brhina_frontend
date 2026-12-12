import { useServices } from '@/domains/services/application/use-cases/useServices';
import { additionalTrainingOptions, serviceOptionsFor } from '@/domains/services/domain/service-options';
import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router';
import { useForm, Controller, useWatch } from 'react-hook-form';
import { useBookConsultation } from '../../application/use-cases/useBookConsultation';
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
import {
  CheckCircle2,
  Building2,
  Users,
  GraduationCap,
  Sparkles,
  Laptop,
  UserRound,
} from 'lucide-react';

export interface ConsultationBookingFormProps {
  initialType?: 'consultation' | 'training';
  initialTopic?: string;
  initialService?: string;
  onSuccess?: () => void;
  className?: string;
}

function getDefaultPreferredDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 2);
  return d.toISOString().slice(0, 10);
}

const SECTION_LABEL_CLASS = 'text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider';

export function ConsultationBookingForm({
  initialType,
  initialTopic,
  initialService,
  onSuccess,
  className = '',
}: ConsultationBookingFormProps) {
  const [searchParams] = useSearchParams();
  const queryType = searchParams.get('type') as 'consultation' | 'training' | null;
  const queryTopic = searchParams.get('topic') || undefined;
  const queryService = searchParams.get('service') || undefined;

  const defaultType = initialType || queryType || ConsultationType.CONSULTATION;
  const defaultService = initialService || queryService;
  const { data: catalog } = useServices({ enabled: defaultType === ConsultationType.TRAINING });
  const trainingTracks = [
    ...serviceOptionsFor(catalog?.services).filter((option) => option.training),
    ...additionalTrainingOptions,
  ];
  const linkedTopic = trainingTracks.find((track) => track.id === defaultService)?.label;
  const defaultTopic = defaultType === ConsultationType.TRAINING
    ? linkedTopic || initialTopic || queryTopic || ''
    : '';

  const [isBooked, setIsBooked] = useState<boolean>(false);
  const bookConsultation = useBookConsultation();

  const {
    register,
    handleSubmit,
    control,
    setValue,
    reset,
    formState: { errors },
  } = useForm<CreateConsultationDto>({
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      company: '',
      type: defaultType,
      attendeesCount: defaultType === ConsultationType.TRAINING ? 10 : 1,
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
  const selectedAttendees = formValues.attendeesCount;
  const selectedTopic = formValues.trainingTopic;
  const selectedService = formValues.serviceInterest?.[0];
  const selectedDeliveryFormat = formValues.deliveryFormat;

  useEffect(() => {
    if (defaultTopic && selectedService === defaultService && defaultTopic !== selectedTopic) {
      setValue('trainingTopic', defaultTopic);
    }
  }, [defaultService, defaultTopic, selectedService, selectedTopic, setValue]);

  const onSubmit = async (data: CreateConsultationDto) => {
    try {
      await bookConsultation.mutateAsync(data);
      setIsBooked(true);
      if (onSuccess) onSuccess();
    } catch (err) {
      console.error('Failed to book consultation or training', err);
    }
  };

  const isTraining = defaultType === ConsultationType.TRAINING;

  if (isBooked) {
    return (
      <div className={`p-8 sm:p-12 text-center space-y-5 bg-brand-500/10 dark:bg-brand-950/20 border border-brand-500/20 dark:border-brand-800 rounded-3xl ${className}`}>
        <div className="w-16 h-16 mx-auto rounded-full bg-brand-500/20 dark:bg-brand-900/60 flex items-center justify-center text-brand-500 dark:text-brand-400">
          <CheckCircle2 className="w-10 h-10" />
        </div>
        <div className="space-y-2">
          <Badge variant="brand" size="md">
            Pending review
          </Badge>
          <h3 className="text-2xl font-bold text-slate-900 dark:text-white">
            {isTraining ? 'Training request received' : 'Consultation request received'}
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-lg mx-auto leading-relaxed">
            You requested {isTraining ? 'training' : 'a consultation'} for{' '}
            <strong className="text-slate-900 dark:text-white">
              {formValues.preferredDate} at {formValues.preferredTime} ({formValues.timezone})
            </strong>
            . Our team will review availability and follow up at {formValues.email}.
          </p>
        </div>

        <div className="pt-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setIsBooked(false);
              reset();
            }}
          >
            {isTraining ? 'Book Another Session' : 'Book Another Consultation'}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className={className}>
      <Form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        {bookConsultation.isError && (
          <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-sm text-red-700 dark:text-red-300">
            {bookConsultation.error?.message || 'Failed to complete booking. Please verify required fields.'}
          </div>
        )}

        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-xl bg-brand-600 text-white shrink-0">
              {isTraining ? (
                <GraduationCap className="w-5 h-5" />
              ) : (
                <UserRound className="w-5 h-5" />
              )}
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                {isTraining
                  ? 'Plan training for your team'
                  : 'Tell us about your project'}
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                {isTraining
                  ? 'Choose a topic and tell us what your team wants to learn.'
                  : 'Use this 45-minute call to discuss your goals and ask questions.'}
              </p>
            </div>
          </div>
          <Badge variant="brand" size="sm" className="shrink-0">
            {isTraining ? 'Team Training' : '1-on-1 Advisory'}
          </Badge>
        </div>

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

        {/* Contact Details */}
        <div className="space-y-4">
          <h4 className={SECTION_LABEL_CLASS}>Contact Details</h4>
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

        {/* What you need or Training topic */}
        <div className="space-y-4">
          <div>
            <h4 className={SECTION_LABEL_CLASS}>
              {isTraining ? 'Training topic' : 'What you need'}
            </h4>
            <p className="text-xs text-slate-500 mt-1">
              {isTraining
                ? 'Pick a workshop or suggest a topic of your own.'
                : 'Choose a service if you know which one fits. Otherwise, tell us what you need help with.'}
            </p>
          </div>

          {isTraining ? (
            <>
              <div className="space-y-2.5">
                {trainingTracks.map((track) => {
                  const isSelected = selectedTopic === track.label;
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

              <Textarea
                label="What should your team learn?"
                required
                rows={4}
                placeholder="For example, our team wants to learn how to get our store back online after a failed update."
                {...register('projectDescription', {
                  required: 'Please describe what your team wants to learn.',
                })}
                error={errors.projectDescription?.message}
              />
            </>
          ) : (
            <>
              <Controller
                control={control}
                name="serviceInterest"
                render={({ field }) => (
                  <ServiceInterestSelect
                    value={field.value || []}
                    onChange={field.onChange}
                  />
                )}
              />

              <Textarea
                label="What would you like to change?"
                required
                rows={4}
                placeholder="For example, customers call us to book visits. We’d like them to see open times and book online."
                {...register('projectDescription', {
                  required: 'Project description is required',
                })}
                error={errors.projectDescription?.message}
              />
            </>
          )}
        </div>

        {/* Schedule & Format */}
        <div className="space-y-4">
          <div>
            <h4 className={SECTION_LABEL_CLASS}>
              {isTraining ? 'Delivery Format & Schedule' : 'Session Time & Format'}
            </h4>
            <p className="text-xs text-slate-500 mt-1">
              {isTraining
                ? 'Choose when and how you would like to meet.'
                : 'Choose a time for a 45-minute conversation.'}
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
            {isTraining ? 'Request team training' : 'Request a consultation'}
          </Button>
        </div>
      </Form>
    </div>
  );
}
