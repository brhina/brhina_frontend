import { Link } from 'react-router';
import {
  Calendar,
  Clock,
  Users,
  Laptop,
  ShieldCheck,
  Timer,
  UserCheck,
  Inbox,
} from 'lucide-react';
import { isFallbackId } from '@/core/cache/fallback.utils';
import type { ConsultationEntity } from '../../domain/entities/consultation.entity';
import { ConsultationType } from '../../domain/enums/consultation-type.enum';
import { DeliveryFormat } from '../../domain/enums/delivery-format.enum';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import { formatDate } from '@/shared/utils/format';

export interface ConsultationCardProps {
  consultation: ConsultationEntity;
  onSelect?: (consultation: ConsultationEntity) => void;
  isAdmin?: boolean;
}

export function ConsultationCard({
  consultation,
  onSelect,
  isAdmin = false,
}: ConsultationCardProps) {
  const isTraining = consultation.type === ConsultationType.TRAINING;

  const formatLabel = (format?: string) => {
    switch (format) {
      case DeliveryFormat.ON_SITE_INTENSIVE:
        return 'At your workplace';
      case DeliveryFormat.HYBRID:
        return 'Online & self-paced';
      default:
        return 'Online workshop';
    }
  };

  const title =
    consultation.title?.trim() ||
    (isTraining
      ? consultation.trainingTopic || consultation.projectDescription
      : consultation.projectDescription);

  const dateFormatted = consultation.preferredDate
    ? formatDate(consultation.preferredDate, 'MMM d, yyyy')
    : null;

  const isFallback = isFallbackId(consultation.id);
  const submissionsCount = consultation.submissionsCount ?? 0;
  const detailHref = consultation.id ? `/consultations/${consultation.id}` : '/consultations';

  return (
    <div className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 transition-all duration-200 hover:border-slate-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/90 dark:hover:border-slate-700">
      <div className="space-y-4">
        {/* Top Row: Badges & Submissions Count (Admin) */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {isTraining ? (
              <Badge variant="brand" size="sm">
                Corporate Workshop
              </Badge>
            ) : (
              <Badge variant="info" size="sm">
                1-on-1 Advisory
              </Badge>
            )}

            {isTraining && consultation.deliveryFormat && (
              <Badge variant="neutral" size="sm" className="text-[11px]">
                {formatLabel(consultation.deliveryFormat)}
              </Badge>
            )}

            {isAdmin && (
              <Badge
                variant={consultation.status === 'scheduled' ? 'success' : 'warning'}
                size="sm"
                className="text-[11px]"
              >
                {consultation.status === 'scheduled' ? 'Published' : consultation.status}
              </Badge>
            )}
          </div>

          {isAdmin && (
            <Link
              to={detailHref}
              className="inline-flex items-center gap-1 rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            >
              <Inbox className="h-3 w-3 text-brand-500" />
              <span>
                {submissionsCount} {submissionsCount === 1 ? 'submission' : 'submissions'}
              </span>
            </Link>
          )}
        </div>

        {/* Title & Summary */}
        <div>
          <Link to={detailHref} className="block">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors line-clamp-2">
              {title}
            </h3>
          </Link>
          {consultation.projectDescription && (
            <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
              {consultation.projectDescription}
            </p>
          )}
        </div>

        {/* Clean Metadata Grid */}
        <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-2.5 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300">
          {dateFormatted && (
            <div className="flex items-center gap-2">
              <Calendar className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400 shrink-0" />
              <span className="truncate font-medium">{dateFormatted}</span>
            </div>
          )}

          <div className="flex items-center gap-2">
            <Clock className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400 shrink-0" />
            <span className="truncate">
              {consultation.preferredTime || 'Flexible time'} ({consultation.timezone || 'UTC'})
            </span>
          </div>

          <div className="flex items-center gap-2">
            {consultation.durationMinutes ? (
              <>
                <Timer className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400 shrink-0" />
                <span className="truncate font-medium">
                  {consultation.durationMinutes} min
                </span>
              </>
            ) : (
              <>
                <Users className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400 shrink-0" />
                <span className="truncate font-medium">
                  {isTraining ? 'Team session' : '1-on-1 session'}
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-2">
            {consultation.instructor ? (
              <>
                <UserCheck className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400 shrink-0" />
                <span className="truncate font-medium">{consultation.instructor}</span>
              </>
            ) : isTraining ? (
              <>
                <Laptop className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400 shrink-0" />
                <span className="truncate">Hands-on workshop</span>
              </>
            ) : (
              <>
                <ShieldCheck className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400 shrink-0" />
                <span className="truncate">Advisory session</span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
        <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
          {isTraining ? 'Group training program' : 'Advisory consultation'}
        </div>

        <div className="flex items-center gap-2">
          {!isAdmin && (
            <Link to={detailHref}>
              <Button type="button" variant="primary" size="sm" className="text-xs">
                {isTraining ? 'View & Register' : 'View & Book'}
              </Button>
            </Link>
          )}

          {isAdmin && (
            <Link to={detailHref}>
              <Button type="button" variant="outline" size="sm" className="text-xs">
                Details &amp; Forms ({submissionsCount})
              </Button>
            </Link>
          )}

          {isAdmin && onSelect && !isFallback && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onSelect(consultation)}
              className="text-xs"
            >
              Edit
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
