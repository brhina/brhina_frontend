import { useMutation } from '@tanstack/react-query';
import { toast } from '@/shared/ui/toast';
import { assistantApi } from '../../infrastructure/assistant.api';
import type {
  AssistantConsultationActionDto,
  AssistantLeadActionDto,
} from '../../infrastructure/assistant.dto';

export function useAssistantAction() {
  const submitLead = useMutation({
    mutationFn: (dto: AssistantLeadActionDto) =>
      assistantApi.submitLeadAction(dto),
    onSuccess: (res) => {
      toast.success(
        res.message || 'Project inquiry submitted to Veyroo Tech.',
      );
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Could not submit project inquiry.');
    },
  });

  const bookConsultation = useMutation({
    mutationFn: (dto: AssistantConsultationActionDto) =>
      assistantApi.bookConsultationAction(dto),
    onSuccess: (res) => {
      toast.success(
        res.message || 'Consultation request submitted for confirmation.',
      );
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Could not book consultation.');
    },
  });

  return {
    submitLead,
    bookConsultation,
  };
}
