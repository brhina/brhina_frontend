import { serviceOptionsFor } from '@/domains/services/domain/service-options';
import { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { useSubmitLead } from '../../application/use-cases/useSubmitLead';
import { useServices } from '@/domains/services/application/use-cases/useServices';
import type { CreateLeadDto } from '../../infrastructure/leads.dto';
import { Button } from '@/shared/ui/button';
import { Form, FormGrid } from '@/shared/ui/form';
import { Input } from '@/shared/ui/input';
import { Textarea } from '@/shared/ui/textarea';
import { PrivacyNotice } from '@/domains/legal/presentation/components/PrivacyNotice';
import { CheckCircle2, Sparkles } from 'lucide-react';

const BUDGET_OPTIONS = [
  { value: undefined, label: 'I’m not sure yet' },
  { value: 5000, label: 'Under $10k' },
  { value: 15000, label: '$10k – $25k' },
  { value: 35000, label: '$25k – $50k' },
  { value: 75000, label: '$50k – $100k' },
  { value: 150000, label: '$100k+' },
];

const TIMELINE_OPTIONS = [
  { value: 'immediately', label: 'Immediately' },
  { value: '1-3months', label: '1 – 3 Months' },
  { value: '3-6months', label: '3 – 6 Months' },
  { value: '6months+', label: '6+ Months' },
];

interface LeadFormProps {
  initialService?: string;
  onSuccess?: () => void;
  className?: string;
}

export function LeadForm({ initialService, onSuccess, className = '' }: LeadFormProps) {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const submitLead = useSubmitLead();
  const { data: servicesData } = useServices();

  const serviceOptions = serviceOptionsFor(servicesData?.services);

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<CreateLeadDto>({
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      company: '',
      website: '',
      message: '',
      serviceInterest: initialService ? [initialService] : [],
      budgetCurrency: 'USD',
      timeline: '1-3months',
      source: 'website',
    },
  });

  const onSubmit = async (data: CreateLeadDto) => {
    try {
      await submitLead.mutateAsync(data);
      setIsSubmitted(true);
      if (onSuccess) onSuccess();
    } catch (err) {
      console.error('Lead submission failed', err);
    }
  };

  if (isSubmitted) {
    return (
      <div className={`p-8 text-center space-y-4 bg-brand-500/10 dark:bg-brand-950/20 border border-brand-500/20 dark:border-brand-800/40 rounded-2xl ${className}`}>
        <div className="w-14 h-14 mx-auto rounded-full bg-brand-500/20 dark:bg-brand-900/60 flex items-center justify-center text-brand-500 dark:text-brand-400">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <h3 className="text-xl font-bold text-slate-900 dark:text-white">
          Inquiry Received Successfully!
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto">
          Thanks for telling us about your project. Our team will review your request and follow up about the next steps.
        </p>
        <div className="pt-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setIsSubmitted(false);
              reset();
            }}
          >
            Submit Another Project Brief
          </Button>
        </div>
      </div>
    );
  }

  return (
    <Form onSubmit={handleSubmit(onSubmit)} className={className}>
      {submitLead.isError && (
        <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-sm text-red-700 dark:text-red-300">
          {submitLead.error?.message || 'Failed to submit inquiry. Please try again.'}
        </div>
      )}

      {/* Service Interests Selector */}
      <div className="space-y-2">
        <label className="text-sm font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-brand-600" />
          What would you like help with?
        </label>
        <Controller
          control={control}
          name="serviceInterest"
          render={({ field }) => (
            <div className="flex flex-wrap gap-2 pt-1">
              {serviceOptions.map((srv) => {
                const isSelected = (field.value || []).includes(srv.id);
                return (
                  <button
                    key={srv.id}
                    aria-pressed={isSelected}
                    type="button"
                    onClick={() => {
                      const next = isSelected
                        ? field.value?.filter((id) => id !== srv.id) || []
                        : [...(field.value || []), srv.id];
                      field.onChange(next);
                    }}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all border cursor-pointer active:scale-95 ${
                      isSelected
                        ? 'bg-brand-500 text-white border-brand-500 shadow-xs'
                        : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-brand-500 dark:hover:border-brand-400'
                    }`}
                  >
                    {srv.label}
                  </button>
                );
              })}
            </div>
          )}
        />
      </div>

      {/* Contact Details Grid */}
      <FormGrid>
        <Input
          label="Full Name"
          required
          placeholder="e.g. Jane Doe"
          {...register('name', { required: 'Please enter your name' })}
          error={errors.name?.message}
        />
        <Input
          label="Work Email"
          type="email"
          required
          placeholder="e.g. jane@company.com"
          {...register('email', {
            required: 'Please enter your work email',
            pattern: {
              value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
              message: 'Invalid email address',
            },
          })}
          error={errors.email?.message}
        />
        <Input
          label="Company / Organization"
          placeholder="e.g. Acme Global Inc."
          {...register('company')}
        />
        <Input
          label="Phone Number"
          type="tel"
          placeholder="e.g. +1 (555) 019-2831"
          helperText="Optional, if you prefer a call"
          {...register('phone')}
        />
      </FormGrid>

      {/* Budget & Timeline Selectors */}
      <div className="grid grid-cols-1 @lg:grid-cols-2 gap-6 pt-1">
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
            Estimated budget in US dollars
          </label>
          <Controller
            control={control}
            name="budget"
            render={({ field }) => (
              <div className="grid grid-cols-1 min-[380px]:grid-cols-2 gap-2">
                {BUDGET_OPTIONS.map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => field.onChange(opt.value)}
                    className={`py-2 px-3 text-xs font-semibold rounded-xl border text-center transition-all cursor-pointer active:scale-95 ${
                      field.value === opt.value
                        ? 'bg-brand-500 text-white border-brand-500 shadow-xs ring-2 ring-brand-500/20'
                        : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-brand-500/50'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          />
        </div>

        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
            When would you like to start?
          </label>
          <Controller
            control={control}
            name="timeline"
            render={({ field }) => (
              <div className="grid grid-cols-1 min-[380px]:grid-cols-2 gap-2">
                {TIMELINE_OPTIONS.map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => field.onChange(opt.value)}
                    className={`py-2 px-3 text-xs font-semibold rounded-xl border text-center transition-all cursor-pointer active:scale-95 ${
                      field.value === opt.value
                        ? 'bg-brand-500 text-white border-brand-500 shadow-xs ring-2 ring-brand-500/20'
                        : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-brand-500/50'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          />
        </div>
      </div>

      {/* Project Description */}
      <div>
        <Textarea
          label="What do you want to change?"
          rows={4}
          placeholder="For example, we track stock in three spreadsheets and want one place to see what’s available."
          {...register('message')}
        />
      </div>

      <PrivacyNotice purpose="evaluating your project brief and preparing a proposal" />

      {/* Submit Button */}
      <div className="pt-2">
        <Button
          type="submit"
          variant="primary"
          size="lg"
          isLoading={submitLead.isPending}
          className="w-full @sm:w-auto"
        >
          Request a quote
        </Button>
      </div>
    </Form>
  );
}
