import {
  Calendar,
  Clock,
  Users,
  Laptop,
  Building2,
  ShieldCheck,
  Timer,
  UserCheck,
  Inbox,
} from 'lucide-react';
import type { ConsultationEntity } from '../../domain/entities/consultation.entity';
import { ConsultationType } from '../../domain/enums/consultation-type.enum';
import { DeliveryFormat } from '../../domain/enums/delivery-format.enum';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import { formatDate } from '@/shared/utils/format';

export interface ConsultationCardProps {
  consultation: ConsultationEntity;
  onBookSimilar?: (consultation: ConsultationEntity) => void;
  onSelect?: (consultation: ConsultationEntity) => void;
  onViewSubmissions?: (consultation: ConsultationEntity) => void;
  isAdmin?: boolean;
}

export function ConsultationCard({
  consultation,
  onBookSimilar,
  onSelect,
  onViewSubmissions,
  isAdmin = false,
}: ConsultationCardProps) {
  const isTraining = consultation.type === ConsultationType.TRAINING;

  const formatBadgeVariant = (format?: string) => {
    switch (format) {
      case DeliveryFormat.ON_SITE_INTENSIVE:
        return 'warning';
      case DeliveryFormat.HYBRID:
        return 'success';
      default:
        return 'info';
    }
  };

  const formatLabel = (format?: string) => {
    switch (format) {
      case DeliveryFormat.ON_SITE_INTENSIVE:
        return 'At your workplace';
      case DeliveryFormat.HYBRID:
        return 'Online and self-paced';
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
    : 'Flexible Schedule';

  const submissionsCount = consultation.submissionsCount ?? 0;
  const maxCapacity = consultation.maxCapacity;
  const capacityPct =
    maxCapacity && maxCapacity > 0
      ? Math.min(100, Math.round((submissionsCount / maxCapacity) * 100))
      : null;

  return (
    <div className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-slate-300 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900/90 dark:hover:border-slate-700">
      {/* Top Header Row: Category Badge & Delivery Mode */}
      <div className="space-y-4">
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
              <Badge
                variant={formatBadgeVariant(consultation.deliveryFormat)}
                size="sm"
                className="text-[10px]"
              >
                {formatLabel(consultation.deliveryFormat)}
              </Badge>
            )}

            {consultation.status === 'scheduled' ? (
              <Badge variant="success" size="sm" className="text-[10px]">
                Open for Registration
              </Badge>
            ) : consultation.status === 'pending' ? (
              <Badge variant="warning" size="sm" className="text-[10px]">
                Draft / Pending
              </Badge>
            ) : (
              <Badge variant="neutral" size="sm" className="text-[10px] capitalize">
                {consultation.status}
              </Badge>
            )}
          </div>

          {isAdmin && (
            <button
              type="button"
              onClick={() => onViewSubmissions?.(consultation)}
              className="inline-flex items-center gap-1 rounded-full bg-brand-50 dark:bg-brand-950/60 px-2.5 py-0.5 text-[11px] font-bold text-brand-700 dark:text-brand-300 border border-brand-200/80 dark:border-brand-800 hover:bg-brand-100 dark:hover:bg-brand-900/60 transition-colors cursor-pointer"
            >
              <Inbox className="h-3 w-3" />
              <span>
                {submissionsCount} {submissionsCount === 1 ? 'submission' : 'submissions'}
              </span>
            </button>
          )}

          {!isAdmin && consultation.company && (
            <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              <Building2 className="h-3 w-3" />
              <span className="truncate max-w-[140px]">{consultation.company}</span>
            </div>
          )}
        </div>

        {/* Title / Topic & Summary */}
        <div>
          {isAdmin && onViewSubmissions ? (
            <button
              type="button"
              onClick={() => onViewSubmissions(consultation)}
              className="text-left w-full cursor-pointer"
            >
              <h3 className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors line-clamp-2">
                {title}
              </h3>
            </button>
          ) : (
            <h3 className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors line-clamp-2">
              {title}
            </h3>
          )}
          {consultation.projectDescription && (
            <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
              {consultation.projectDescription}
            </p>
          )}
        </div>

        {/* Logistics & Metadata Grid */}
        <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-2.5 pt-3 pb-2 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300">
          <div className="flex items-center gap-2">
            <Calendar className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400 shrink-0" />
            <span className="truncate font-medium">{dateFormatted}</span>
          </div>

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
                  {consultation.durationMinutes} min session
                </span>
              </>
            ) : (
              <>
                <Users className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400 shrink-0" />
                <span className="truncate font-medium">
                  {isTraining
                    ? consultation.attendeesCount
                      ? `Up to ${consultation.attendeesCount} participants`
                      : 'Team session'
                    : 'One-to-one meeting'}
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
                <span className="truncate">Private architecture review</span>
              </>
            )}
          </div>
        </div>

        {/* Capacity Progress Bar (when maxCapacity is configured) */}
        {capacityPct !== null && maxCapacity && (
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px] font-medium text-slate-500 dark:text-slate-400">
              <span>Registrations</span>
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                {submissionsCount} / {maxCapacity} booked
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${
                  capacityPct >= 90 ? 'bg-amber-500' : 'bg-brand-500'
                }`}
                style={{ width: `${capacityPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Service / Practice Interest Chips */}
        {consultation.serviceInterest.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {consultation.serviceInterest.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[10px] font-medium text-slate-600 dark:text-slate-300"
              >
                {tag.replace(/-/g, ' ')}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Footer Actions */}
      <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
        <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
          {isTraining ? 'Group training program' : 'Advisory consultation'}
        </div>

        <div className="flex items-center gap-2">
          {onBookSimilar && (
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={() => onBookSimilar(consultation)}
              className="cursor-pointer text-xs group/btn"
            >
              <span>{isTraining ? 'Request training' : 'Book Session'}</span>
            </Button>
          )}

          {isAdmin && onViewSubmissions && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onViewSubmissions(consultation)}
              className="text-xs"
            >
              Details &amp; Forms ({submissionsCount})
            </Button>
          )}

          {isAdmin && onSelect && (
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
