import { beforeEach, describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useAuthStore } from '@/core/auth/auth.store';
import { useUIStore } from '@/core/stores/ui.store';
import { useAssistantStore } from '../application/assistant.store';
import { AssistantWidget } from '../presentation/components/AssistantWidget';
import { CitationChipList } from '../presentation/components/CitationChipList';
import { AssistantActionCard } from '../presentation/components/AssistantActionCard';
import { ChatMessageBubble } from '../presentation/components/ChatMessageBubble';
import { ChatMessageList } from '../presentation/components/ChatMessageList';
import { AssistantMode, MessageRole } from '../domain/enums/assistant.enums';

function renderWithProviders(ui: React.ReactElement) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return renderToStaticMarkup(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/']}>{ui}</MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('Veyroo Assistant UI Components (SSR)', () => {
  beforeEach(() => {
    useAuthStore.setState({
      isAuthenticated: false,
      user: null,
      accessToken: null,
      refreshToken: null,
    });
    useUIStore.setState({ adminBarMinimized: false });
    useAssistantStore.getState().startNewSession();
    useAssistantStore.setState({
      isOpen: false,
      isExpanded: false,
      mode: AssistantMode.PUBLIC,
    });
  });

  it('renders top-positioned launcher cleanly at lg:right-6 without colliding with the left-side AdminBar', () => {
    const publicHtml = renderWithProviders(<AssistantWidget />);
    expect(publicHtml).toContain('Ask Veyroo');
    expect(publicHtml).toContain('top-20');
    expect(publicHtml).not.toContain('bottom-5');
    expect(publicHtml).toContain('lg:right-6');
    expect(publicHtml).not.toContain('lg:right-72');
    expect(publicHtml).not.toContain('bg-emerald-500');

    useAuthStore.setState({
      isAuthenticated: true,
      user: {
        firstName: 'Admin',
        lastName: 'User',
        fullName: 'Admin User',
        email: 'admin@veyroo.tech',
        isAdmin: true,
        permissions: [],
        status: 'active',
      },
    });

    const staffHtml = renderWithProviders(<AssistantWidget />);
    expect(staffHtml).toContain('top-20');
    expect(staffHtml).toContain('lg:right-6');
    expect(staffHtml).not.toContain('lg:right-72');
  });

  it('renders uncluttered open chat dialog anchored at the top without RAG Advisor tags or noisy subtitles', () => {
    useAssistantStore.setState({ isOpen: true });

    const html = renderWithProviders(<AssistantWidget />);
    expect(html).toContain('role="dialog"');
    expect(html).toContain('top-20');
    expect(html).not.toContain('bottom-4');
    expect(html).toContain('Veyroo AI');
    expect(html).toContain('How can I help you?');
    expect(html).toContain('placeholder="Ask anything..."');
    expect(html).not.toContain('bg-emerald-500');
    expect(html).not.toContain('RAG Advisor');
    expect(html).not.toContain('Staff Copilot');
    expect(html).not.toContain('Grounded in live Veyroo backend data');
    expect(html).not.toContain('Grounded via Veyroo RAG');
    expect(html).not.toContain('/assistant');
  });

  it('renders clean user questions and assistant responses without tool/latency noise', () => {
    const html = renderWithProviders(
      <>
        <ChatMessageBubble
          message={{
            id: 'u-1',
            role: MessageRole.USER,
            content: 'What cloud services do you offer?',
            citations: [],
            toolCalls: [],
            actionCard: null,
            createdAt: new Date().toISOString(),
          }}
        />
        <ChatMessageBubble
          message={{
            id: 'a-1',
            role: MessageRole.ASSISTANT,
            content: 'We offer Cloud Architecture & DevOps [1].',
            citations: [
              {
                index: 1,
                title: 'Cloud Architecture',
                sourceType: 'service',
                sourceId: 's-1',
                routePath: '/services/cloud-architecture',
                excerpt: 'Cloud engineering overview',
                score: 0.91,
              },
            ],
            toolCalls: [{ name: 'query_services', status: 'ok', summary: 'ok' }],
            actionCard: null,
            model: 'gemini-2.5-flash',
            latencyMs: 32,
            createdAt: new Date().toISOString(),
          }}
        />
      </>,
    );

    expect(html).toContain('What cloud services do you offer?');
    expect(html).toContain('We offer Cloud Architecture &amp; DevOps');
    expect(html).toContain('href="/services/cloud-architecture"');
    expect(html).not.toContain('query_services');
    expect(html).not.toContain('gemini-2.5-flash');
    expect(html).not.toContain('32ms');
    expect(html).not.toContain('Verified Sources');
  });

  it('renders provider unavailable error alert cleanly when set', () => {
    const html = renderWithProviders(
      <ChatMessageList
        messages={[
          {
            id: 'u-2',
            role: MessageRole.USER,
            content: 'Hello',
            citations: [],
            toolCalls: [],
            actionCard: null,
            createdAt: new Date().toISOString(),
          },
        ]}
        suggestions={[]}
        error="AI model provider is currently unavailable."
        onSelectPrompt={() => {}}
      />,
    );

    expect(html).toContain('role="alert"');
    expect(html).toContain('AI model provider is currently unavailable.');
  });

  it('renders CitationChipList and AssistantActionCard cleanly', () => {
    const html = renderWithProviders(
      <>
        <CitationChipList
          citations={[
            {
              index: 1,
              title: 'Cloud Architecture',
              sourceType: 'service',
              sourceId: 's-1',
              routePath: '/services/cloud-architecture',
              excerpt: 'Cloud engineering overview',
              score: 0.91,
            },
          ]}
        />
        <AssistantActionCard
          actionCard={{
            type: 'book_consultation',
            title: 'Book Discovery Call',
            description: 'Connect with our architects.',
            ctaLabel: 'Open Consultation Page',
            routePath: '/consultations?book=true',
          }}
        />
      </>,
    );

    expect(html).toContain('href="/services/cloud-architecture"');
    expect(html).toContain('Book Discovery Call');
    expect(html).toContain('Quick Book Here');
  });
});
