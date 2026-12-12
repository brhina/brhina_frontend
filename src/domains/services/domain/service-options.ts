import type { ServiceEntity } from './entities/service.entity';

interface ServiceOption {
  id: string;
  label: string;
  training?: boolean;
  description?: string;
}

// Keep form choices available while the public catalog loads.
export const defaultServiceOptions: ServiceOption[] = [
  { id: 'cloud-architecture-devops', label: 'Cloud Hosting and Backup Setup' },
  { id: 'full-stack-web-apps', label: 'Business Websites and Online Portals' },
  { id: 'ai-intelligent-automation', label: 'AI Assistants and Task Automation' },
  { id: 'mobile-app-development', label: 'Mobile Apps for iPhone and Android' },
  { id: 'saas-product-engineering', label: 'Subscription Software for Your Customers' },
  { id: 'custom-enterprise-software', label: 'Custom Software for Daily Operations' },
  { id: 'ui-ux-design-systems', label: 'Website and App Design' },
  { id: 'technical-consulting-architecture', label: 'Software Review and Advice' },
  { id: 'enterprise-cloud-kubernetes-training', label: 'Team Training on Keeping Websites Online', training: true, description: 'Practice handling outages before they affect customers.' },
  { id: 'production-genai-llm-workshop', label: 'Team Training on Building AI Assistants', training: true, description: 'Teach your team to check the answers an AI gives.' },
  { id: 'distributed-systems-bootcamp', label: 'Team Training on Linking Business Systems', training: true, description: 'Keep orders moving when connected systems fail.' },
];

export function serviceOptionsFor(services?: ServiceEntity[]): ServiceOption[] {
  if (services === undefined) return defaultServiceOptions;
  return services.map((service) => ({
    id: service.slug || service.id,
    label: service.name,
    training: service.category === 'training',
    description: service.shortDescription || service.tagline,
  }));
}

export const additionalTrainingOptions = [
  {
    id: 'cloud-architecture-devops',
    label: 'Protecting access to online services',
    description: 'Practice choosing who can change your systems and checking for mistakes before an update.',
  },
  {
    id: 'technical-consulting-architecture',
    label: 'Training tailored to your team',
    description: 'Tell us which task your team wants to learn or which problem you want to practice solving.',
  },
];
