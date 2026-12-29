import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router';
import { useLead } from '../../application/use-cases/useLead';
import { useUpdateLead } from '../../application/use-cases/useUpdateLead';
import { useQualifyLead } from '../../application/use-cases/useQualifyLead';
import { useConvertLead } from '../../application/use-cases/useConvertLead';
import { useDeleteLead } from '../../application/use-cases/useDeleteLead';
import { LeadStatus } from '../../domain/enums/lead-status.enum';
import { LeadStatusBadge } from '../components/LeadStatusBadge';
import { LeadQualificationScore } from '../components/LeadQualificationScore';
import { Button } from '@/shared/ui/button';
import { Badge } from '@/shared/ui/badge';
import { Textarea } from '@/shared/ui/textarea';
import { sanitizeHref } from '@/shared/utils/url';
import {
  Building2,
  Mail,
  Phone,
  ExternalLink,
  DollarSign,
  Clock,
  Calendar,
  Sliders,
  Trash2,
  Sparkles,
} from 'lucide-react';

export function LeadDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data: lead, isLoading, isError } = useLead(id);
  const updateLead = useUpdateLead();
  const qualifyLead = useQualifyLead();
  const convertLead = useConvertLead();
  const deleteLead = useDeleteLead();

  const [prevLeadId, setPrevLeadId] = useState<string | undefined>(lead?.id);
  const [notes, setNotes] = useState(lead?.notes || '');
  const [qualifyScore, setQualifyScore] = useState(lead?.qualificationScore || 50);

  if (lead && lead.id !== prevLeadId) {
    setPrevLeadId(lead.id);
    setNotes(lead.notes || '');
    setQualifyScore(lead.qualificationScore || 50);
  }

  if (isLoading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 text-center text-slate-500">
        Loading lead dossier...
      </div>
    );
  }

  if (isError || !lead) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 text-center space-y-4">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Lead Not Found</h2>
        <p className="text-sm text-slate-500">The requested lead record could not be located or has been archived.</p>
        <Link to="/leads">
          <Button variant="outline" size="sm">
            Return to Pipeline
          </Button>
        </Link>
      </div>
    );
  }

  const handleStatusChange = async (newStatus: LeadStatus) => {
    if (!id) return;
    await updateLead.mutateAsync({
      id,
      data: { status: newStatus },
    });
  };

  const handleScoreUpdate = async () => {
    if (!id) return;
    await qualifyLead.mutateAsync({
      id,
      data: { score: Number(qualifyScore) },
    });
  };

  const handleSaveNotes = async () => {
    if (!id) return;
    await updateLead.mutateAsync({
      id,
      data: { notes },
    });
  };

  const handleConvert = async () => {
    if (!id) return;
    await convertLead.mutateAsync(id);
  };

  const handleDelete = async () => {
    if (!id) return;
    if (window.confirm('Are you sure you want to delete this lead record permanently?')) {
      await deleteLead.mutateAsync(id);
      navigate('/leads');
    }
  };

  return (
    <div className="max-w-7xl mx-auto w-full px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Top Action Header */}
      <div className="flex items-center justify-end pb-4 border-b border-concrete-200 dark:border-carbon-800">
        <div className="flex items-center gap-2">
          {lead.status !== LeadStatus.CONVERTED && (
            <Button
              size="sm"
              variant="success"
              onClick={handleConvert}
              isLoading={convertLead.isPending}
            >
              Convert to Customer
            </Button>
          )}
          <Button
            size="sm"
            variant="ghost"
            onClick={handleDelete}
            className="text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/40"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Hero Overview */}
      <div className="bg-white dark:bg-carbon-900 rounded-2xl p-6 sm:p-8 border border-concrete-200 dark:border-carbon-800 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-[-0.025em] text-carbon-950 dark:text-white">
              {lead.name}
            </h1>
            <LeadStatusBadge status={lead.status} size="md" />
          </div>
          {lead.company && (
            <p className="text-base font-medium text-graphite-600 dark:text-zinc-300 flex items-center gap-1.5">
              <Building2 className="w-4 h-4 text-graphite-500" />
              {lead.company}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-4 font-mono text-[11px] text-graphite-500 dark:text-zinc-400 pt-1">
            <span className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              Inquiry created {lead.createdAt ? new Date(lead.createdAt).toLocaleDateString() : 'N/A'}
            </span>
            <span>Source: {lead.source || 'Website'}</span>
          </div>
        </div>

        <div className="flex flex-col items-start md:items-end gap-2 shrink-0">
          <span className="font-mono text-[10px] font-bold text-graphite-500 dark:text-zinc-400 uppercase tracking-[0.06em]">
            Lead Qualification
          </span>
          <LeadQualificationScore score={lead.qualificationScore} showDetails />
        </div>
      </div>

      {/* Main Grid: Details & Management */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Technical Scope & Discussion Notes */}
        <div className="lg:col-span-2 space-y-6">
          {/* Brief Card */}
          <div className="bg-white dark:bg-carbon-900 rounded-2xl p-6 border border-concrete-200 dark:border-carbon-800 space-y-4">
            <h3 className="font-display text-base font-bold text-carbon-950 dark:text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-brand-600" />
              Project Brief &amp; Requirements
            </h3>
            <div className="p-4 rounded-xl bg-concrete-100/70 dark:bg-carbon-950/60 border border-concrete-200 dark:border-carbon-800 text-sm text-carbon-950 dark:text-zinc-200 leading-relaxed whitespace-pre-wrap">
              {lead.message || 'No project description provided with this inquiry.'}
            </div>

            {/* Service Focus */}
            <div className="space-y-1.5 pt-2">
              <span className="font-mono text-[10px] font-bold text-graphite-500 dark:text-zinc-400 uppercase tracking-[0.06em]">
                Requested Capabilities
              </span>
              <div className="flex flex-wrap gap-2 pt-1">
                {lead.serviceInterest.map((srv) => (
                  <Badge key={srv} variant="brand" size="md">
                    {srv}
                  </Badge>
                ))}
              </div>
            </div>
          </div>

          {/* Internal Notes Editor */}
          <div className="bg-white dark:bg-carbon-900 rounded-2xl p-6 border border-concrete-200 dark:border-carbon-800 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-carbon-950 dark:text-white">
                Sales Engineer Notes &amp; Next Actions
              </h3>
              <Button
                size="sm"
                variant="outline"
                onClick={handleSaveNotes}
                isLoading={updateLead.isPending}
              >
                Save Notes
              </Button>
            </div>
            <Textarea
              rows={5}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Record call discussion notes, stakeholder decision makers, architectural requirements..."
            />
          </div>
        </div>

        {/* Right 1 Col: Contact Info & Pipeline Controls */}
        <div className="space-y-6">
          {/* Contact Card */}
          <div className="bg-white dark:bg-carbon-900 rounded-2xl p-6 border border-concrete-200 dark:border-carbon-800 space-y-4">
            <h3 className="font-display text-base font-bold text-carbon-950 dark:text-white">
              Contact Dossier
            </h3>

            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-brand-600 shrink-0" />
                <a href={`mailto:${lead.email}`} className="text-brand-700 dark:text-brand-400 hover:underline truncate">
                  {lead.email}
                </a>
              </div>

              {lead.phone && (
                <div className="flex items-center gap-3">
                  <Phone className="w-4 h-4 text-brand-600 shrink-0" />
                  <a href={`tel:${lead.phone}`} className="text-carbon-950 dark:text-zinc-200 hover:underline">
                    {lead.phone}
                  </a>
                </div>
              )}

              {lead.website && (
                <div className="flex items-center gap-3">
                  <ExternalLink className="w-4 h-4 text-brand-600 shrink-0" />
                  <a
                    href={sanitizeHref(
                      /^https?:\/\//i.test(lead.website)
                        ? lead.website
                        : `https://${lead.website}`,
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-brand-700 dark:text-brand-400 hover:underline truncate"
                  >
                    {lead.website}
                  </a>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-concrete-200 dark:border-carbon-800 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-graphite-500 dark:text-zinc-400 flex items-center gap-1">
                  <DollarSign className="w-3.5 h-3.5 text-graphite-500" /> Budget:
                </span>
                <span className="font-mono font-semibold text-carbon-950 dark:text-white">
                  {lead.budget ? `$${lead.budget.toLocaleString()} ${lead.budgetCurrency}` : 'Undisclosed'}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-graphite-500 dark:text-zinc-400 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-graphite-500" /> Timeline:
                </span>
                <span className="font-semibold text-carbon-950 dark:text-white">
                  {lead.timeline || 'Flexible'}
                </span>
              </div>
            </div>
          </div>

          {/* Pipeline Stage Buttons */}
          <div className="bg-white dark:bg-carbon-900 rounded-2xl p-6 border border-concrete-200 dark:border-carbon-800 space-y-3">
            <h3 className="font-mono text-[10px] font-bold text-graphite-500 dark:text-zinc-400 uppercase tracking-[0.06em]">
              Change Pipeline Stage
            </h3>
            <div className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-2">
              {[LeadStatus.NEW, LeadStatus.CONTACTED, LeadStatus.QUALIFIED, LeadStatus.DISQUALIFIED].map((st) => (
                <Button
                  key={st}
                  size="sm"
                  variant={lead.status === st ? 'primary' : 'outline'}
                  onClick={() => handleStatusChange(st)}
                  isLoading={updateLead.isPending}
                  className="capitalize"
                >
                  {st}
                </Button>
              ))}
            </div>
          </div>

          {/* Score Slider */}
          <div className="bg-white dark:bg-carbon-900 rounded-2xl p-6 border border-concrete-200 dark:border-carbon-800 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-mono text-[10px] font-bold text-graphite-500 dark:text-zinc-400 uppercase tracking-[0.06em] flex items-center gap-1">
                <Sliders className="w-3.5 h-3.5 text-brand-600" /> Score ({qualifyScore}/100)
              </h3>
              <Button
                size="sm"
                variant="outline"
                onClick={handleScoreUpdate}
                isLoading={qualifyLead.isPending}
              >
                Save
              </Button>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={qualifyScore}
              onChange={(e) => setQualifyScore(Number(e.target.value))}
              className="w-full accent-brand-600"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default LeadDetailPage;
export { LeadDetailPage as Component };
