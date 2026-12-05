import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { newsletterApi } from '../newsletter.api';
import { NewsletterMapper } from '../newsletter.mapper';
import { NewsletterSubscriberStatus } from '../../domain/enums/newsletter-status.enum';

describe('newsletterApi response unwrapping', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it('unwraps ApiResponse envelope for subscribe and maps subscriber cleanly', async () => {
    const subscriberDto = {
      id: 'sub-1',
      email: 'lead@company.com',
      firstName: 'Jordan',
      source: 'home_page',
      tags: ['architecture'],
      isConfirmed: false,
      status: NewsletterSubscriberStatus.PENDING,
      createdAt: '2026-12-05T04:00:00.000Z',
    };

    globalThis.fetch = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          success: true,
          data: {
            message: 'Please check your email to confirm your subscription.',
            subscriber: subscriberDto,
          },
          timestamp: '2026-12-05T04:00:00.000Z',
          requestId: 'req-1',
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    const result = await newsletterApi.subscribe({
      email: 'lead@company.com',
      firstName: 'Jordan',
      source: 'home_page',
      tags: ['architecture'],
    });

    expect(result.message).toBe(
      'Please check your email to confirm your subscription.',
    );
    expect(result.subscriber.id).toBe('sub-1');
    const entity = NewsletterMapper.toEntity(result.subscriber);
    expect(entity.email).toBe('lead@company.com');
    expect(entity.status).toBe(NewsletterSubscriberStatus.PENDING);
  });

  it('unwraps ApiResponse envelope for confirm, unsubscribe, and delete', async () => {
    globalThis.fetch = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            success: true,
            data: {
              message: 'Subscription confirmed successfully.',
              subscriber: {
                id: 'sub-1',
                email: 'lead@company.com',
                source: 'home_page',
                tags: [],
                isConfirmed: true,
                status: NewsletterSubscriberStatus.ACTIVE,
              },
            },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            success: true,
            data: {
              success: true,
              message: 'Unsubscribed successfully.',
            },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            success: true,
            data: { success: true },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      );

    const confirmed = await newsletterApi.confirm('tok-123');
    expect(confirmed.message).toBe('Subscription confirmed successfully.');
    expect(confirmed.subscriber.isConfirmed).toBe(true);

    const unsubscribed = await newsletterApi.unsubscribe({
      email: 'lead@company.com',
    });
    expect(unsubscribed.message).toBe('Unsubscribed successfully.');

    const deleted = await newsletterApi.delete('sub-1');
    expect(deleted.success).toBe(true);
  });
});
