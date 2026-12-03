import { useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { Calendar, CheckCircle2, ArrowRight, Sparkles } from 'lucide-react';
import type { AssistantActionCard as ActionCardData } from '../../domain/entities/assistant.entities';
import { useAssistantAction } from '../../application/use-cases/useAssistantAction';
import { Button } from '@/shared/ui/button';
import { Input } from '@/shared/ui/input';

export interface AssistantActionCardProps {
  actionCard: ActionCardData;
  onNavigate?: () => void;
}

export function AssistantActionCard({
  actionCard,
  onNavigate,
}: AssistantActionCardProps) {
  const { submitLead, bookConsultation } = useAssistantAction();
  const [showInlineForm, setShowInlineForm] = useState(false);
  const [completedMessage, setCompletedMessage] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [details, setDetails] = useState(
    String(actionCard.payload?.message ?? ''),
  );

  const isBooking = actionCard.type === 'book_consultation';
  const isLead = actionCard.type === 'submit_lead';

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;

    if (isLead) {
      const res = await submitLead.mutateAsync({
        name: name.trim(),
        email: email.trim(),
        company: company.trim() || undefined,
        message: details.trim() || actionCard.description,
      });
      setCompletedMessage(res.message);
      setShowInlineForm(false);
    } else if (isBooking) {
      const consultationType =
        actionCard.payload?.type === 'training' ? 'training' : 'consultation';
      const res = await bookConsultation.mutateAsync({
        name: name.trim(),
        email: email.trim(),
        company: company.trim() || undefined,
        type: consultationType,
        projectDescription:
          details.trim() ||
          'Discovery consultation initiated via Veyroo AI Assistant.',
      });
      setCompletedMessage(res.message);
      setShowInlineForm(false);
    }
  };

  if (completedMessage) {
    return (
      <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50/80 p-3 text-xs text-emerald-800 dark:border-emerald-800/70 dark:bg-emerald-950/40 dark:text-emerald-200 flex items-start gap-2">
        <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
        <span>{completedMessage}</span>
      </div>
    );
  }

  return (
    <div className="mt-3 rounded-xl border border-brand-200/80 bg-brand-50/60 p-3 dark:border-brand-800/60 dark:bg-brand-950/30 space-y-2.5">
      <div className="flex items-start justify-between gap-2">
        <div className="space-y-0.5 min-w-0">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
            {isBooking ? (
              <Calendar className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400 shrink-0" />
            ) : (
              <Sparkles className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400 shrink-0" />
            )}
            <span className="truncate">{actionCard.title}</span>
          </div>
          <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
            {actionCard.description}
          </p>
        </div>
      </div>

      {!showInlineForm ? (
        <div className="flex flex-wrap items-center gap-2">
          {(isLead || isBooking) && (
            <Button
              type="button"
              variant="primary"
              size="xs"
              onClick={() => setShowInlineForm(true)}
            >
              <span>{isBooking ? 'Quick Book Here' : 'Quick Submit Here'}</span>
            </Button>
          )}

          {actionCard.routePath && (
            <Link
              to={actionCard.routePath}
              onClick={onNavigate}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-brand-500 hover:text-brand-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:text-brand-400 transition-colors"
            >
              <span>{actionCard.ctaLabel}</span>
              <ArrowRight className="h-3 w-3" />
            </Link>
          )}
        </div>
      ) : (
        <form onSubmit={(e) => void handleSubmit(e)} className="@container space-y-2 pt-1">
          <div className="grid grid-cols-1 @sm:grid-cols-2 gap-2">
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name *"
              required
              className="h-8 text-xs"
            />
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Work email *"
              required
              className="h-8 text-xs"
            />
          </div>
          <Input
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="Company (optional)"
            className="h-8 text-xs"
          />
          <Input
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="Project goals or preferred topic"
            className="h-8 text-xs"
          />
          <div className="flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={() => setShowInlineForm(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="xs"
              isLoading={submitLead.isPending || bookConsultation.isPending}
            >
              Confirm &amp; Send
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
