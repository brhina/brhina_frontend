import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useSubscribeNewsletter } from '../../application/use-cases/useSubscribeNewsletter';
import { NewsletterSubscriberStatus } from '../../domain/enums/newsletter-status.enum';
import { useBlogCategories } from '@/domains/blog/application/use-cases/useBlogCategories';
import type { SubscribeNewsletterDto } from '../../infrastructure/newsletter.dto';
import { Button } from '@/shared/ui/button';
import { Form, FormGrid } from '@/shared/ui/form';
import { Input } from '@/shared/ui/input';
import { PrivacyNotice } from '@/domains/legal/presentation/components/PrivacyNotice';
import { CheckCircle2, Sparkles } from 'lucide-react';

interface NewsletterSignupFormProps {
  source?: string;
  compact?: boolean;
  onSuccess?: () => void;
  className?: string;
}

export function NewsletterSignupForm({
  source = 'newsletter_page',
  compact = false,
  onSuccess,
  className = '',
}: NewsletterSignupFormProps) {
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const subscribe = useSubscribeNewsletter();
  const { data: blogCategories } = useBlogCategories();

  const availableTags =
    blogCategories?.map((c) => ({ id: c.slug || c.id, label: c.name })) ?? [];

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SubscribeNewsletterDto>({
    defaultValues: {
      email: '',
      firstName: '',
      source,
    },
  });

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  };

  const onSubmit = (data: SubscribeNewsletterDto) => {
    subscribe.mutate(
      { ...data, email: data.email.trim(), source, tags: selectedTags },
      { onSuccess: () => onSuccess?.() },
    );
  };

  if (subscribe.isSuccess) {
    const isAlreadyActive =
      subscribe.data?.subscriber?.status === NewsletterSubscriberStatus.ACTIVE;

    return (
      <div className="p-6 text-center space-y-3 bg-brand-500/10 dark:bg-brand-950/20 border border-brand-500/20 dark:border-brand-800/40 rounded-2xl">
        <div className="w-12 h-12 mx-auto rounded-full bg-brand-500/20 dark:bg-brand-900/60 flex items-center justify-center text-brand-500 dark:text-brand-400">
          <CheckCircle2 className="w-6 h-6" />
        </div>
        <h4 className="text-base font-bold text-slate-900 dark:text-white">
          {isAlreadyActive ? 'Already Subscribed' : 'Check Your Inbox!'}
        </h4>
        <p className="text-xs text-slate-600 dark:text-slate-300 max-w-sm mx-auto">
          {subscribe.data?.message ||
            'Look for a confirmation link in your inbox or spam folder.'}
        </p>
        {!isAlreadyActive && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => subscribe.variables && onSubmit(subscribe.variables)}
          >
            Resend confirmation
          </Button>
        )}
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            subscribe.reset();
            reset();
            setSelectedTags([]);
          }}
        >
          Subscribe Another Email
        </Button>
      </div>
    );
  }

  if (compact) {
    return (
      <Form onSubmit={handleSubmit(onSubmit)} className={`space-y-3 ${className}`}>
        {subscribe.isError && (
          <div className="text-xs text-red-600 dark:text-red-400">
            {subscribe.error?.message || 'Subscription failed. Please retry.'}
          </div>
        )}
        <div className="flex flex-col @sm:flex-row items-stretch @sm:items-start gap-2">
          <Input
            aria-label="Email address"
            autoComplete="email"
            placeholder="you@example.com"
            type="email"
            {...register('email', { required: 'Email is required' })}
            error={errors.email?.message}
            wrapperClassName="flex-1"
            className="dark:bg-slate-800/80 dark:border-slate-700"
          />
          <Button
            type="submit"
            variant="primary"
            isLoading={subscribe.isPending}
            className="min-h-[42px] shrink-0 bg-brand-700 hover:bg-brand-800 dark:bg-brand-700 dark:hover:bg-brand-800"
          >
            Subscribe
          </Button>
        </div>
        <PrivacyNotice purpose="sending a confirmation link and the newsletter you sign up for" />
      </Form>
    );
  }

  return (
    <Form onSubmit={handleSubmit(onSubmit)} className={`space-y-5 ${className}`}>
      {subscribe.isError && (
        <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-xs text-red-700 dark:text-red-300">
          {subscribe.error?.message || 'Subscription failed. Please verify email and try again.'}
        </div>
      )}

      <FormGrid>
        <Input
          label="First name"
          autoComplete="given-name"
          placeholder="e.g. David"
          helperText="Optional"
          {...register('firstName')}
        />
        <Input
          label="Email address"
          autoComplete="email"
          type="email"
          required
          placeholder="you@example.com"
          {...register('email', { required: 'Please enter your email address' })}
          error={errors.email?.message}
        />
      </FormGrid>

      {availableTags.length > 0 && (
        <fieldset className="space-y-1.5">
          <legend className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-brand-500" />
            Topics you’re interested in (optional)
          </legend>
          <div className="flex flex-wrap gap-2 pt-1">
            {availableTags.map((t) => {
              const isSelected = selectedTags.includes(t.id);
              return (
                <button
                  key={t.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => toggleTag(t.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all border cursor-pointer active:scale-95 ${
                    isSelected
                      ? 'bg-brand-700 text-white border-brand-700 shadow-xs'
                      : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-brand-500 dark:hover:border-brand-400'
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
        </fieldset>
      )}

      <PrivacyNotice purpose="sending a confirmation link and the newsletter you sign up for" />

      <div className="pt-1">
        <Button
          type="submit"
          variant="primary"
          size="lg"
          isLoading={subscribe.isPending}
          className="w-full bg-brand-700 hover:bg-brand-800 @sm:w-auto dark:bg-brand-700 dark:hover:bg-brand-800"
        >
          Subscribe to the newsletter
        </Button>
      </div>
    </Form>
  );
}
