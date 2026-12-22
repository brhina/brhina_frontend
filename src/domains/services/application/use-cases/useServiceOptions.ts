import { serviceOptionsFor } from '../../domain/service-options';
import { useServices } from './useServices';

export interface UseServiceOptionsConfig {
  disableFallback?: boolean;
}

export function useServiceOptions({ disableFallback = false }: UseServiceOptionsConfig = {}) {
  const { data, isLoading, isError } = useServices(
    disableFallback ? { useFallback: false } : {},
  );
  const options = serviceOptionsFor(isError ? undefined : data?.services);
  const message = isLoading
    ? 'Loading services…'
    : isError
      ? 'Could not load services. You can still describe what you need.'
      : !options.length
        ? 'No services are currently listed.'
        : undefined;
  return { options, message };
}
