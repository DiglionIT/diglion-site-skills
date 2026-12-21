export const inicioCopy = {
  kicker: 'Curadoria Diglion para o Claude',
  title: 'O que você vai fazer?',
  lead: 'Escolha uma tarefa e leve o que instalar, explicado em linguagem simples, com o link e o comando prontos.',
  searchPlaceholder: 'Buscar por nome, tarefa ou apelido',
  searchHint: 'Aperte',
  searchHintEnd: 'para buscar de qualquer página.',
  categories: {
    title: 'Escolha pela tarefa',
    label: 'Categorias',
    items: (total: number) => (total === 1 ? '1 item' : `${total} itens`),
  },
  kits: {
    title: 'Ou leve um kit pronto',
    lead: 'Um pacote em ordem de uso para o que você vai fazer agora.',
    items: (total: number) => (total === 1 ? '1 item' : `${total} itens`),
    all: 'Ver todos os kits',
  },
  claude: {
    label: 'Conector para o Claude',
    title: 'Deixe o seu Claude escolher',
    text: 'Conte o seu projeto ao Claude. Ele consulta o catálogo, pergunta o que falta e devolve a lista com o motivo de cada item.',
    action: 'Conectar ao Claude',
    steps: [
      { title: 'Conecte uma vez', text: 'Um comando ou um clique. Sem conta e sem chave.' },
      { title: 'Conte o projeto', text: 'Fale do que vai fazer, como falaria com um colega.' },
      { title: 'Receba a lista', text: 'Cada item com o motivo e o comando para instalar.' },
    ],
  },
  error: {
    title: 'Não conseguimos carregar o catálogo agora',
    text: 'Tente de novo em instantes.',
    retry: 'Tentar de novo',
  },
  loading: 'Carregando o catálogo',
  notFound: {
    title: 'Não achamos essa página',
    text: 'O endereço pode ter mudado ou o item saiu do catálogo. Busque pelo nome ou volte para as categorias.',
    action: 'Voltar ao início',
  },
} as const;
