import { isFallbackId, withFallback } from '@/core/cache/fallback.utils';
import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/core/cache/query-keys.factory';
import { findFallbackConsultationById } from '../../domain/consultations.fallback';
import { consultationsApi } from '../../infrastructure/consultations.api';
import { ConsultationMapper } from '../../infrastructure/consultations.mapper';
import type { ConsultationEntity } from '../../domain/entities/consultation.entity';

export interface UseConsultationOptions {
  isAdminView?: boolean;
  enabled?: boolean;
}

export function useConsultation(id?: string, options: UseConsultationOptions = {}) {
  const { isAdminView = true, enabled = true } = options;
  const fallback = !isAdminView && isFallbackId(id) ? findFallbackConsultationById(id) : undefined;

  return useQuery<ConsultationEntity>({
    queryKey: isAdminView
      ? queryKeys.consultations.detail(id ?? '')
      : ([...queryKeys.consultations.detail(id ?? ''), 'public'] as const),
    queryFn: async ({ signal }) => {
      if (!id) throw new Error('Consultation ID is required');
      if (isAdminView) {
        const response = await consultationsApi.getById(id);
        return ConsultationMapper.toEntity(response);
      }
      if (fallback) {
        return withFallback(
          async () => {
            const listResponse = await consultationsApi.listPublic({ limit: 50 });
            const items = ConsultationMapper.toPaginated(listResponse).items;
            const liveMatch = items.find(
              (item) => item.displayTitle.toLowerCase() === fallback.displayTitle.toLowerCase(),
            );
            return liveMatch ?? fallback;
          },
          fallback,
          signal,
        );
      }
      const response = await consultationsApi.getPublicById(id);
      return ConsultationMapper.toEntity(response);
    },
    ...(fallback !== undefined ? { placeholderData: fallback } : {}),
    enabled: Boolean(id) && enabled,
    staleTime: 1000 * 60 * 2,
  });
}
