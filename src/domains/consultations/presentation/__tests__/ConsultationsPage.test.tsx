import { describe, it, expect, beforeEach } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ConsultationsPage } from '../pages/ConsultationsPage';
import { useAuthStore } from '@/core/auth/auth.store';
import { ConsultationEntity } from '../../domain/entities/consultation.entity';
import { ConsultationType } from '../../domain/enums/consultation-type.enum';
import { ConsultationStatus } from '../../domain/enums/consultation-status.enum';
import { MeetingType } from '../../domain/enums/meeting-type.enum';
import { DeliveryFormat } from '../../domain/enums/delivery-format.enum';

const MOCK_TEST_SESSIONS = {
  items: [
    new ConsultationEntity({
      id: 'session-apex',
      title: 'Enterprise Cloud & Kubernetes Engineering Masterclass',
      instructor: 'Staff Kubernetes Architect',
      durationMinutes: 240,
      maxCapacity: 30,
      submissionsCount: 4,
      projectDescription: 'Corporate Kubernetes training for engineering teams',
      serviceInterest: ['cloud-architecture-devops'],
      type: ConsultationType.TRAINING,
      attendeesCount: 18,
      trainingTopic: 'Enterprise Cloud & Kubernetes Engineering Masterclass',
      deliveryFormat: DeliveryFormat.VIRTUAL_INTERACTIVE,
      meetingType: MeetingType.VIDEO,
      timezone: 'UTC',
      status: ConsultationStatus.SCHEDULED,
    }),
    new ConsultationEntity({
      id: 'session-datametric',
      title: 'Production GenAI & LLM Systems Workshop',
      instructor: 'Principal ML Systems Engineer',
      durationMinutes: 180,
      maxCapacity: 25,
      submissionsCount: 2,
      projectDescription: 'Hands-on RAG and GenAI workshop',
      serviceInterest: ['ai-intelligent-automation'],
      type: ConsultationType.TRAINING,
      attendeesCount: 12,
      trainingTopic: 'Production GenAI & LLM Systems Workshop',
      deliveryFormat: DeliveryFormat.VIRTUAL_INTERACTIVE,
      meetingType: MeetingType.VIDEO,
      timezone: 'UTC',
      status: ConsultationStatus.SCHEDULED,
    }),
    new ConsultationEntity({
      id: 'session-aurora',
      title: 'Cloud Architecture & Scalability Discovery',
      instructor: 'Principal Systems Architect',
      durationMinutes: 45,
      maxCapacity: 10,
      submissionsCount: 3,
      projectDescription: 'Architecture discovery session for fleet telematics and distributed systems',
      serviceInterest: ['cloud-architecture-devops'],
      type: ConsultationType.CONSULTATION,
      attendeesCount: 1,
      meetingType: MeetingType.VIDEO,
      timezone: 'UTC',
      status: ConsultationStatus.SCHEDULED,
    }),
  ],
  total: 3,
  page: 1,
  limit: 20,
  totalPages: 1,
};

function renderPage(initialData: unknown = MOCK_TEST_SESSIONS, initialEntry = '/consultations') {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });

  if (initialData) {
    queryClient.setQueryData(['consultations', 'public', { type: undefined, search: undefined }], initialData);
    queryClient.setQueryData(
      ['consultations', 'admin', { scope: 'parents', type: undefined, search: undefined }],
      initialData,
    );
  }

  return renderToStaticMarkup(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[initialEntry]}>
        <ConsultationsPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('ConsultationsPage', () => {
  beforeEach(() => {
    useAuthStore.setState({
      accessToken: null,
      refreshToken: null,
      user: null,
      isAuthenticated: false,
      isLoading: false,
    });
  });

  it('renders public layout with admin-created trainings and consultations linking to detail pages without side drawer', () => {
    const html = renderPage();

    expect(html).toContain('Talk to us or arrange team training');
    expect(html).toContain('Select a consultation or team training below');
    expect(html).not.toContain('Consultations &amp; Corporate Training');
    expect(html).not.toContain('Book a Session');
    expect(html).not.toContain('Book Team Training');

    // Scheduled sessions showcase & cards (2-column grid linking directly to detail pages)
    expect(html).toContain('grid-cols-1 md:grid-cols-2');
    expect(html).not.toContain('lg:grid-cols-3');
    expect(html).toContain('href="/consultations/session-apex"');
    expect(html).toContain('href="/consultations/session-aurora"');
    expect(html).toContain('View &amp; Register');
    expect(html).toContain('View &amp; Book');
    expect(html).toContain('Enterprise Cloud &amp; Kubernetes Engineering Masterclass');
    expect(html).toContain('Production GenAI &amp; LLM Systems Workshop');
    expect(html).toContain('Cloud Architecture &amp; Scalability Discovery');
    expect(html).toContain('Corporate Workshop');
    expect(html).toContain('1-on-1 Advisory');
    expect(html).toContain('Staff Kubernetes Architect');
  });

  it('renders inline consultation booking form without drawer when ?book=true is requested', () => {
    const html = renderPage(MOCK_TEST_SESSIONS, '/consultations?book=true');

    expect(html).toContain('Tell us about your project');
    expect(html).toContain('Select Consultation Track *');
    expect(html).toContain('Cloud Architecture &amp; Scalability Discovery');
    expect(html).toContain('Browse All Programs');
    expect(html).toContain('Your Full Name');
    expect(html).not.toContain('Close drawer');
    expect(html).not.toContain('Who will be joining the session?');
    expect(html).not.toContain('How many people will attend?');
  });

  it('renders the dedicated training booking wizard with admin training picker when type=training', () => {
    const html = renderPage(MOCK_TEST_SESSIONS, '/consultations?book=true&type=training');

    expect(html).toContain('Plan training for your team');
    expect(html).toContain('Select Training Program *');
    expect(html).toContain('Enterprise Cloud &amp; Kubernetes Engineering Masterclass');
    expect(html).toContain('How many people will attend?');
    expect(html).toContain('Your Full Name');
    expect(html).not.toContain('Who will be joining the session?');
    expect(html).not.toContain('Tell us about your project');
  });

  it('pre-selects the admin offering when session query parameter is provided', () => {
    const html = renderPage(
      MOCK_TEST_SESSIONS,
      '/consultations?book=true&type=training&session=session-apex',
    );

    expect(html).toContain('Selected Training');
    expect(html).toContain('Enterprise Cloud &amp; Kubernetes Engineering Masterclass');
    expect(html).toContain('26 / 30 spots left');
  });

  it('renders staff dispatch dashboard with KPI strip and submissions counts when user has permission', () => {
    useAuthStore.setState({
      isAuthenticated: true,
      user: {
        firstName: 'Staff',
        lastName: 'Manager',
        fullName: 'Staff Manager',
        email: 'staff@veyroo.tech',
        isAdmin: true,
        permissions: ['consultations:read', 'consultations:write'],
        status: 'active',
      },
    });

    const html = renderPage();

    expect(html).toContain('Consultations &amp; Trainings');
    expect(html).toContain('Admin');
    expect(html).toContain('Create Consultation / Training');
    expect(html).toContain('Total Programs');
    expect(html).toContain('Submitted Forms');
    expect(html).toContain('Details &amp; Forms (4)');
    expect(html).toContain('href="/consultations/session-apex"');
    expect(html).not.toContain('Book a Session');
    expect(html).not.toContain('Book Team Training');
  });
});
