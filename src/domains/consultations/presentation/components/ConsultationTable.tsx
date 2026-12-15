import { useState, useMemo } from 'react';
import { useConsultations } from '../../application/use-cases/useConsultations';
import { useDeleteConsultation } from '../../application/use-cases/useDeleteConsultation';
import type { ConsultationEntity } from '../../domain/entities/consultation.entity';
import { ConsultationStatus } from '../../domain/enums/consultation-status.enum';
import { Button } from '@/shared/ui/button';
import { Badge } from '@/shared/ui/badge';
import { sanitizeHref } from '@/shared/utils/url';
import {
  SearchFilterBar,
  FilterGroup,
  FilterSelect,
} from '@/shared/ui/filter';
import {
  Calendar,
  Video,
  Users,
  ExternalLink,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Inbox,
  Laptop,
  Pencil,
  UserCheck,
  Timer,
  Eye,
} from 'lucide-react';

const STATUS_TABS = [
  { id: 'all', label: 'All Statuses' },
  { id: ConsultationStatus.SCHEDULED, label: 'Published' },
  { id: ConsultationStatus.PENDING, label: 'Draft / Pending' },
  { id: ConsultationStatus.COMPLETED, label: 'Completed' },
  { id: ConsultationStatus.CANCELLED, label: 'Cancelled' },
];

const TYPE_TABS = [
  { id: 'all', label: 'All Offerings' },
  { id: 'consultation', label: '1-on-1 Consultations' },
  { id: 'training', label: 'Corporate Trainings' },
];

export interface ConsultationTableProps {
  actions?: React.ReactNode;
  onEdit?: (item: ConsultationEntity) => void;
  onOpenCreate?: () => void;
  onViewSubmissions?: (offering: ConsultationEntity) => void;
}

