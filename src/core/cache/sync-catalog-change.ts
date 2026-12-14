import type { QueryClient } from '@tanstack/react-query';
import type { queryKeys } from './query-keys.factory';

type CatalogKeys = typeof queryKeys.services | typeof queryKeys.products;
type CatalogItem = { id: string; slug: string };

export async function syncCatalogChange(
  client: QueryClient,
  keys: CatalogKeys,
  id: string,
  saved?: CatalogItem,
  isPublic = false,
) {
  const lists = { queryKey: keys.lists() };
  const admin = { queryKey: keys.byId(id), exact: true };
  const published =
    saved && isPublic ? { queryKey: keys.detail(saved.slug), exact: true } : undefined;

  // Cancel older reads before publishing the response returned by the write.
  await Promise.all([
    client.cancelQueries(lists),
    client.cancelQueries(admin),
    published && client.cancelQueries(published),
  ]);

  // Active detail pages navigate away on rename, unpublish, or delete. They
  // release their query on unmount, avoiding a request to the obsolete URL.
  for (const [, item] of client.getQueriesData<CatalogItem>({ queryKey: keys.details() })) {
    if (item?.id === id && (!published || item.slug !== saved?.slug)) {
      client.removeQueries({ queryKey: keys.detail(item.slug), exact: true, type: 'inactive' });
    }
  }

  if (saved) {
    client.setQueriesData(admin, saved);
    if (published) client.setQueriesData(published, saved);
  } else {
    client.removeQueries(admin);
  }

  // Filter membership, ordering, and page counts may all have changed.
  client.removeQueries({ ...lists, type: 'inactive' });
  await client.invalidateQueries(lists);
}
