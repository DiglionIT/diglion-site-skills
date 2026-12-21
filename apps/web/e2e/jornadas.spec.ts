import { fileURLToPath } from 'node:url';
import { expect, test, type APIRequestContext, type Page, type TestInfo } from '@playwright/test';

const API = process.env['JORNADAS_API'] ?? 'http://127.0.0.1:4200';
const GRUPO = 'https://chat.whatsapp.com/convite-de-teste';
const FOTOS = fileURLToPath(new URL('../../../docs/lancamento/', import.meta.url));
const TEMAS = ['dark', 'light'] as const;
type Tema = (typeof TEMAS)[number];

async function abrir(page: Page, caminho: string, tema: Tema) {
  await page.addInitScript((valor) => {
    if (window.localStorage.getItem('theme') === null) window.localStorage.setItem('theme', valor);
  }, tema);
  await page.goto(caminho);
  await expect(page.locator('html')).toHaveAttribute('data-theme', tema);
}

async function foto(page: Page, jornada: string, tema: Tema, info: TestInfo) {
  await page.screenshot({ path: `${FOTOS}${jornada}-${info.project.name}-${tema}.png` });
}

async function semRolagemLateral(page: Page) {
  const sobra = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(sobra).toBeLessThanOrEqual(0);
}

async function chamarMcp(request: APIRequestContext, metodo: string, params: object) {
  const resposta = await request.post(`${API}/mcp`, {
    headers: { accept: 'application/json, text/event-stream' },
    data: { jsonrpc: '2.0', id: 1, method: metodo, params },
  });
  expect(resposta.status()).toBe(200);
  const texto = await resposta.text();
  const linha = texto.split('\n').find((trecho) => trecho.startsWith('data:'));
  return JSON.parse(linha === undefined ? texto : linha.slice(5)) as {
    result?: Record<string, unknown>;
  };
}

for (const tema of TEMAS) {
  test.describe(`tema ${tema}`, () => {
    test('categoria: da lista ao item', async ({ page }, info) => {
      await abrir(page, '/categorias/design', tema);
      await expect(page.getByRole('heading', { level: 1, name: 'Design e telas' })).toBeVisible();
      const itens = page.getByRole('list', { name: 'Itens da categoria' }).locator('> li');
      expect(await itens.count()).toBeGreaterThan(0);
      await semRolagemLateral(page);
      await foto(page, 'categoria', tema, info);

      await itens.first().getByRole('link').first().click();
      await expect(page).toHaveURL(/\/itens\/[a-z0-9-]+$/);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    });

    test('busca: digitar, escolher e abrir o item', async ({ page }, info) => {
      await abrir(page, '/', tema);
      await page.getByRole('banner').getByRole('button', { name: 'Buscar' }).click();
      const janela = page.getByRole('dialog', { name: 'Buscar no catálogo' });
      await expect(janela).toBeVisible();
      await janela.getByRole('combobox').fill('impeccable');
      const opcao = janela.getByRole('option', { name: /Impeccable/ });
      await expect(opcao).toBeVisible();
      await foto(page, 'busca', tema, info);

      await opcao.click();
      await expect(page).toHaveURL(/\/itens\/impeccable$/);
      await expect(page.getByRole('heading', { level: 1, name: 'Impeccable' })).toBeVisible();
    });

    test('kit: abrir um kit pronto e ver os passos em ordem', async ({ page }, info) => {
      await abrir(page, '/kits', tema);
      await page.getByRole('link', { name: /Vou criar um site/ }).click();
      await expect(page).toHaveURL(/\/kits\/site$/);
      await expect(
        page.getByRole('heading', { level: 1, name: 'Vou criar um site' }),
      ).toBeVisible();
      const passos = page
        .getByRole('list', { name: 'Itens do kit, em ordem de uso' })
        .locator('> li');
      expect(await passos.count()).toBeGreaterThan(2);
      await expect(passos.first()).toContainText('01');
      await semRolagemLateral(page);
      await foto(page, 'kit', tema, info);
    });

    test('Claude escolhe: a página de conexão e o conector respondendo', async ({
      page,
      context,
      request,
    }, info) => {
      await context.grantPermissions(['clipboard-read', 'clipboard-write']);
      await abrir(page, '/conectar', tema);
      await expect(
        page.getByRole('heading', { level: 1, name: 'Conectar ao Claude' }),
      ).toBeVisible();
      await semRolagemLateral(page);
      await foto(page, 'claude-escolhe', tema, info);

      await expect(async () => {
        await page.getByRole('button', { name: 'Copiar o comando' }).click();
        await expect(page.getByRole('button', { name: 'Comando copiado' })).toBeVisible({
          timeout: 500,
        });
      }).toPass();
      const comando = await page.evaluate(() => navigator.clipboard.readText());
      expect(comando).toMatch(
        /^claude mcp add --transport http diglion-skills https:\/\/\S+\/mcp$/,
      );

      const llms = await request.get(`${API}/llms.txt`);
      expect((await llms.text()).startsWith('# Diglion Skills')).toBe(true);
      const catalogo = await request.get(`${API}/catalogo.json`);
      expect(catalogo.ok()).toBe(true);

      const ferramentas = await chamarMcp(request, 'tools/list', {});
      const nomes = (ferramentas.result?.['tools'] as { name: string }[]).map((f) => f.name);
      expect(nomes).toContain('recomendar');
      const recomendacao = await chamarMcp(request, 'tools/call', {
        name: 'recomendar',
        arguments: { projeto: 'vou fazer um site para uma clínica e postar reels' },
      });
      expect(JSON.stringify(recomendacao.result)).toContain('impeccable');
    });

    test('comunidade: o bloco, o botão e o atalho do menu', async ({ page, isMobile }, info) => {
      await abrir(page, '/kits', tema);
      const menu = page.getByRole('navigation', { name: 'Menu principal' });
      if (isMobile) {
        await expect(async () => {
          await page.getByRole('button', { name: 'Abrir o menu' }).click();
          await expect(menu).toBeVisible({ timeout: 500 });
        }).toPass();
      }
      await menu.getByRole('link', { name: 'Comunidade' }).click();
      await expect(page).toHaveURL(/\/#comunidade$/);

      const bloco = page.locator('#comunidade');
      await expect(bloco).toBeInViewport();
      await expect(bloco.getByRole('heading', { name: 'We are Shapers. We are Diglion.' })).toBeVisible();
      await expect(bloco.getByRole('link', { name: /Entrar na Comunidade/ })).toHaveAttribute(
        'href',
        GRUPO,
      );
      await foto(page, 'comunidade', tema, info);
    });
  });
}
