import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/core/cache/query-keys.factory';
import { toast } from '@/shared/ui/toast';
import { assistantApi } from '../../infrastructure/assistant.api';
import type {
  FilterKnowledgeDocsDto,
  ReindexRequestDto,
} from '../../infrastructure/assistant.dto';

export function useAdminKnowledgeDocuments(
  filter: FilterKnowledgeDocsDto = {},
  enabled = true,
) {
  return useQuery({
    queryKey: queryKeys.assistant.adminDocuments(
      filter as Record<string, unknown>,
    ),
    queryFn: () => assistantApi.listAdminDocuments(filter),
    enabled,
    staleTime: 1000 * 30,
  });
}

export function useAdminAssistantMetrics(enabled = true) {
  return useQuery({
    queryKey: queryKeys.assistant.adminMetrics(),
    queryFn: () => assistantApi.getAdminMetrics(),
    enabled,
    staleTime: 1000 * 30,
  });
}

export function useReindexKnowledge() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (dto: ReindexRequestDto) => assistantApi.reindexKnowledge(dto),
    onSuccess: (res) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.assistant.all });
      if (res.queued) {
        toast.info('Knowledge base re-indexing queued in BullMQ.');
      } else if (res.result) {
        toast.success(
          `Indexed ${res.result.indexed} documents (${res.result.skipped} unchanged, ${res.result.removed} removed).`,
        );
      }
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Knowledge re-indexing failed.');
    },
  });
}
