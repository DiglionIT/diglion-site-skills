import { expect, test, type Page } from '@playwright/test';

const CATEGORIAS = [
  ['Produzir conteúdo', 5],
  ['Programar com IA', 4],
  ['Design e telas', 6],
  ['Segurança e qualidade', 4],
  ['Automatizar tarefas', 3],
  ['Negócio e vendas', 2],
  ['Documentos e apresentações', 0],
  ['Colocar no ar e acompanhar', 1],
  ['Economia e produtividade', 1],
] as const;

const IDS = [
  'conteudo',
  'programacao',
  'design',
  'seguranca',
  'automacao',
  'negocios',
  'documentos',
  'noar',
  'economia',
];

async function abrir(page: Page, tema: 'dark' | 'light') {
  await page.addInitScript((valor) => {
    if (window.localStorage.getItem('theme') === null) window.localStorage.setItem('theme', valor);
  }, tema);
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', tema);
}

for (const tema of ['dark', 'light'] as const) {
  test.describe(`início, tema ${tema}`, () => {
    test('mostra a pergunta, a busca e as nove categorias com a contagem certa', async ({
      page,
    }) => {
      await abrir(page, tema);
      await expect(
        page.getByRole('heading', { level: 1, name: 'O que você vai fazer?' }),
      ).toBeVisible();
      await expect(page.getByRole('button', { name: /Buscar por nome/ })).toBeVisible();

      const cartoes = page.locator('#categorias ul > li');
      await expect(cartoes).toHaveCount(9);
      for (const [indice, [nome, total]] of CATEGORIAS.entries()) {
        const cartao = cartoes.nth(indice);
        await expect(cartao).toContainText(nome);
        await expect(cartao).toContainText(total === 1 ? '1 item' : `${total} itens`);
        await expect(cartao.getByRole('link')).toHaveAttribute(
          'href',
          `/categorias/${IDS[indice]}`,
        );
      }
    });

    test('mostra os kits e o bloco para deixar o Claude escolher', async ({ page }) => {
      await abrir(page, tema);
      const kits = page.getByRole('link', { name: /Vou criar um site/ });
      await expect(kits).toHaveAttribute('href', '/kits/site');
      await expect(kits).toContainText('5 itens');
      await expect(page.getByRole('link', { name: /Vou produzir conteúdo/ })).toHaveAttribute(
        'href',
        '/kits/conteudo',
      );
      await expect(
        page.getByRole('heading', { name: 'Deixe o seu Claude escolher' }),
      ).toBeVisible();
      await expect(page.getByRole('link', { name: 'Conectar ao Claude' }).last()).toHaveAttribute(
        'href',
        '/conectar',
      );
    });

    test('reserva o espaço da comunidade', async ({ page }) => {
      await abrir(page, tema);
      await expect(page.locator('#comunidade')).toBeVisible();
    });

    test('não rola para o lado', async ({ page }) => {
      await abrir(page, tema);
      const sobra = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(sobra).toBeLessThanOrEqual(0);
    });
  });
}

test('uma rota que não existe mostra a página "não achei", com a busca', async ({ page }) => {
  await page.goto('/nao-existe-nada-aqui');
  await expect(page.getByRole('heading', { name: 'Não achamos essa página' })).toBeVisible();
  await expect(page.getByRole('button', { name: /Buscar por nome/ })).toBeVisible();
});
