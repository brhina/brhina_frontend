export const ServiceCategory = {
  CUSTOM_SOFTWARE: 'custom-software',
  SAAS: 'saas',
  WEB_APP: 'web-app',
  MOBILE: 'mobile',
  AI: 'ai',
  CLOUD: 'cloud',
  DESIGN: 'design',
  CONSULTING: 'consulting',
  MAINTENANCE: 'maintenance',
  TRAINING: 'training',
} as const;

export type ServiceCategory = (typeof ServiceCategory)[keyof typeof ServiceCategory];
export type ServiceCategoryType = ServiceCategory;

export const serviceCategoryLabels: Record<ServiceCategory, string> = {
  'custom-software': 'Business software',
  'web-app': 'Websites and portals',
  mobile: 'Mobile apps',
  design: 'Website and app design',
  saas: 'Subscription software',
  cloud: 'Hosting and backups',
  ai: 'AI and automation',
  consulting: 'Advice and reviews',
  maintenance: 'Ongoing support',
  training: 'Team training',
};
