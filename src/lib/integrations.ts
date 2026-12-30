import { getCollection, type CollectionEntry } from 'astro:content';

export type Integration = CollectionEntry<'integrations'>;

export const integrationPath = (id: string): string => `/integrations/${id}`;

/** Every integration, in the order of the list. */
export async function allIntegrations(): Promise<Integration[]> {
  return (await getCollection('integrations')).sort((a, b) => a.data.order - b.data.order);
}
