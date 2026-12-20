import { isIP } from 'node:net';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';

const emptyToUndefined = (value: unknown): unknown => (value === '' ? undefined : value);
const required = <T extends z.ZodType>(schema: T) => z.preprocess(emptyToUndefined, schema);

export const DEFAULT_CONTEUDO_DIR = fileURLToPath(new URL('../../../../conteudo', import.meta.url));
export const DEFAULT_TRUST_PROXY = 'loopback,linklocal,uniquelocal';
const TRUST_PROXY_NAMES = new Set(['loopback', 'linklocal', 'uniquelocal']);

function isTrustProxyEntry(entry: string): boolean {
  if (TRUST_PROXY_NAMES.has(entry)) return true;
  const [address = '', prefix, ...rest] = entry.split('/');
  const version = isIP(address);
  if (version === 0 || rest.length > 0) return false;
  if (prefix === undefined) return true;
  const max = version === 4 ? 32 : 128;
  return /^\d{1,3}$/.test(prefix) && Number(prefix) <= max;
}

function isValidTrustProxy(value: string): boolean {
  if (value === 'false') return true;
  return value
    .split(',')
    .map((entry) => entry.trim())
    .every((entry) => entry !== '' && isTrustProxyEntry(entry));
}

const configSchema = z.object({
  NODE_ENV: required(z.enum(['development', 'test', 'production'])),
  PORT: z.preprocess(emptyToUndefined, z.coerce.number().int().min(1).max(65535).default(8080)),
  LOG_LEVEL: z.preprocess(
    emptyToUndefined,
    z.enum(['trace', 'debug', 'info', 'warn', 'error', 'fatal']).default('info'),
  ),
  TRUST_PROXY: z.preprocess(
    emptyToUndefined,
    z.string().trim().default(DEFAULT_TRUST_PROXY).refine(isValidTrustProxy),
  ),
  CONTEUDO_DIR: z.preprocess(
    emptyToUndefined,
    z.string().trim().min(1).default(DEFAULT_CONTEUDO_DIR),
  ),
  RATE_LIMIT_MAX: z.preprocess(emptyToUndefined, z.coerce.number().int().min(1).default(120)),
  MCP_RATE_LIMIT_MAX: z.preprocess(emptyToUndefined, z.coerce.number().int().min(1).default(60)),
});

export type Config = z.infer<typeof configSchema>;

export interface ConfigIssue {
  readonly name: string;
  readonly reason: string;
}

export class ConfigError extends Error {
  readonly issues: readonly ConfigIssue[];

  constructor(issues: readonly ConfigIssue[]) {
    const lines = issues.map((issue) => `- ${issue.name}: ${issue.reason}`);
    super(`Configuração inválida (${issues.length}):\n${lines.join('\n')}`);
    this.name = 'ConfigError';
    this.issues = issues;
  }
}

function reasonFor(issue: z.core.$ZodIssue, received: unknown): string {
  if (received === undefined || received === '') return 'ausente';
  switch (issue.code) {
    case 'too_small':
      return 'abaixo do mínimo permitido';
    case 'too_big':
      return 'acima do máximo permitido';
    case 'invalid_format':
      return 'formato inválido';
    case 'invalid_value':
      return 'valor fora das opções permitidas';
    case 'invalid_type':
      return 'tipo inválido';
    default:
      return 'inválido';
  }
}

export function loadConfig(env: Readonly<Record<string, string | undefined>>): Config {
  const result = configSchema.safeParse(env);
  if (result.success) return result.data;
  const issues = new Map<string, ConfigIssue>();
  for (const issue of result.error.issues) {
    const name = String(issue.path[0] ?? 'config');
    if (!issues.has(name)) issues.set(name, { name, reason: reasonFor(issue, env[name]) });
  }
  throw new ConfigError([...issues.values()]);
}
