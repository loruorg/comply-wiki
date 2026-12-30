import type { APIRoute, GetStaticPaths } from 'astro';
import { renderOg } from '@/lib/og';
import { allIntegrations, integrationPath, type Integration } from '@/lib/integrations';
import { SITE } from '@/lib/site';

export const getStaticPaths: GetStaticPaths = async () => (await allIntegrations()).map((entry) => ({ params: { slug: entry.id }, props: { entry } }));

export const GET: APIRoute = async ({ props }) => {
  const { id, data } = props.entry as Integration;
  const png = await renderOg({
    kind: 'page',
    title: data.title,
    subtitle: data.summary,
    foot: 'Free · no account',
    url: `${SITE.url.replace(/^https?:\/\//, '')}${integrationPath(id)}`,
  });
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
