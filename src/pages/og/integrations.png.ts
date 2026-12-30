import type { APIRoute } from 'astro';
import { renderOg } from '@/lib/og';
import { allIntegrations } from '@/lib/integrations';
import { SITE } from '@/lib/site';

export const GET: APIRoute = async () => {
  const tools = (await allIntegrations()).map((i) => i.data.tool);
  const png = await renderOg({
    kind: 'page',
    title: 'Integrations',
    subtitle: 'The compliance checklists in the tools that your team already uses. Free, no account.',
    foot: `${tools.length} integrations`,
    url: `${SITE.url.replace(/^https?:\/\//, '')}/integrations`,
  });
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
