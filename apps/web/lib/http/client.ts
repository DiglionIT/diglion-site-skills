import createClient from 'openapi-fetch';
import type { paths } from '@skills/contract';

const DEFAULT_API_URL = 'http://localhost:8080';

export const api = createClient<paths>({
  baseUrl: process.env['API_BASE_URL'] ?? DEFAULT_API_URL,
});
