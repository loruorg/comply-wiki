import type { APIRoute } from 'astro';
import { calendar } from '@/lib/calendar';
import { BOOK_DATES } from '@/lib/timeline';
import { SITE } from '@/lib/site';

/** Every date in the book as a calendar feed. */
export const GET: APIRoute = () => calendar(BOOK_DATES, `${SITE.name} compliance dates`, 'Dates from every framework page on comply.wiki');
