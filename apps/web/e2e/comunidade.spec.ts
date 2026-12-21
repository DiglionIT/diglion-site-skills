import { expect, test, type Page } from '@playwright/test';

const GRUPO = 'https://chat.whatsapp.com/convite-de-teste';
const SEM_COMUNIDADE = 'http://127.0.0.1:3101';

async function abrir(page: Page, caminho: string, tema: 'dark' | 'light' = 'dark') {
  await page.addInitScript((valor) => {
    if (window.localStorage.getItem('theme') === null) window.localStorage.setItem('theme', valor);
  }, tema);
  await page.goto(caminho);
  await expect(page.locator('html')).toHaveAttribute('data-theme', tema);
}

const botoes = (page: Page) => page.getByRole('link', { name: /Entrar na Comunidade/ });

async function abrirBuscaSemResultado(page: Page) {
  await page.getByRole('banner').getByRole('button', { name: 'Buscar' }).click();
  await page.getByRole('combobox').fill('zzzzqq');
}

test.describe('com o link do grupo preenchido', () => {
  test('a página inicial mostra "We are Shapers. We are Diglion." com o botão', async ({ page }) => {
    await abrir(page, '/');
    const bloco = page.locator('#comunidade');
    await expect(bloco.getByRole('heading', { name: 'We are Shapers. We are Diglion.' })).toBeVisible();
    await expect(bloco.getByRole('link', { name: /Entrar na Comunidade/ })).toHaveAttribute(
      'href',
      GRUPO,
    );
  });

  test('o rodapé tem o botão', async ({ page }) => {
    await abrir(page, '/kits');
    const rodape = page.getByRole('contentinfo');
    await expect(rodape.getByRole('link', { name: /Entrar na Comunidade/ })).toHaveAttribute(
      'href',
      GRUPO,
    );
  });

  test('a página do item tem a caixa "Ficou com dúvida?"', async ({ page }) => {
    await abrir(page, '/itens/impeccable');
    const caixa = page.getByRole('complementary', { name: 'Ficou com dúvida? Pergunte no grupo' });
    await expect(caixa.getByRole('link', { name: /Entrar na Comunidade/ })).toHaveAttribute(
      'href',
      GRUPO,
    );
  });

  test('o Meu kit tem a caixa "Instalou? Mostre no grupo"', async ({ page }) => {
    await abrir(page, '/meu-kit');
    const caixa = page.getByRole('complementary', { name: 'Instalou? Mostre no grupo' });
    await expect(caixa.getByRole('link', { name: /Entrar na Comunidade/ })).toHaveAttribute(
      'href',
      GRUPO,
    );
  });

  test('a busca sem resultado convida a sugerir na comunidade', async ({ page }) => {
    await abrir(page, '/');
    await abrirBuscaSemResultado(page);
    const convite = page.getByRole('option', { name: /Conhece uma skill boa que não está aqui/ });
    await expect(convite).toBeVisible();
    await expect(convite).toContainText('Sugira na comunidade');
    const [nova] = await Promise.all([page.context().waitForEvent('page'), convite.click()]);
    expect(nova.url()).toContain('chat.whatsapp.com');
    await nova.close();
  });

  test('"Comunidade" no menu leva à seção da página inicial', async ({ page, isMobile }) => {
    await abrir(page, '/kits');
    const menu = page.getByRole('navigation', { name: 'Menu principal' });
    if (isMobile) {
      await expect(async () => {
        await page.getByRole('button', { name: 'Abrir o menu' }).click();
        await expect(menu).toBeVisible({ timeout: 500 });
      }).toPass();
    }
    await menu.getByRole('link', { name: 'Comunidade' }).click();
    await expect(page).toHaveURL(/\/#comunidade$/);
    await expect(page.locator('#comunidade')).toBeInViewport();
  });

  test('o botão é legível nos dois temas', async ({ page }) => {
    for (const tema of ['dark', 'light'] as const) {
      await page.addInitScript((valor) => window.localStorage.setItem('theme', valor), tema);
      await page.goto('/');
      await expect(page.locator('html')).toHaveAttribute('data-theme', tema);
      await expect(botoes(page).first()).toBeVisible();
    }
  });
});

test.describe('sem o link do grupo', () => {
  test.use({ baseURL: SEM_COMUNIDADE });

  for (const caminho of ['/', '/kits', '/itens/impeccable', '/meu-kit']) {
    test(`nenhum botão aparece e nada quebra em ${caminho}`, async ({ page }) => {
      const erros: string[] = [];
      page.on('pageerror', (erro) => erros.push(erro.message));
      await abrir(page, caminho);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await expect(botoes(page)).toHaveCount(0);
      await expect(page.getByRole('complementary', { name: /grupo/ })).toHaveCount(0);
      expect(erros).toEqual([]);
    });
  }

  test('a seção da comunidade continua na página inicial, sem botão', async ({ page }) => {
    await abrir(page, '/');
    await expect(page.locator('#comunidade')).toBeVisible();
  });

  test('a busca sem resultado não mostra o convite', async ({ page }) => {
    await abrir(page, '/');
    await abrirBuscaSemResultado(page);
    await expect(page.getByRole('combobox')).toHaveValue('zzzzqq');
    await expect(
      page.locator('p', { hasText: 'Nada encontrado para "zzzzqq".' }).first(),
    ).toBeVisible();
    await expect(page.getByText('Conhece uma skill boa que não está aqui')).toHaveCount(0);
  });
});
