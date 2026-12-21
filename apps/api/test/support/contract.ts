import { readFileSync } from 'node:fs';
import Ajv2020Module from 'ajv/dist/2020.js';
import addFormatsModule from 'ajv-formats';
import { parse } from 'yaml';

const Ajv2020 = (Ajv2020Module as unknown as { default: typeof Ajv2020Module.default }).default;
const addFormats = (addFormatsModule as unknown as { default: typeof addFormatsModule.default })
  .default;

type Obj = Record<string, unknown>;
const isObj = (value: unknown): value is Obj =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const CONTRACT_URL = new URL('../../../../packages/contract/openapi.yaml', import.meta.url);
const DOC_ID = 'urn:skills:openapi';
const HTTP_METHODS = ['get', 'post', 'put', 'patch', 'delete'] as const;

export interface ContractOperation {
  readonly operationId: string;
  readonly method: string;
  readonly path: string;
  readonly statuses: readonly string[];
}

export interface ResponseUnderTest {
  readonly operationId: string;
  readonly status: number;
  readonly headers: Readonly<Record<string, unknown>>;
  readonly body: string;
}

export interface Contract {
  readonly operations: readonly ContractOperation[];
  validateResponse(input: ResponseUnderTest): string[];
}

export function toOpenApiPath(fastifyUrl: string): string {
  return fastifyUrl.replace(/:([A-Za-z0-9_]+)/g, '{$1}');
}

export const routeKey = (method: string, path: string): string => `${method.toUpperCase()} ${path}`;

const escapePointer = (segment: string): string => segment.replace(/~/g, '~0').replace(/\//g, '~1');
const unescapePointer = (segment: string): string =>
  segment.replace(/~1/g, '/').replace(/~0/g, '~');

function get(node: unknown, ...path: string[]): unknown {
  let current = node;
  for (const key of path) {
    if (!isObj(current)) return undefined;
    current = current[key];
  }
  return current;
}

export function loadContract(): Contract {
  const doc = parse(readFileSync(CONTRACT_URL, 'utf8')) as Obj;
  const paths = doc['paths'] as Obj;

  const operations: ContractOperation[] = [];
  for (const [path, item] of Object.entries(paths)) {
    for (const method of HTTP_METHODS) {
      const operation = get(item, method);
      if (!isObj(operation)) continue;
      operations.push({
        operationId: String(operation['operationId']),
        method: method.toUpperCase(),
        path,
        statuses: Object.keys(operation['responses'] as Obj),
      });
    }
  }

  const ajv = new Ajv2020({ strict: false, allErrors: true });
  addFormats(ajv);
  ajv.addSchema(doc, DOC_ID);

  function resolveResponse(operation: ContractOperation, status: string) {
    let pointer = `/paths/${escapePointer(operation.path)}/${operation.method.toLowerCase()}/responses/${status}`;
    const at = (p: string) => get(doc, ...p.split('/').slice(1).map(unescapePointer));
    let node = at(pointer);
    while (isObj(node) && typeof node['$ref'] === 'string') {
      pointer = node['$ref'].slice(1);
      node = at(pointer);
    }
    return { pointer, response: isObj(node) ? node : undefined };
  }

  function validateResponse(input: ResponseUnderTest): string[] {
    const operation = operations.find((op) => op.operationId === input.operationId);
    if (operation === undefined) return [`operação ${input.operationId} não existe no contrato`];
    const status = String(input.status);
    const { pointer, response } = resolveResponse(operation, status);
    if (response === undefined) {
      return [`${input.operationId}: o status ${status} não está declarado no contrato`];
    }

    const problems: string[] = [];

    const declaredHeaders = response['headers'];
    if (isObj(declaredHeaders)) {
      for (const [name, definition] of Object.entries(declaredHeaders)) {
        const value = input.headers[name.toLowerCase()];
        if (value === undefined) {
          if (isObj(definition) && definition['required'] === true) {
            problems.push(`${input.operationId} ${status}: header obrigatório "${name}" ausente`);
          }
          continue;
        }
        const schema = get(definition, 'schema');
        const coerced = isObj(schema) && schema['type'] === 'integer' ? Number(value) : value;
        const validate = ajv.compile(isObj(schema) ? schema : {});
        if (!validate(coerced)) {
          problems.push(
            `${input.operationId} ${status}: header "${name}" inválido (${String(value)})`,
          );
        }
      }
    }

    const content = response['content'];
    if (!isObj(content)) {
      if (input.body !== '') {
        problems.push(`${input.operationId} ${status}: o contrato não declara corpo`);
      }
      return problems;
    }

    const mediaType =
      String(input.headers['content-type'] ?? '')
        .split(';')[0]
        ?.trim() ?? '';
    const media = content[mediaType];
    if (!isObj(media)) {
      problems.push(
        `${input.operationId} ${status}: content-type "${mediaType}" não declarado (esperado: ${Object.keys(content).join(', ')})`,
      );
      return problems;
    }
    if (mediaType === 'text/plain' || mediaType === 'text/event-stream') return problems;
    let payload: unknown;
    try {
      payload = JSON.parse(input.body);
    } catch {
      return [...problems, `${input.operationId} ${status}: corpo não é JSON`];
    }
    const validate = ajv.compile({
      $ref: `${DOC_ID}#${pointer}/content/${escapePointer(mediaType)}/schema`,
    });
    if (!validate(payload)) {
      for (const error of validate.errors ?? []) {
        problems.push(
          `${input.operationId} ${status}: corpo inválido em "${error.instancePath || '/'}" (${error.message ?? 'erro'})`,
        );
      }
    }
    return problems;
  }

  return { operations, validateResponse };
}
