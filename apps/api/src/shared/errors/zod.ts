import type { ZodError } from 'zod';
import type { FieldErrors } from './app-error.js';
import { Validation } from './http-errors.js';

export const ROOT_FIELD = '_root';

export const MAX_FIELDS = 50;
export const MAX_MESSAGES_PER_FIELD = 5;
export const MAX_FIELD_KEY_LENGTH = 100;

type IssueCode = ZodError['issues'][number]['code'];

export const DEFAULT_ISSUE_MESSAGES: Record<IssueCode, string> = {
  invalid_type: 'Valor inválido',
  too_small: 'Valor abaixo do mínimo',
  too_big: 'Valor acima do máximo',
  invalid_format: 'Formato inválido',
  not_multiple_of: 'Valor inválido',
  unrecognized_keys: 'Campo não reconhecido',
  invalid_union: 'Valor inválido',
  invalid_key: 'Valor inválido',
  invalid_element: 'Valor inválido',
  invalid_value: 'Valor inválido',
  custom: 'Valor inválido',
};

export function fromZodError(
  error: ZodError,
  messages: Partial<Record<IssueCode, string>> = {},
): Validation {
  const collected = new Map<string, string[]>();
  for (const issue of error.issues) {
    const key = (issue.path.length > 0 ? issue.path.map(String).join('.') : ROOT_FIELD).slice(
      0,
      MAX_FIELD_KEY_LENGTH,
    );

    let list = collected.get(key);
    if (list === undefined) {
      if (collected.size >= MAX_FIELDS) continue;
      list = [];
      collected.set(key, list);
    }
    if (list.length >= MAX_MESSAGES_PER_FIELD) continue;
    list.push(messages[issue.code] ?? DEFAULT_ISSUE_MESSAGES[issue.code]);
  }
  const fields: FieldErrors = Object.fromEntries(collected);
  return new Validation(fields, { cause: error });
}
