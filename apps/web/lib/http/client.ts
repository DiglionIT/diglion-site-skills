import createClient from 'openapi-fetch';
import type { paths } from '@skills/contract';

const DEFAULT_API_URL = 'http://localhost:8080';
export const SEGUNDOS_EM_CACHE = 300;

export const api = createClient<paths>({
  baseUrl: process.env['API_BASE_URL'] ?? DEFAULT_API_URL,
  fetch: (request) =>
    request.method === 'GET'
      ? fetch(request, { next: { revalidate: SEGUNDOS_EM_CACHE } })
      : fetch(request),
});
