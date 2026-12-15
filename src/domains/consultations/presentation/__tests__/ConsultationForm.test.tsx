import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { queryKeys } from '@/core/cache/query-keys.factory';
import { describe, it, expect, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { ConsultationForm } from '../components/ConsultationForm';
import { ConsultationEntity } from '../../domain/entities/consultation.entity';
import { ConsultationType } from '../../domain/enums/consultation-type.enum';
import { ConsultationStatus } from '../../domain/enums/consultation-status.enum';
import { DeliveryFormat } from '../../domain/enums/delivery-format.enum';
import { MeetingType } from '../../domain/enums/meeting-type.enum';

describe('ConsultationForm', () => {
  it('renders admin creation form for corporate training offering without requiring client PII', () => {
    const handleSubmit = vi.fn();
    const handleCancel = vi.fn();

    const client = new QueryClient();
    client.setQueryData(queryKeys.services.list(), {
      services: [
        { slug: 'new-course', name: 'Current workshop', category: 'training', status: 'active' },
        { slug: 'new-design', name: 'Current design service', category: 'design', status: 'active' },
      ],
    });
    const html = renderToStaticMarkup(
      <QueryClientProvider client={client}>
        <ConsultationForm
          defaultType="training"
          onSubmit={handleSubmit}
          onCancel={handleCancel}
        />
      </QueryClientProvider>,
    );

    // Form headers & badges
    expect(html).toContain('Offering Type *');
    expect(html).toContain('Corporate Training');
    expect(html).toContain('1-on-1 Consultation');
    expect(html).toContain('Program Identity &amp; Capacity');
    expect(html).toContain('Training Program Title *');
    expect(html).toContain('Lifecycle Status *');
    expect(html).toContain('Lead Instructor / Architect');
    expect(html).toContain('Max Seat Capacity');

    // Training curriculum track
    expect(html).toContain('Curriculum Track / Training Topic *');
    expect(html).toContain('Current workshop');
    expect(html).toContain('Current design service');
    expect(html).not.toContain('Team Training on Keeping Websites Online');

    // Coordinator details are optional on parent offerings
    expect(html).toContain('Optional Coordinator / Sponsor Contact');
    expect(html).toContain('Coordinator Name (Optional)');

    // Logistics & virtual bridge
    expect(html).toContain('Schedule &amp; Virtual Bridge Logistics');
    expect(html).toContain('Meeting Link / Sandbox Lab Portal URL');
    expect(html).toContain('Internal Staff Briefing &amp; Lab Provisioning Notes');
    expect(html).toContain('Publish Training Program');
  });

  it('renders pre-populated values when editing an existing scheduled offering', () => {
    const handleSubmit = vi.fn();
    const handleCancel = vi.fn();

    const mockItem = new ConsultationEntity({
      id: 'session-123',
      title: 'Enterprise Cloud & Kubernetes Engineering Masterclass',
      instructor: 'Marcus Vance',
      durationMinutes: 240,
      maxCapacity: 25,
      name: 'Marcus Vance',
      email: 'marcus.vance@apex-fin.tech',
      company: 'Apex Financial Systems',
      projectDescription: 'Corporate Kubernetes training for 18 staff engineers',
      serviceInterest: ['cloud-architecture-devops'],
      type: ConsultationType.TRAINING,
      attendeesCount: 18,
      trainingTopic: 'Enterprise Cloud & Kubernetes Engineering Masterclass',
      deliveryFormat: DeliveryFormat.VIRTUAL_INTERACTIVE,
      meetingType: MeetingType.VIDEO,
      meetingLink: 'https://meet.veyroo.tech/training-k8s-masterclass-apex',
      status: ConsultationStatus.SCHEDULED,
      notes: 'Dedicated sandbox clusters allocated.',
      timezone: 'America/New_York',
    });

    const html = renderToStaticMarkup(
      <QueryClientProvider client={new QueryClient()}>
        <ConsultationForm
          initialData={mockItem}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
        />
      </QueryClientProvider>,
    );

    expect(html).toContain('Loading services');
    expect(html).toContain('Enterprise Cloud &amp; Kubernetes Engineering Masterclass');
    expect(html).toContain('Marcus Vance');
    expect(html).toContain('marcus.vance@apex-fin.tech');
    expect(html).toContain('Apex Financial Systems');
    expect(html).toContain('https://meet.veyroo.tech/training-k8s-masterclass-apex');
    expect(html).toContain('Dedicated sandbox clusters allocated.');
    expect(html).toContain('Save Changes');
  });

  it('renders parent attachment banner and required attendee fields when editing a child submission', () => {
    const childSubmission = new ConsultationEntity({
      id: 'child-1',
      parentId: 'parent-1',
      parent: {
        id: 'parent-1',
        title: 'Cloud Architecture Discovery',
        type: ConsultationType.CONSULTATION,
      },
      name: 'Ada Lovelace',
      email: 'ada@analytical.io',
      projectDescription: 'Reviewing distributed queue architecture.',
      serviceInterest: [],
      timezone: 'UTC',
      meetingType: MeetingType.VIDEO,
      status: ConsultationStatus.PENDING,
      type: ConsultationType.CONSULTATION,
    });

    const html = renderToStaticMarkup(
      <QueryClientProvider client={new QueryClient()}>
        <ConsultationForm
          initialData={childSubmission}
          onSubmit={vi.fn()}
          onCancel={vi.fn()}
        />
      </QueryClientProvider>,
    );

    expect(html).toContain('Attached to Parent Program');
    expect(html).toContain('Cloud Architecture Discovery');
    expect(html).toContain('Child Submission');
    expect(html).toContain('Attendee / Contact Name *');
    expect(html).toContain('Attendee Email *');
  });
});
