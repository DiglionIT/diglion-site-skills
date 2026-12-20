export const enderecoDoConector = 'https://skills.diglion.com.br/mcp';

export const comandoDoConector = `claude mcp add --transport http diglion-skills ${enderecoDoConector}`;

export const promptPronto = `Use o catálogo da Diglion em https://skills.diglion.com.br/llms.txt
(lista completa em /catalogo.json). Antes de recomendar, me pergunte:
o que eu vou construir, em que linguagem e o que eu já tenho instalado.
Depois me diga as skills, repositórios e conectores que servem, por que
cada um, e os comandos para instalar. Não recomende nada fora do catálogo.`;
