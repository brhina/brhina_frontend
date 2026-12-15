import { ConsultationStatus } from '../enums/consultation-status.enum';
import { MeetingType } from '../enums/meeting-type.enum';
import { ConsultationType } from '../enums/consultation-type.enum';
import { DeliveryFormat } from '../enums/delivery-format.enum';

export interface ConsultationParentSummary {
  id: string;
  title?: string;
  trainingTopic?: string;
  type: ConsultationType | 'consultation' | 'training';
  preferredDate?: Date;
  preferredTime?: string;
  timezone?: string;
  deliveryFormat?: DeliveryFormat | string;
  meetingType?: MeetingType | string;
}

export interface ConsultationProps {
  id?: string;
  parentId?: string;
  title?: string;
  name?: string;
  email?: string;
  phone?: string;
  company?: string;
  projectDescription: string;
  serviceInterest: string[];
  budget?: number;
  preferredDate?: Date;
  preferredTime?: string;
  timezone: string;
  meetingType: MeetingType;
  meetingLink?: string;
  status?: ConsultationStatus;
  type?: ConsultationType | 'consultation' | 'training';
  attendeesCount?: number;
  maxCapacity?: number;
  durationMinutes?: number;
  instructor?: string;
  trainingTopic?: string;
  deliveryFormat?: DeliveryFormat | string;
  confirmedAt?: Date;
  completedAt?: Date;
  notes?: string;
  leadId?: string;
  submissionsCount?: number;
  parent?: ConsultationParentSummary;
  submissions?: ConsultationEntity[];
  createdAt?: Date;
  updatedAt?: Date;
}

export class ConsultationEntity {
  public id?: string;
  public parentId?: string;
  public title?: string;
  public name: string;
  public email: string;
  public phone?: string;
  public company?: string;
  public projectDescription: string;
  public serviceInterest: string[];
  public budget?: number;
  public preferredDate?: Date;
  public preferredTime?: string;
  public timezone: string;
  public meetingType: MeetingType;
  public meetingLink?: string;
  public status: ConsultationStatus;
  public type: ConsultationType;
  public attendeesCount: number;
  public maxCapacity?: number;
  public durationMinutes?: number;
  public instructor?: string;
  public trainingTopic?: string;
  public deliveryFormat?: DeliveryFormat | string;
  public confirmedAt?: Date;
  public completedAt?: Date;
  public notes?: string;
  public leadId?: string;
  public submissionsCount?: number;
  public parent?: ConsultationParentSummary;
  public submissions?: ConsultationEntity[];
  public createdAt?: Date;
  public updatedAt?: Date;

  constructor(props: ConsultationProps) {
    this.id = props.id;
    this.parentId = props.parentId;
    this.title = props.title;
    this.name = props.name ?? '';
    this.email = props.email ?? '';
    this.phone = props.phone;
    this.company = props.company;
    this.projectDescription = props.projectDescription;
    this.serviceInterest = props.serviceInterest ?? [];
    this.budget = props.budget;
    this.preferredDate = props.preferredDate;
    this.preferredTime = props.preferredTime;
    this.timezone = props.timezone ?? 'UTC';
    this.meetingType = props.meetingType ?? MeetingType.VIDEO;
    this.meetingLink = props.meetingLink;
    this.status = props.status ?? ConsultationStatus.PENDING;
    this.type = (props.type as ConsultationType) ?? ConsultationType.CONSULTATION;
    this.attendeesCount = props.attendeesCount ?? 1;
    this.maxCapacity = props.maxCapacity;
    this.durationMinutes = props.durationMinutes;
    this.instructor = props.instructor;
    this.trainingTopic = props.trainingTopic;
    this.deliveryFormat = props.deliveryFormat;
    this.confirmedAt = props.confirmedAt;
    this.completedAt = props.completedAt;
    this.notes = props.notes;
    this.leadId = props.leadId;
    this.submissionsCount = props.submissionsCount;
    this.parent = props.parent;
    this.submissions = props.submissions;
    this.createdAt = props.createdAt;
    this.updatedAt = props.updatedAt;
  }

  /** Human-readable display title for an offering or submission. */
  get displayTitle(): string {
    return (
      this.title?.trim() ||
      this.trainingTopic?.trim() ||
      this.projectDescription?.trim() ||
      (this.type === ConsultationType.TRAINING ? 'Team Training' : '1-on-1 Consultation')
    );
  }
}
