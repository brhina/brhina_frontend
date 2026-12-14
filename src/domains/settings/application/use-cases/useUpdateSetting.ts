import { useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/core/cache/query-keys.factory';
import { settingsApi } from '../../infrastructure/settings.api';
import { SettingsMapper } from '../../infrastructure/settings.mapper';
import type { UpdateSettingDto } from '../../infrastructure/settings.dto';
import type { SettingEntity } from '../../domain/entities/setting.entity';

import { toast } from '@/shared/ui/toast/toast.store';

export interface UpdateSettingVariables {
  key: string;
  dto: UpdateSettingDto;
}

export function useUpdateSetting() {
  const queryClient = useQueryClient();

  return useMutation<SettingEntity, Error, UpdateSettingVariables>({
    mutationFn: async ({ key, dto }) => {
      const response = await settingsApi.update(key, dto);
      return SettingsMapper.toDomain(response);
    },
    onSuccess: async (data) => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.settings.all });
      toast.success(`Configuration "${data.label || data.key}" saved successfully!`, 'Settings Updated');
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to update configuration setting', 'Error');
    },
  });
}
