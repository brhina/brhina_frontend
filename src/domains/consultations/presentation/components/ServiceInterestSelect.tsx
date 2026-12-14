import type { ServiceOption } from '@/domains/services/domain/service-options';
import { Select } from '@/shared/ui/select';

interface ServiceInterestSelectProps {
  label?: string;
  options: ServiceOption[];
  helperText?: string;
  value: string[];
  onChange: (selected: string[]) => void;
  className?: string;
  error?: string;
}

export function ServiceInterestSelect({
  label = 'Which service interests you?',
  options,
  helperText,
  value = [],
  onChange,
  className = '',
  error,
}: ServiceInterestSelectProps) {
  return (
    <Select
      label={label}
      name="serviceInterest"
      className={className}
      error={error}
      helperText={helperText}
      disabled={!options.length}
      value={options.some((option) => option.id === value[0]) ? value[0] : ''}
      onChange={(e) => onChange(e.target.value ? [e.target.value] : [])}
      options={[
        { value: '', label: 'I’m not sure yet' },
        ...options.map((srv) => ({ value: srv.id, label: srv.label })),
      ]}
    />
  );
}
