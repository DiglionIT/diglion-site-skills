export const inicioCopy = {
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
  },
  community: {
    label: 'Comunidade',
    title: 'Dúvidas e sugestões na Comunidade Diglion',
    text: 'Instalou e travou, ou conhece algo que deveria estar aqui? A conversa acontece no grupo da Diglion.',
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
