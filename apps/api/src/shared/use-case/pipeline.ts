import type { z } from 'zod';
import type { RequestContext } from '../context.js';
import { Forbidden, isAppError } from '../errors/index.js';
import { fromZodError } from '../errors/zod.js';

export interface UseCaseLogger {
  info(fields: Record<string, unknown>, message: string): void;
  warn(fields: Record<string, unknown>, message: string): void;
  error(fields: Record<string, unknown>, message: string): void;
}

export interface AuthorizeArgs<TInput> {
  input: TInput;
  ctx: RequestContext;
}

export interface UseCaseDefinition<TSchema extends z.ZodType, TOutput> {
  name: string;
  kind: 'command' | 'query';
  schema: TSchema;
  authorize?: (args: AuthorizeArgs<z.output<TSchema>>) => boolean | Promise<boolean>;
  handler(args: { input: z.output<TSchema>; ctx: RequestContext }): Promise<TOutput>;
}

export interface PipelineDeps {
  logger: UseCaseLogger;
  now?: () => number;
}

export interface BoundUseCase<TOutput> {
  readonly name: string;
  readonly kind: 'command' | 'query';
  execute(rawInput: unknown, ctx: RequestContext): Promise<TOutput>;
}

export interface UseCase<TOutput> {
  readonly name: string;
  readonly kind: 'command' | 'query';
  bind(deps: PipelineDeps): BoundUseCase<TOutput>;
}

export function defineUseCase<TSchema extends z.ZodType, TOutput>(
  definition: UseCaseDefinition<TSchema, TOutput>,
): UseCase<TOutput> {
  if (definition.name.trim() === '') {
    throw new Error('defineUseCase: o nome é obrigatório');
  }
  return {
    name: definition.name,
    kind: definition.kind,
    bind: (deps) => bindUseCase(definition, deps),
  };
}

function bindUseCase<TSchema extends z.ZodType, TOutput>(
  definition: UseCaseDefinition<TSchema, TOutput>,
  deps: PipelineDeps,
): BoundUseCase<TOutput> {
  const clock = deps.now ?? (() => performance.now());

  const log = (
    level: 'info' | 'warn' | 'error',
    fields: Record<string, unknown>,
    message: string,
  ): void => {
    try {
      deps.logger[level](fields, message);
    } catch {
      // Falha do logger nunca derruba nem mascara o fluxo do caso de uso.
    }
  };

  return {
    name: definition.name,
    kind: definition.kind,
    async execute(rawInput, ctx) {
      const startedAt = clock();
      const base = { useCase: definition.name, requestId: ctx.requestId };
      const elapsed = (): number => Math.round(clock() - startedAt);
      log('info', base, 'use_case.start');
      try {
        const parsed = definition.schema.safeParse(rawInput);
        if (!parsed.success) throw fromZodError(parsed.error);
        const input = parsed.data as z.output<TSchema>;
        if (definition.authorize !== undefined && !(await definition.authorize({ input, ctx }))) {
          throw new Forbidden();
        }
        const output = await definition.handler({ input, ctx });
        log('info', { ...base, durationMs: elapsed() }, 'use_case.ok');
        return output;
      } catch (error) {
        if (isAppError(error)) {
          log(
            error.status < 500 ? 'warn' : 'error',
            { ...base, durationMs: elapsed(), errorCode: error.code, status: error.status },
            'use_case.error',
          );
        } else {
          log('error', { ...base, durationMs: elapsed(), err: error }, 'use_case.error');
        }
        throw error;
      }
    },
  };
}
