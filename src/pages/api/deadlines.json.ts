import type { APIRoute } from 'astro';
import { deadlineData, json } from '@/lib/export';

export const GET: APIRoute = () => json(deadlineData());
