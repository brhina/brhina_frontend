import { describe, it, expect, beforeEach } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter, Route, Routes } from 'react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { queryKeys } from '@/core/cache/query-keys.factory';
import { useAuthStore } from '@/core/auth/auth.store';
import { ConsultationDetailPage } from '../pages/ConsultationDetailPage';
import { ConsultationEntity } from '../../domain/entities/consultation.entity';
import { ConsultationType } from '../../domain/enums/consultation-type.enum';
import { ConsultationStatus } from '../../domain/enums/consultation-status.enum';
import { MeetingType } from '../../domain/enums/meeting-type.enum';
import { DeliveryFormat } from '../../domain/enums/delivery-format.enum';

const SAMPLE_TRAINING = new ConsultationEntity({
  id: 'training-1',
  title: 'Team Training on Keeping Websites Online',
  trainingTopic: 'Team Training on Keeping Websites Online',
  instructor: 'Staff Cloud Reliability Engineer',
  durationMinutes: 180,
  maxCapacity: 25,
  submissionsCount: 1,
  projectDescription:
    'Hands-on workshop where your team practices handling traffic spikes and recovering from failed updates.',
  serviceInterest: ['enterprise-cloud-kubernetes-training'],
  type: ConsultationType.TRAINING,
  deliveryFormat: DeliveryFormat.VIRTUAL_INTERACTIVE,
  meetingType: MeetingType.VIDEO,
  meetingLink: 'https://meet.veyroo.tech/training-websites-online',
  status: ConsultationStatus.SCHEDULED,
  timezone: 'UTC',
  notes: 'Sandbox clusters ready.',
  submissions: [
    new ConsultationEntity({
      id: 'sub-1',
      parentId: 'training-1',
      name: 'Ada Lovelace',
      email: 'ada@analytical.io',
      company: 'Analytical Engine Co',
      projectDescription: 'Registering 6 platform engineers for outage recovery practice.',
      serviceInterest: ['enterprise-cloud-kubernetes-training'],
      type: ConsultationType.TRAINING,
      attendeesCount: 6,
      meetingType: MeetingType.VIDEO,
      status: ConsultationStatus.PENDING,
      timezone: 'UTC',
    }),
  ],
});

function renderDetail(isStaff: boolean) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  if (isStaff) {
    queryClient.setQueryData(
      queryKeys.consultations.detail('training-1'),
      SAMPLE_TRAINING,
    );
  } else {
    queryClient.setQueryData(
      [...queryKeys.consultations.detail('training-1'), 'public'],
      SAMPLE_TRAINING,
    );
  }

  return renderToStaticMarkup(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/consultations/training-1']}>
        <Routes>
          <Route path="/consultations/:id" element={<ConsultationDetailPage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('ConsultationDetailPage', () => {
  beforeEach(() => {
    useAuthStore.setState({
      accessToken: null,
      refreshToken: null,
      user: null,
      isAuthenticated: false,
      isLoading: false,
    });
  });

  it('renders public detail page with program overview and embedded registration form', () => {
    const html = renderDetail(false);

    expect(html).not.toContain('Back to Consultations &amp; Trainings');
    expect(html).not.toContain('Program Snapshot');
    expect(html).toContain('Team Training on Keeping Websites Online');
    expect(html).toContain('Program Overview &amp; Curriculum');
    expect(html).toContain('Staff Cloud Reliability Engineer');
    expect(html).toContain('180 minutes');
    expect(html).toContain('How It Works');
    expect(html).toContain('Register Your Team');
    expect(html).toContain('Your Full Name');
    expect(html).toContain('Submit Training Registration');

    // Does not expose admin-only submissions or internal notes publicly
    expect(html).not.toContain('Ada Lovelace');
    expect(html).not.toContain('Sandbox clusters ready.');
  });

  it('renders admin detail page with program controls and submitted forms inside', () => {
    useAuthStore.setState({
      isAuthenticated: true,
      user: {
        firstName: 'Admin',
        lastName: 'User',
        fullName: 'Admin User',
        email: 'admin@veyroo.tech',
        isAdmin: true,
        permissions: ['consultations:read', 'consultations:write', 'consultations:delete'],
        status: 'active',
      },
    });

    const html = renderDetail(true);

    expect(html).not.toContain('All Programs');
    expect(html).not.toContain('Program Snapshot');
    expect(html).toContain('Edit Program');
    expect(html).toContain('Add Submission');
    expect(html).toContain('Sandbox clusters ready.');
    expect(html).toContain('Submitted Forms');
    expect(html).toContain('Ada Lovelace');
    expect(html).toContain('ada@analytical.io');
    expect(html).toContain('Analytical Engine Co');
    expect(html).toContain('Registering 6 platform engineers for outage recovery practice.');
    expect(html).toContain('Confirm &amp; Link');
    expect(html).not.toContain('Book a Session');
    expect(html).not.toContain('Book Team Training');
  });
});
