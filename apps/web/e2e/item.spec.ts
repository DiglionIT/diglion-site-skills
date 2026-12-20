import { expect, test, type Page } from '@playwright/test';

async function abrir(page: Page, caminho: string, tema: 'dark' | 'light' = 'dark') {
  await page.addInitScript((valor) => {
    if (window.localStorage.getItem('theme') === null) window.localStorage.setItem('theme', valor);
  }, tema);
  await page.goto(caminho);
  await expect(page.locator('html')).toHaveAttribute('data-theme', tema);
}

test.describe('item com comando de instalação', () => {
  test('mostra o que faz, quando usar, o comando e a ficha', async ({ page }) => {
    await abrir(page, '/itens/impeccable');
    await expect(page.getByRole('heading', { level: 1, name: 'Impeccable' })).toBeVisible();
    await expect(page.getByText('Usamos na Diglion').first()).toBeVisible();
    await expect(page.getByRole('heading', { name: 'O que faz' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Quando usar' })).toBeVisible();
    await expect(page.locator('code')).toHaveText('npx skills add pbakaus/impeccable');

    const ficha = page.getByRole('region', { name: 'Ficha' });
    await expect(ficha).toContainText('Skill');
    await expect(ficha).toContainText('Grátis');
    await expect(ficha).toContainText('Design e telas');
    await expect(ficha).toContainText(/\d{2}\/\d{2}\/\d{4}/);
    const abrirRepositorio = ficha.getByRole('link', { name: 'Abrir repositório' });
    await expect(abrirRepositorio).toHaveAttribute('href', 'https://github.com/pbakaus/impeccable');
    await expect(abrirRepositorio).toHaveAttribute('target', '_blank');
  });

  test('o Copiar copia o comando exato', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await abrir(page, '/itens/impeccable');
    await expect(async () => {
      await page.getByRole('button', { name: 'Copiar' }).click();
      await expect(page.getByRole('button', { name: 'Copiado' })).toBeVisible({ timeout: 500 });
    }).toPass();
    const copiado = await page.evaluate(() => navigator.clipboard.readText());
    expect(copiado).toBe('npx skills add pbakaus/impeccable');
  });

  test('mostra "combina com" e os kits em que o item está', async ({ page }) => {
    await abrir(page, '/itens/impeccable');
    const combina = page.getByRole('region', { name: 'Combina com' });
    await expect(combina.getByRole('link', { name: 'Taste Skill' })).toHaveAttribute(
      'href',
      '/itens/taste-skill',
    );
    const kits = page.getByRole('region', { name: 'Está nos kits' });
    await expect(kits.getByRole('link', { name: 'Vou criar um site' })).toHaveAttribute(
      'href',
      '/kits/site',
    );
  });

  test('o caminho de volta leva à categoria', async ({ page }) => {
    await abrir(page, '/itens/impeccable');
    await page
      .getByRole('navigation', { name: 'Você está em' })
      .getByRole('link', { name: 'Design e telas' })
      .click();
    await expect(page).toHaveURL(/\/categorias\/design$/);
  });
});

test('item sem comando mostra "Abrir repositório" e nenhum Copiar', async ({ page }) => {
  await abrir(page, '/itens/biome');
  await expect(page.getByRole('heading', { level: 1, name: /Biome/ })).toBeVisible();
  await expect(page.getByText(/não se instala por comando/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Copiar' })).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Abrir repositório' })).toBeVisible();
});

test('id que não existe mostra a página "não achei", com a busca', async ({ page }) => {
  await page.goto('/itens/nao-existe');
  await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute('content', 'noindex');
  await expect(page.getByRole('heading', { name: 'Não achamos essa página' })).toBeVisible();
  await expect(page.getByRole('button', { name: /Buscar por nome/ })).toBeVisible();
});

for (const tema of ['dark', 'light'] as const) {
  test(`não rola para o lado, tema ${tema}`, async ({ page }) => {
    await abrir(page, '/itens/impeccable', tema);
    const sobra = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(sobra).toBeLessThanOrEqual(0);
  });
}
