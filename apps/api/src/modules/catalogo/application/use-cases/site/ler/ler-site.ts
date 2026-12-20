import { z } from 'zod';
import { defineUseCase, type UseCase } from '../../../../../../shared/use-case/pipeline.js';
import type { FonteDoCatalogo } from '../../../portas/fonte-do-catalogo.js';

export interface SiteLido {
  readonly comunidade_url: string | null;
}

export function criarLerSite(deps: { fonte: FonteDoCatalogo }): UseCase<SiteLido> {
  return defineUseCase({
    name: 'ler-site',
    kind: 'query',
    schema: z.object({}),
    async handler() {
      const catalogo = await deps.fonte.carregar();
      return { comunidade_url: catalogo.site.comunidadeUrl };
    },
  });
}
