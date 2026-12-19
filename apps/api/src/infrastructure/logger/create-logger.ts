import { pino } from 'pino';
import type { DestinationStream, Logger as PinoLogger } from 'pino';
import type { Config } from '../../shared/config.js';

export const REDACTED = '[REDACTED]';
export const TRUNCATED = '[Truncated]';
const DEFAULT_SERVICE = 'skills-api';
const MAX_DEPTH = 6;

const SENSITIVE_NAMES = ['authorization', 'password', 'RESEND_API_KEY'] as const;

const REDACT_PATHS: string[] = [
  ...SENSITIVE_NAMES.flatMap((name) => [name, `*.${name}`]),
  'req.headers.authorization',
  'req.headers.cookie',
  'headers.authorization',
  'headers.cookie',
];

const SENSITIVE_KEY =
  /token|api[-_]?key|secret|passw(?:or)?d|authorization|cookie|jwt|bearer|credential/i;
const SENSITIVE_KEY_SUFFIX = /_KEY$/;
const ALLOWED_KEY = /^(?:(?:input|output|max|total)[-_]?tokens|tokens[-_]?(?:in|out|used|count))$/i;

function isSensitiveKey(key: string): boolean {
  if (ALLOWED_KEY.test(key)) return false;
  return SENSITIVE_KEY_SUFFIX.test(key) || SENSITIVE_KEY.test(key);
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null) return false;
  const prototype: unknown = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

function scrub(value: unknown, depth: number): unknown {
  if (!Array.isArray(value) && !isPlainObject(value)) return value;
  if (depth > MAX_DEPTH) return TRUNCATED;
  if (Array.isArray(value)) return value.map((item: unknown) => scrub(item, depth + 1));
  const copy: Record<string, unknown> = {};
  for (const [key, item] of Object.entries(value)) {
    copy[key] = isSensitiveKey(key) ? REDACTED : scrub(item, depth + 1);
  }
  return copy;
}

export function createLogger(
  config: Pick<Config, 'LOG_LEVEL'>,
  destination?: DestinationStream,
): PinoLogger {
  const options = {
    level: config.LOG_LEVEL,
    base: { service: DEFAULT_SERVICE },
    timestamp: pino.stdTimeFunctions.isoTime,
    redact: { paths: REDACT_PATHS, censor: REDACTED },
    formatters: {
      level: (label: string) => ({ level: label }),
      log: (object: Record<string, unknown>) => scrub(object, 0) as Record<string, unknown>,
    },
  };
  return destination === undefined ? pino(options) : pino(options, destination);
}
