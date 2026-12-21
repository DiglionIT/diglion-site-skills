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
  kitLabel: 'Kit',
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

export const meuKitCopy = {
  title: 'Meu kit',
  lead: 'O que você guardou fica neste navegador. Sem conta, sem cadastro.',
  save: 'Guardar',
  saved: 'Guardado',
  remove: 'Tirar',
  removeNamed: (nome: string) => `Tirar ${nome} do Meu kit`,
  list: 'Itens guardados',
  installAll: 'Instalar tudo',
  copiedAll: 'Comandos copiados',
  copyPrompt: 'Copiar o prompt para o Claude',
  clear: 'Esvaziar o Meu kit',
  count: (total: number) => (total === 1 ? '1 item guardado' : `${total} itens guardados`),
  loading: 'Carregando o seu kit',
  error: 'Não deu para carregar o seu kit agora. Tente de novo em instantes.',
  retry: 'Tentar de novo',
  empty: {
    title: 'Você ainda não guardou nada',
    text: 'Guarde itens nas categorias ou leve um kit pronto inteiro.',
    categories: 'Ver as categorias',
    kits: 'Ver os kits prontos',
  },
  noCommand: 'Itens sem comando ficam de fora do "Instalar tudo". Abra a página de cada um.',
  promptHint: 'O prompt leva a lista inteira para o Claude instalar um item de cada vez.',
} as const;
