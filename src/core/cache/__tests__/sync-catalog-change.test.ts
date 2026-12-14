import { QueryClient, QueryObserver } from '@tanstack/react-query';
import { describe, expect, it, vi } from 'vitest';
import { queryKeys } from '@/core/cache/query-keys.factory';
import type { ServiceEntity } from '@/domains/services/domain/entities/service.entity';
import { syncCatalogChange } from '@/core/cache/sync-catalog-change';

const keys = queryKeys.services;
const item: ServiceEntity = {
  id: 'svc-1',
  name: 'Review',
  slug: 'review',
  tagline: 'Get advice',
  description: 'Get advice',
  shortDescription: 'Review',
  category: 'consulting',
  status: 'active',
  isFeatured: true,
  startingPrice: 300,
  order: 1,
  technologies: [],
  deliverables: [],
  features: [],
};

describe('synchronizing service edits', () => {
  it('replaces old detail data and refreshes the active list once, dropping stale filtered results', async () => {
    const client = new QueryClient();
    client.setQueryData(keys.detail(item.slug), item);
    client.setQueryData(keys.byId(item.id), item);
    client.setQueryData(keys.list({ search: 'Review' }), { services: [item] });
    client.setQueryData(keys.featured(), [item]);
    const saved = { ...item, name: 'Audit', startingPrice: 0, isFeatured: false };
    const active = keys.list({}, true);
    const queryFn = vi.fn(async () => ({ services: [saved] }));
    const observer = new QueryObserver(client, {
      queryKey: active,
      queryFn,
      initialData: { services: [item] },
      staleTime: Infinity,
    });
    const unsubscribe = observer.subscribe(() => {});
    await syncCatalogChange(client, keys, item.id, saved, true);
    expect(queryFn).toHaveBeenCalledOnce();
    expect(client.getQueryData(active)).toEqual({ services: [saved] });
    expect(client.getQueryData(keys.detail(item.slug))).toEqual(saved);
    expect(client.getQueryData(keys.byId(item.id))).toEqual(saved);
    expect(client.getQueryData(keys.list({ search: 'Review' }))).toBeUndefined();
    expect(client.getQueryData(keys.featured())).toBeUndefined();
    unsubscribe();
    client.clear();
  });

  it('removes old slugs and never displays deleted or unpublished entries to visitors', async () => {
    const client = new QueryClient();
    const renamed = { ...item, slug: 'new-address' };
    client.setQueryData(keys.detail(item.slug), item);
    client.setQueryData(keys.byId(item.id), item);
    await syncCatalogChange(client, keys, item.id, renamed, true);
    expect(client.getQueryData(keys.detail(item.slug))).toBeUndefined();
    expect(client.getQueryData(keys.byId(item.id))).toEqual(renamed);
    client.setQueryData(keys.detail(renamed.slug), renamed);
    const draft: ServiceEntity = { ...renamed, status: 'draft' };
    await syncCatalogChange(client, keys, item.id, draft);
    expect(client.getQueryData(keys.detail(renamed.slug))).toBeUndefined();
    expect(client.getQueryData(keys.byId(item.id))).toMatchObject({ status: 'draft' });
    await syncCatalogChange(client, keys, item.id);
    expect(client.getQueryData(keys.byId(item.id))).toBeUndefined();
    client.clear();
  });
});
