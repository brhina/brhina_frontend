import { serviceOptionsFor } from '@/domains/services/domain/service-options';
import { useServices } from '@/domains/services/application/use-cases/useServices';
import { Select } from '@/shared/ui/select';

interface ServiceInterestSelectProps {
  value: string[];
  onChange: (selected: string[]) => void;
  className?: string;
  error?: string;
}

export function ServiceInterestSelect({
  value = [],
  onChange,
  className = '',
  error,
}: ServiceInterestSelectProps) {
  const { data: servicesData } = useServices();

  const serviceOptions = serviceOptionsFor(servicesData?.services);

  return (
    <Select
      label="Which service interests you?"
      className={className}
      error={error}
      value={value[0] ?? ''}
      onChange={(e) => onChange(e.target.value ? [e.target.value] : [])}
      options={[
        { value: '', label: 'I’m not sure yet' },
        ...serviceOptions.map((srv) => ({ value: srv.id, label: srv.label })),
      ]}
    />
  );
}