export function ConsultationTable({
  actions,
  onEdit,
  onOpenCreate,
  onViewSubmissions,
}: ConsultationTableProps = {}) {
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [isFilterExpanded, setIsFilterExpanded] = useState(false);
  const [formatFilter, setFormatFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'preferredDate' | 'name'>('newest');
  const [currentPage, setCurrentPage] = useState(1);

  const deleteConsultation = useDeleteConsultation();

  const { data, isLoading } = useConsultations({
    isAdminView: true,
    scope: 'parents',
    status: selectedStatus === 'all' ? undefined : selectedStatus,
    type: selectedType === 'all' ? undefined : selectedType,
    search: searchTerm || undefined,
    page: currentPage,
    limit: 15,
  });

  const rows = useMemo(() => data?.items || [], [data?.items]);
  const total = data?.total || 0;
  const totalPages = data?.totalPages || 1;

  const handleDelete = async (item: ConsultationEntity) => {
    if (!item.id) return;
    if (
      window.confirm(
        'Delete this consultation/training and all submitted forms attached to it?',
      )
    ) {
      await deleteConsultation.mutateAsync(item.id);
    }
  };

  const renderStatusBadge = (status: ConsultationStatus) => {
    switch (status) {
      case ConsultationStatus.PENDING:
        return <Badge variant="warning" size="sm">Draft / Pending</Badge>;
      case ConsultationStatus.SCHEDULED:
        return <Badge variant="brand" size="sm">Published</Badge>;
      case ConsultationStatus.COMPLETED:
        return <Badge variant="success" size="sm">Completed</Badge>;
      case ConsultationStatus.CANCELLED:
        return <Badge variant="neutral" size="sm">Cancelled</Badge>;
      default:
        return <Badge variant="neutral" size="sm">{status}</Badge>;
    }
  };

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (selectedStatus !== 'all') count++;
    if (selectedType !== 'all') count++;
    if (formatFilter !== 'all') count++;
    if (sortBy !== 'newest') count++;
    return count;
  }, [selectedStatus, selectedType, formatFilter, sortBy]);

  const activeChips = useMemo(() => {
    const chips = [];
    if (searchTerm) {
      chips.push({
        id: 'search',
        label: `Search: "${searchTerm}"`,
        onRemove: () => setSearchTerm(''),
      });
    }
    if (selectedType !== 'all') {
      const tab = TYPE_TABS.find((t) => t.id === selectedType);
      chips.push({
        id: 'type',
        label: `Offering: ${tab?.label || selectedType}`,
        onRemove: () => setSelectedType('all'),
      });
    }
    if (selectedStatus !== 'all') {
      const tab = STATUS_TABS.find((t) => t.id === selectedStatus);
      chips.push({
        id: 'status',
        label: `Status: ${tab?.label || selectedStatus}`,
        onRemove: () => setSelectedStatus('all'),
      });
    }
    if (formatFilter !== 'all') {
      chips.push({
        id: 'format',
        label: `Format: ${formatFilter === 'video' ? 'Video Call' : formatFilter === 'phone' ? 'Phone Call' : 'In-Person'}`,
        onRemove: () => setFormatFilter('all'),
      });
    }
    if (sortBy !== 'newest') {
      chips.push({
        id: 'sort',
        label: `Sort: ${sortBy === 'preferredDate' ? 'Scheduled Date' : 'Title (A-Z)'}`,
        onRemove: () => setSortBy('newest'),
      });
    }
    return chips;
  }, [searchTerm, selectedType, selectedStatus, formatFilter, sortBy]);

  const handleResetFilters = () => {
    setSearchTerm('');
    setSelectedStatus('all');
    setSelectedType('all');
    setFormatFilter('all');
    setSortBy('newest');
    setCurrentPage(1);
  };

  const displayedRows = useMemo(() => {
    let list = [...rows];
    if (formatFilter !== 'all') {
      list = list.filter((a) => a.meetingType?.toLowerCase() === formatFilter.toLowerCase());
    }
    if (sortBy === 'preferredDate') {
      list.sort((a, b) => {
        const da = a.preferredDate ? new Date(a.preferredDate).getTime() : 0;
        const db = b.preferredDate ? new Date(b.preferredDate).getTime() : 0;
        return db - da;
      });
    } else if (sortBy === 'name') {
      list.sort((a, b) => (a.displayTitle || a.name).localeCompare(b.displayTitle || b.name));
    }
    return list;
  }, [rows, formatFilter, sortBy]);

  return (
    <div className="space-y-4">
      {/* Filters & Search */}
      <SearchFilterBar
        searchValue={searchTerm}
        onSearchChange={(val) => {
          setSearchTerm(val);
          setCurrentPage(1);
        }}
        searchPlaceholder="Search consultation or training title, instructor, topic..."
        isFilterExpanded={isFilterExpanded}
        onToggleFilter={() => setIsFilterExpanded((prev) => !prev)}
        activeFilterCount={activeFilterCount}
        activeChips={activeChips}
        onClearAllFilters={handleResetFilters}
        resultsSummary={
          <span className="text-xs text-slate-500 font-medium">
            Showing <span className="font-semibold text-slate-700 dark:text-slate-300">{displayedRows.length}</span> of {total} programs
          </span>
        }
        actions={
          actions ||
          (onOpenCreate ? (
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={onOpenCreate}
            >
              <span>Create Consultation / Training</span>
            </Button>
          ) : undefined)
        }
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 pt-2">
          <FilterGroup label="Session Type" count={selectedType !== 'all' ? 1 : undefined}>
            <FilterSelect
              value={selectedType}
              onChange={(e) => {
                setSelectedType(e.target.value);
                setCurrentPage(1);
              }}
              options={TYPE_TABS.map((tab) => ({
                value: tab.id,
                label: tab.label,
              }))}
            />
          </FilterGroup>

          <FilterGroup label="Status" count={selectedStatus !== 'all' ? 1 : undefined}>
            <FilterSelect
              value={selectedStatus}
              onChange={(e) => {
                setSelectedStatus(e.target.value);
                setCurrentPage(1);
              }}
              options={STATUS_TABS.map((tab) => ({
                value: tab.id,
                label: tab.label,
              }))}
            />
          </FilterGroup>

          <FilterGroup label="Meeting & Delivery Format" count={formatFilter !== 'all' ? 1 : undefined}>
            <FilterSelect
              value={formatFilter}
              onChange={(e) => setFormatFilter(e.target.value)}
              options={[
                { value: 'all', label: 'All Formats' },
                { value: 'video', label: 'Virtual (Video / Labs)' },
                { value: 'phone', label: 'Phone Call' },
                { value: 'in_person', label: 'On-Site / In-Person' },
              ]}
            />
          </FilterGroup>

          <FilterGroup label="Sort By" count={sortBy !== 'newest' ? 1 : undefined}>
            <FilterSelect
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'newest' | 'preferredDate' | 'name')}
              options={[
                { value: 'newest', label: 'Newest First' },
                { value: 'preferredDate', label: 'Scheduled Date' },
                { value: 'name', label: 'Title (A-Z)' },
              ]}
            />
          </FilterGroup>
        </div>
      </SearchFilterBar>

      {/* Data Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-xs font-bold text-slate-500 uppercase tracking-wider">
                <th className="py-3 px-4">Consultation / Training</th>
                <th className="py-3 px-4">Type &amp; Format</th>
                <th className="py-3 px-4">Schedule &amp; Timezone</th>
                <th className="py-3 px-4">Submitted Forms</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Default Bridge</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-500">
                    Loading consultations &amp; trainings...
                  </td>
                </tr>
              ) : displayedRows.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-500 space-y-2">
                    <Inbox className="w-8 h-8 mx-auto text-slate-400" />
                    <p className="font-medium text-slate-700 dark:text-slate-300">
                      No consultations or trainings created yet.
                    </p>
                  </td>
                </tr>
              ) : (
                displayedRows.map((item) => {
                  const isTraining = item.type === 'training';
                  const submissionsCount = item.submissionsCount ?? 0;

                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      {/* Col 1: Offering Title & Details Trigger */}
                      <td className="py-3.5 px-4 max-w-xs">
                        <div className="space-y-1">
                          <button
                            type="button"
                            onClick={() => onViewSubmissions?.(item)}
                            className="font-bold text-slate-900 dark:text-white hover:text-brand-600 dark:hover:text-brand-400 text-left transition-colors cursor-pointer line-clamp-1"
                          >
                            {item.displayTitle}
                          </button>
                          <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                            {item.instructor && (
                              <span className="inline-flex items-center gap-1">
                                <UserCheck className="w-3 h-3 text-brand-500" />
                                {item.instructor}
                              </span>
                            )}
                            {item.durationMinutes && (
                              <span className="inline-flex items-center gap-1">
                                <Timer className="w-3 h-3 text-brand-500" />
                                {item.durationMinutes} min
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                            {item.projectDescription}
                          </p>
                        </div>
                      </td>

                      {/* Col 2: Type & Format */}
                      <td className="py-3.5 px-4 max-w-xs">
                        <div className="flex flex-wrap items-center gap-1.5 mb-1">
                          {isTraining ? (
                            <Badge variant="brand" size="sm">
                              Training
                            </Badge>
                          ) : (
                            <Badge variant="info" size="sm">
                              Consultation
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300 capitalize">
                          {isTraining ? (
                            <>
                              <Laptop className="w-3.5 h-3.5 text-brand-600" />
                              <span>{item.deliveryFormat?.replace(/_/g, ' ') || 'Virtual Lab'}</span>
                            </>
                          ) : (
                            <>
                              <Video className="w-3.5 h-3.5 text-brand-600" />
                              <span>{item.meetingType?.replace(/_/g, ' ') || 'Video'}</span>
                            </>
                          )}
                        </div>
                      </td>

                      {/* Col 3: Schedule & Timezone */}
                      <td className="py-3.5 px-4 text-xs">
                        <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-brand-600" />
                          {item.preferredDate
                            ? new Date(item.preferredDate).toLocaleDateString()
                            : 'Flexible'}{' '}
                          {item.preferredTime ? `· ${item.preferredTime}` : ''}
                        </div>
                        <div className="text-slate-500 mt-0.5">{item.timezone}</div>
                      </td>

                      {/* Col 4: Submitted Forms (opens detail view) */}
                      <td className="py-3.5 px-4">
                        <button
                          type="button"
                          onClick={() => onViewSubmissions?.(item)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-brand-50 dark:bg-brand-950/50 text-brand-700 dark:text-brand-300 border border-brand-200 dark:border-brand-800 text-xs font-bold hover:bg-brand-100 dark:hover:bg-brand-900/60 transition-colors cursor-pointer"
                        >
                          <Users className="w-3.5 h-3.5" />
                          <span>
                            {submissionsCount}
                            {item.maxCapacity ? ` / ${item.maxCapacity}` : ''}
                          </span>
                        </button>
                      </td>

                      {/* Col 5: Status */}
                      <td className="py-3.5 px-4">{renderStatusBadge(item.status)}</td>

                      {/* Col 6: Meeting Link */}
                      <td className="py-3.5 px-4 text-xs">
                        {item.meetingLink ? (
                          <a
                            href={sanitizeHref(item.meetingLink)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-brand-600 hover:underline font-semibold"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            {isTraining ? 'Workshop Lab' : 'Join Call'}
                          </a>
                        ) : (
                          <span className="text-slate-400 italic">Not set</span>
                        )}
                      </td>

                      {/* Col 7: Actions */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {onViewSubmissions && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => onViewSubmissions(item)}
                              className="h-8 text-xs"
                            >
                              <Eye className="w-3.5 h-3.5 mr-1" />
                              Details ({submissionsCount})
                            </Button>
                          )}

                          {onEdit && (
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => onEdit(item)}
                              title="Edit Program"
                              className="h-8 w-8 p-0 text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </Button>
                          )}

                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleDelete(item)}
                            title="Delete Program"
                            className="h-8 w-8 p-0 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/40"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer */}
        <div className="px-4 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 flex items-center justify-between text-xs text-slate-500">
          <div>
            Showing {displayedRows.length} of {total} programs
          </div>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="h-7 px-2"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </Button>
            <span className="font-semibold text-slate-700 dark:text-slate-300">
              Page {currentPage} of {totalPages}
            </span>
            <Button
              size="sm"
              variant="outline"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="h-7 px-2"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
