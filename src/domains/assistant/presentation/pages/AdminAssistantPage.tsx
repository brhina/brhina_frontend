import { MessageSquare } from 'lucide-react';
import { HeaderBanner } from '@/layouts/components';
import { Button } from '@/shared/ui/button';
import { useAssistantStore } from '../../application/assistant.store';
import { AdminKnowledgeConsole } from '../components/AdminKnowledgeConsole';

export function AdminAssistantPage() {
  const openAssistant = useAssistantStore((s) => s.open);

  return (
    <div className="max-w-7xl mx-auto w-full px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <HeaderBanner
          title="AI Knowledge Base"
          description="Monitor indexed backend documents, retrieval telemetry, and user feedback."
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={openAssistant}
          className="shrink-0"
        >
          <MessageSquare className="h-3.5 w-3.5 mr-1.5" />
          Open Assistant
        </Button>
      </div>

      <AdminKnowledgeConsole />
    </div>
  );
}

export const Component = AdminAssistantPage;
export default AdminAssistantPage;
