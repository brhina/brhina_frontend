import { useQuery } from '@tanstack/react-query';
import { useLocation } from 'react-router';
import { queryKeys } from '@/core/cache/query-keys.factory';
import { useIsElevated } from '@/core/auth/useIsElevated';
import { getRouteStarterFallback } from '../../domain/route-starters';
import { assistantApi } from '../../infrastructure/assistant.api';

export function useAssistantSuggestions() {
  const location = useLocation();
  const isStaff = useIsElevated();

  const query = useQuery({
    queryKey: queryKeys.assistant.suggestions(location.pathname, isStaff),
    queryFn: () => assistantApi.getSuggestions(location.pathname),
    staleTime: 1000 * 60 * 5,
    retry: false,
  });

  return {
    suggestions:
      query.data?.suggestions && query.data.suggestions.length > 0
        ? query.data.suggestions
        : getRouteStarterFallback(location.pathname, isStaff),
    isLoading: query.isLoading,
  };
}
