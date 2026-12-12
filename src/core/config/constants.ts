export const APP_CONFIG = {
  name: 'Veyroo Tech',
  tagline: 'Engineering Digital Mastery',
  version: '1.0.0',
  defaultLocale: 'en',
  supportEmail: 'hello@veyrootech.com',
} as const;

export const STORAGE_KEYS = {
  auth: 'veyroo_auth_session',
  ui: 'veyroo_ui_state',
  theme: 'veyroo_theme',
  locale: 'veyroo_locale',
  consent: 'veyroo_cookie_consent',
  assistant: 'veyroo_assistant_state',
} as const;

export const PAGINATION_DEFAULTS = {
  defaultPage: 1,
  defaultLimit: 10,
  pageSizeOptions: [10, 20, 50, 100] as const,
} as const;

export const QUERY_CONFIG = {
  defaultStaleTime: 5 * 60 * 1000, // 5 minutes
  defaultGcTime: 10 * 60 * 1000,   // 10 minutes
  defaultRetryCount: 1,
} as const;

export const NETWORK_CONFIG = {
  timeoutMs: 30000,
  maxRetries: 1,
} as const;
