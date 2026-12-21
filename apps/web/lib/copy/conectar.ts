export const conectarCopy = {
  kicker: 'Conector para o Claude',
  title: 'Conectar ao Claude',
  lead: 'Deixe o seu Claude consultar o catálogo e montar a lista do que instalar para o seu projeto, com o motivo de cada item.',
  connector: {
    title: 'Instale o conector',
    text: 'Um comando e o Claude passa a consultar o catálogo da Diglion sozinho.',
    copy: 'Copiar o comando',
    copied: 'Comando copiado',
  },
  steps: {
    title: 'Passo a passo',
    code: {
      name: 'Claude Code',
      items: [
        'Abra o terminal na pasta do seu projeto.',
        'Cole o comando acima e aperte Enter.',
        'Abra o Claude Code e peça: "me ajude a escolher o que instalar para o meu projeto".',
      ],
    },
    desktop: {
      name: 'Claude Desktop',
      items: [
        'Abra Configurações e entre em Conectores.',
        'Escolha Adicionar conector personalizado.',
        'Cole o endereço do conector e salve.',
        'Abra uma conversa nova e descreva o seu projeto.',
      ],
    },
    web: {
      name: 'claude.ai',
      items: [
        'Abra Configurações e entre em Conectores.',
        'Escolha Adicionar conector personalizado.',
        'Cole o endereço do conector e salve.',
        'Abra uma conversa nova e descreva o seu projeto.',
      ],
    },
    address: 'Endereço do conector',
  },
  example: {
    title: 'Como a conversa fica',
    label: 'Conversa de exemplo',
    person: 'Você',
    claude: 'Claude',
    lines: [
      {
        quem: 'pessoa',
        texto: 'Vou criar a landing page de uma clínica. O que eu instalo?',
      },
      {
        quem: 'claude',
        texto:
          'Consultei o catálogo da Diglion. Para um site, o kit "Vou criar um site" serve. Antes, uma dúvida: você já tem alguma dessas skills instaladas?',
      },
      { quem: 'pessoa', texto: 'Só o Playwright.' },
      {
        quem: 'claude',
        texto:
          'Então, em ordem: Frontend Design para dar acabamento de produto, Taste Skill para a direção de arte, Design Extract para copiar o sistema de um site de referência e Impeccable para revisar antes de entregar. Aqui estão os comandos.',
      },
    ],
  },
  prompt: {
    title: 'Prefere não instalar nada?',
    text: 'Cole este prompt em qualquer conversa com o Claude. Ele lê o catálogo pelo link e te faz as perguntas antes de recomendar.',
    copy: 'Copiar o prompt',
    copied: 'Prompt copiado',
  },
} as const;
