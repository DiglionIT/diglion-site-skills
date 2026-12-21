import {
  PERGUNTA_DA_LINGUAGEM,
  PERGUNTA_DE_CONTEUDO_OU_CODIGO,
  PERGUNTA_DO_TIPO,
} from '../../src/modules/catalogo/domain/recomendacao.js';

export interface CasoDeRecomendacao {
  readonly nome: string;
  readonly projeto: string;
  readonly jaTenho?: readonly string[];
  readonly itens: readonly string[];
  readonly perguntas: readonly string[];
}

const KIT_DE_SITE = [
  'frontend-design',
  'taste-skill',
  'design-extract',
  'gsap-skills',
  'impeccable',
  'playwright',
];
const KIT_DE_CONTEUDO = [
  'claude-video',
  'kit-video',
  'videoediting',
  'hyperframes',
  'humanizer',
  'canva',
];
const KIT_DE_SISTEMA = [
  'tlc-spec-driven',
  'superpowers',
  'playwright',
  'semgrep-skills',
  'supabase',
  'sentry',
];

export const CASOS_DE_RECOMENDACAO: readonly CasoDeRecomendacao[] = [
  {
    nome: 'site de clínica',
    projeto: 'Vou fazer um site para uma clínica',
    itens: KIT_DE_SITE,
    perguntas: [],
  },
  {
    nome: 'site de clínica sem o que a pessoa já tem',
    projeto: 'Vou fazer um site para uma clínica',
    jaTenho: ['playwright'],
    itens: KIT_DE_SITE.filter((id) => id !== 'playwright'),
    perguntas: [],
  },
  {
    nome: 'reels para o Instagram, que também fala de loja',
    projeto: 'Quero gravar reels e posts para o Instagram da minha loja',
    itens: [...KIT_DE_CONTEUDO, ...KIT_DE_SITE],
    perguntas: [PERGUNTA_DE_CONTEUDO_OU_CODIGO],
  },
  {
    nome: 'legendas para vídeos do YouTube',
    projeto: 'Preciso de legendas para os vídeos do YouTube',
    itens: [...KIT_DE_CONTEUDO, 'awesome-opus-videos'],
    perguntas: [],
  },
  {
    nome: 'sistema novo sem dizer a linguagem',
    projeto: 'Vou começar um sistema novo',
    itens: KIT_DE_SISTEMA,
    perguntas: [PERGUNTA_DA_LINGUAGEM],
  },
  {
    nome: 'sistema novo dizendo a linguagem',
    projeto: 'Vou começar um sistema novo em TypeScript',
    itens: ['biome', ...KIT_DE_SISTEMA],
    perguntas: [],
  },
  {
    nome: 'ideia de negócio',
    projeto: 'Tenho uma ideia de negócio e quero validar com concorrentes',
    itens: ['roast-room', 'open-seo', 'deck-gallery'],
    perguntas: [],
  },
  {
    nome: 'automação',
    projeto: 'Quero automatizar a agenda e as rotinas do Claude',
    itens: ['rotinas', 'claude-github-action', 'n8n-mcp', 'openclaw', 'codeburn'],
    perguntas: [],
  },
  {
    nome: 'teste de invasão, com o item específico na frente',
    projeto: 'Quero fazer pentest no meu app',
    itens: ['strix', ...KIT_DE_SISTEMA],
    perguntas: [PERGUNTA_DA_LINGUAGEM],
  },
  {
    nome: 'descrição vaga',
    projeto: 'preciso de ajuda',
    itens: [],
    perguntas: [PERGUNTA_DO_TIPO],
  },
];
