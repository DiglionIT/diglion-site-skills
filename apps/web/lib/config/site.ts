const ENDERECO_PADRAO = 'https://skills.diglion.com.br';

export const enderecoDoSite = new URL(process.env['SITE_URL'] ?? ENDERECO_PADRAO);
