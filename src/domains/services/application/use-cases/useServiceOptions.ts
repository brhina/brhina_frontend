import { serviceOptionsFor } from '../../domain/service-options';
import { useServices } from './useServices';

export function useServiceOptions() {
  const { data, isLoading, isError } = useServices();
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
