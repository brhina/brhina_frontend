import { API_ENDPOINTS } from '../api/endpoints';
import { env } from '../config/env';
import { consentStore } from '../consent/consent.store';

export interface AnalyticsEvent {
  eventType: string;
  eventName: string;
  properties?: Record<string, unknown>;
  timestamp?: string;
  path?: string;
  referrer?: string;
}

const VALID_BACKEND_EVENT_TYPES = new Set([
  'page_view',
  'cta_click',
  'lead_submit',
  'consultation_book',
  'newsletter_signup',
  'download',
  'blog_read',
  'service_view',
  'job_view',
  'job_apply',
]);

function normalizeEventType(raw: string): string {
  const lower = raw.trim().toLowerCase();
  if (VALID_BACKEND_EVENT_TYPES.has(lower)) return lower;
  return 'page_view';
}

export const analyticsTracker = {
  /**
   * Tracks an event by sending it to backend /analytics/track, strictly gated
   * on explicit user analytics consent.
   */
  async track(event: AnalyticsEvent): Promise<void> {
    try {
      const consent = consentStore.getState();
      if (!consent.analytics) {
        return;
      }

      const page =
        event.path || (typeof window !== 'undefined' ? window.location.pathname : '');
      const payload = {
        type: normalizeEventType(event.eventType),
        page,
        referrer:
          event.referrer || (typeof document !== 'undefined' ? document.referrer : undefined) || undefined,
        properties: {
          eventName: event.eventName,
          timestamp: event.timestamp || new Date().toISOString(),
          ...event.properties,
        },
      };

      const url = `${env.API_BASE_URL}/${API_ENDPOINTS.analytics.track}`;

      // Prefer navigator.sendBeacon when available for non-blocking telemetry
      if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
        const blob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
        const enqueued = navigator.sendBeacon(url, blob);
        if (enqueued) return;
      }

      await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        keepalive: true,
      });
    } catch {
      // Telemetry failures must never disrupt user experience
    }
  },

  /**
   * Convenience helper to track page views
   */
  trackPageView(pageName: string, properties?: Record<string, unknown>): Promise<void> {
    return this.track({
      eventType: 'page_view',
      eventName: pageName,
      path: pageName.startsWith('/') ? pageName : undefined,
      properties,
    });
  },
};
