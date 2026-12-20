import type { Custo, Tipo } from '@/lib/http/catalogo';

export const tipos: Readonly<Record<Tipo, string>> = {
  skill: 'Skill',
  repositorio: 'Repositório',
  mcp: 'Conector (MCP)',
  site: 'Site',
  ferramenta: 'Ferramenta',
};

export const custos: Readonly<Record<Custo, string>> = {
  gratis: 'Grátis',
  freemium: 'Tem plano grátis',
  pago: 'Pago',
};

export const itemCopy = {
  usamos: 'Usamos na Diglion',
  total: (total: number) => (total === 1 ? '1 item' : `${total} itens`),
};

export const categoriaCopy = {
  breadcrumb: 'Você está em',
  home: 'Início',
  filterBy: 'Filtrar',
  type: 'Tipo',
  cost: 'Custo',
  usamosFilter: 'Usamos na Diglion',
  clear: 'Limpar filtros',
  list: 'Itens da categoria',
  empty: {
    title: 'Ainda não temos itens aqui',
    text: 'Esta categoria está sendo conferida. Passe pelas outras ou sugira um item na comunidade.',
  },
  noMatch: {
    title: 'Nenhum item com esses filtros',
    text: 'Tire um filtro para ver mais.',
  },
} as const;

export const itemPagina = {
  breadcrumb: 'Você está em',
  home: 'Início',
  what: 'O que faz',
  when: 'Quando usar',
  install: 'Instalar',
  installHint: 'Copie e cole no terminal.',
  copy: 'Copiar',
  copied: 'Copiado',
  copyFailed: 'Não deu para copiar. Selecione o texto e copie.',
  open: {
    skill: 'Abrir repositório',
    repositorio: 'Abrir repositório',
    mcp: 'Abrir a página',
    site: 'Abrir o site',
    ferramenta: 'Abrir a página',
  },
  noCommand:
    'Este item não se instala por comando. Abra a página para seguir o passo a passo do autor.',
  fact: 'Ficha',
  type: 'Tipo',
  cost: 'Custo',
  categories: 'Categorias',
  checkedAt: 'Conferido em',
  combines: 'Combina com',
  inKits: 'Está nos kits',
} as const;

export const kitsCopy = {
  title: 'Kits prontos',
  lead: 'Pacotes em ordem de uso para o que você vai fazer agora.',
  breadcrumb: 'Você está em',
  home: 'Início',
  kits: 'Kits',
  stepsLabel: 'Itens do kit, em ordem de uso',
  saveAll: 'Guardar todos',
  savedAll: 'Guardado no Meu kit',
  copyInstall: 'Copiar a instalação',
  copiedInstall: 'Instalação copiada',
  semComando: (total: number) =>
    total === 1
      ? '1 item não se instala por comando. Abra a página dele.'
      : `${total} itens não se instalam por comando. Abra a página de cada um.`,
  openMyKit: 'Abrir o Meu kit',
  empty: 'Este kit ainda não tem itens.',
} as const;
