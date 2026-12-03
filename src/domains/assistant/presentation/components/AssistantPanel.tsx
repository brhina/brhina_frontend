import { useAssistantChat } from '../../application/use-cases/useAssistantChat';
import { useAssistantSuggestions } from '../../application/use-cases/useAssistantSuggestions';
import { useAssistantFeedback } from '../../application/use-cases/useAssistantFeedback';
import { ChatHeader } from './ChatHeader';
import { ChatMessageList } from './ChatMessageList';
import { ChatComposer } from './ChatComposer';
import { cn } from '@/shared/utils/cn';

export interface AssistantPanelProps {
  isExpanded?: boolean;
  onToggleExpand?: () => void;
  onClose?: () => void;
  onNavigate?: () => void;
  className?: string;
}

export function AssistantPanel({
  isExpanded = false,
  onToggleExpand,
  onClose,
  onNavigate,
  className = '',
}: AssistantPanelProps) {
  const {
    messages,
    draft,
    error,
    isStreaming,
    setDraft,
    sendMessage,
    stopStreaming,
    resetConversation,
  } = useAssistantChat();

  const { suggestions } = useAssistantSuggestions();
  const feedbackMutation = useAssistantFeedback();

  return (
    <div
      className={cn(
        'flex h-full flex-col overflow-hidden bg-white dark:bg-slate-900',
        className,
      )}
    >
      <ChatHeader
        isExpanded={isExpanded}
        onToggleExpand={onToggleExpand}
        onReset={resetConversation}
        onClose={onClose}
      />

      <ChatMessageList
        messages={messages}
        suggestions={suggestions}
        error={error}
        onSelectPrompt={(prompt) => void sendMessage(prompt)}
        onFeedback={(messageId, rating) =>
          feedbackMutation.mutate({ messageId, rating })
        }
        onNavigate={onNavigate}
      />

      <ChatComposer
        value={draft}
        onChange={setDraft}
        onSubmit={() => void sendMessage()}
        onStop={stopStreaming}
        isStreaming={isStreaming}
      />
    </div>
  );
}
