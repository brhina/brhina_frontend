import { FilterSelect } from '@/shared/ui/filter';
import { cn } from '@/shared/utils/cn';

export interface AnalyticsDateRangePickerProps {
  value: number; // e.g. 7, 30, 90
  onChange: (days: number) => void;
  className?: string;
}

const RANGES = [
  { label: 'Last 7 Days', value: 7 },
  { label: 'Last 30 Days', value: 30 },
  { label: 'Last 90 Days', value: 90 },
];

export function AnalyticsDateRangePicker({
  value,
  onChange,
  className = '',
}: AnalyticsDateRangePickerProps) {
  return (
    <div className={cn('w-full sm:w-44', className)}>
      <FilterSelect
        aria-label="Analytics date range filter"
        value={String(value)}
        onChange={(e) => onChange(Number(e.target.value))}
        options={RANGES.map((range) => ({
          value: String(range.value),
          label: range.label,
        }))}
      />
    </div>
  );
}
