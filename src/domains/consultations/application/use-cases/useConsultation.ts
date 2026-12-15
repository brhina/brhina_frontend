import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/core/cache/query-keys.factory';
import { consultationsApi } from '../../infrastructure/consultations.api';
import { ConsultationMapper } from '../../infrastructure/consultations.mapper';
import type { ConsultationEntity } from '../../domain/entities/consultation.entity';

export interface UseConsultationOptions {
  isAdminView?: boolean;
  enabled?: boolean;
}

export function useConsultation(id?: string, options: UseConsultationOptions = {}) {
  const { isAdminView = true, enabled = true } = options;

  return useQuery<ConsultationEntity>({
    queryKey: isAdminView
      ? queryKeys.consultations.detail(id ?? '')
      : ([...queryKeys.consultations.detail(id ?? ''), 'public'] as const),
    queryFn: async () => {
      if (!id) throw new Error('Consultation ID is required');
      const response = isAdminView
        ? await consultationsApi.getById(id)
        : await consultationsApi.getPublicById(id);
      return ConsultationMapper.toEntity(response);
    },
    enabled: Boolean(id) && enabled,
    staleTime: 1000 * 60 * 2,
  });
}
