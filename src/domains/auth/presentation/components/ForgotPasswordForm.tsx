import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Mail, CheckCircle2 } from 'lucide-react';
import { useForgotPassword } from '../../application/use-cases/useForgotPassword';
import { Input } from '@/shared/ui/input';
import { Button } from '@/shared/ui/button';

const forgotPasswordSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Email address is required')
    .email('Please enter a valid email address'),
});

export type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;

export interface ForgotPasswordFormProps {
  onBackToLogin: () => void;
  className?: string;
}

export function ForgotPasswordForm({
  onBackToLogin,
  className = '',
}: ForgotPasswordFormProps) {
  const { mutate: forgotPassword, isPending, isSuccess, variables, error, reset } = useForgotPassword();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  const onSubmit = (data: ForgotPasswordFormData) => {
    forgotPassword(data.email);
  };

  if (isSuccess) {
    return (
      <div className={`space-y-6 text-center ${className}`}>
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-500/10 text-brand-500 dark:bg-brand-950/60 dark:text-brand-400">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <div className="space-y-2">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            Check your inbox
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            If an account matching <strong className="text-slate-900 dark:text-white">{variables}</strong> is active,
            look for a password reset link. It expires in one hour. Check your spam folder too.
          </p>
        </div>
        <Button type="button" variant="ghost" onClick={() => reset()}>
          Try another email
        </Button>
        <Button
          type="button"
          variant="outline"
          size="md"
          onClick={onBackToLogin}
          className="w-full justify-center"
        >
          <span>Return to Sign In</span>
        </Button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className={`space-y-5 ${className}`}
      noValidate
      aria-label="Forgot password request form"
    >
      <div className="space-y-1">
        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
          Enter your account email to request a password reset link.
        </p>
      </div>

      <Input
        id="forgot-email"
        label="Work Email"
        required
        type="email"
        placeholder="engineer@veyroo.tech"
        autoComplete="email"
        disabled={isPending}
        error={errors.email?.message}
        {...register('email')}
        leftIcon={<Mail className="h-4 w-4 text-slate-400" />}
      />

      {error && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error.message}</p>}
      <div className="space-y-3 pt-1">
        <Button
          type="submit"
          variant="primary"
          size="lg"
          isLoading={isPending}
          className="w-full justify-center"
        >
          <span>Send Recovery Instructions</span>
        </Button>

        <button
          type="button"
          onClick={onBackToLogin}
          className="flex w-full items-center justify-center text-xs font-semibold text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white py-1 transition-colors focus:outline-none"
        >
          <span>Back to Sign In</span>
        </button>
      </div>
    </form>
  );
}

export default ForgotPasswordForm;
