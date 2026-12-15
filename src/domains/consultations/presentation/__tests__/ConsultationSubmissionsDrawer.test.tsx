import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ConsultationSubmissionsDrawer } from '../components/ConsultationSubmissionsDrawer';
import { ConsultationEntity } from '../../domain/entities/consultation.entity';
import { ConsultationType } from '../../domain/enums/consultation-type.enum';
import { ConsultationStatus } from '../../domain/enums/consultation-status.enum';
import { MeetingType } from '../../domain/enums/meeting-type.enum';
import { DeliveryFormat } from '../../domain/enums/delivery-format.enum';

describe('ConsultationSubmissionsDrawer', () => {
  it('renders parent consultation/training details with child submitted forms inside', () => {
    const offering = new ConsultationEntity({
      id: 'training-parent-1',
      title: 'Enterprise Cloud & Kubernetes Engineering Masterclass',
      instructor: 'Staff Kubernetes Architect',
      durationMinutes: 240,
      maxCapacity: 30,
      projectDescription: 'Hands-on Kubernetes & GitOps training.',
      serviceInterest: ['cloud-architecture-devops'],
      type: ConsultationType.TRAINING,
      deliveryFormat: DeliveryFormat.VIRTUAL_INTERACTIVE,
      meetingType: MeetingType.VIDEO,
      status: ConsultationStatus.SCHEDULED,
      timezone: 'UTC',
      notes: 'Sandbox clusters ready.',
      submissionsCount: 1,
      submissions: [
        new ConsultationEntity({
          id: 'child-sub-1',
          parentId: 'training-parent-1',
          name: 'Ada Lovelace',
          email: 'ada@analytical.io',
          company: 'Analytical Engine Co',
          projectDescription: 'Registering 8 backend engineers for GitOps labs.',
          serviceInterest: ['cloud-architecture-devops'],
          type: ConsultationType.TRAINING,
          attendeesCount: 8,
          meetingType: MeetingType.VIDEO,
          status: ConsultationStatus.PENDING,
          timezone: 'UTC',
        }),
      ],
    });

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    const html = renderToStaticMarkup(
      <QueryClientProvider client={queryClient}>
        <ConsultationSubmissionsDrawer
          offering={offering}
          isOpen
          onClose={() => {}}
        />
      </QueryClientProvider>,
    );

    // Parent program details
    expect(html).toContain('Enterprise Cloud &amp; Kubernetes Engineering Masterclass');
    expect(html).toContain('Staff Kubernetes Architect');
    expect(html).toContain('240 min');
    expect(html).toContain('Sandbox clusters ready.');

    // Submitted forms inside detail view
    expect(html).toContain('Submitted Forms');
    expect(html).toContain('Ada Lovelace');
    expect(html).toContain('ada@analytical.io');
    expect(html).toContain('Analytical Engine Co');
    expect(html).toContain('Registering 8 backend engineers for GitOps labs.');
    expect(html).toContain('Confirm &amp; Link');
  });
});
