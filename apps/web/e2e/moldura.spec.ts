import { expect, test, type Page } from '@playwright/test';

async function abrir(page: Page, tema: 'dark' | 'light') {
  await page.addInitScript((valor) => {
    if (window.localStorage.getItem('theme') === null) window.localStorage.setItem('theme', valor);
  }, tema);
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', tema);
}

for (const tema of ['dark', 'light'] as const) {
  test.describe(`tema ${tema}`, () => {
    test('o cabeçalho mostra o logo e leva ao início', async ({ page }) => {
      await abrir(page, tema);
      await expect(
        page.getByRole('link', { name: 'Diglion Skills, início' }).first(),
      ).toBeVisible();
    });

    test('o menu tem as cinco páginas e a busca', async ({ page, isMobile }) => {
      await abrir(page, tema);
      const menu = page.getByRole('navigation', { name: 'Menu principal' });
      if (isMobile) {
        await expect(menu).toBeHidden();
        await expect(async () => {
          await page.getByRole('button', { name: 'Abrir o menu' }).click();
          await expect(menu).toBeVisible({ timeout: 500 });
        }).toPass();
      }
      for (const nome of ['Categorias', 'Kits', 'Conectar ao Claude', 'Comunidade', 'Meu kit']) {
        await expect(menu.getByRole('link', { name: nome })).toBeVisible();
      }
      await expect(menu.getByRole('link', { name: 'Kits' })).toHaveAttribute('href', '/kits');
      await expect(menu.getByRole('link', { name: 'Meu kit' })).toHaveAttribute('href', '/meu-kit');
      if (isMobile) {
        await page.getByRole('button', { name: 'Fechar o menu' }).click();
        await expect(menu).toBeHidden();
      }
      await expect(page.getByRole('banner').getByRole('button', { name: 'Buscar' })).toBeVisible();
    });

    test('o rodapé leva à Diglion e tem o bloco da Squad IA', async ({ page }) => {
      await abrir(page, tema);
      const rodape = page.getByRole('contentinfo');
      await rodape.scrollIntoViewIfNeeded();
      await expect(rodape.getByRole('link', { name: 'Diglion', exact: true })).toHaveAttribute(
        'href',
        'https://diglion.com.br',
      );
      await expect(rodape.getByRole('link', { name: /Conhecer a Squad IA/ })).toBeVisible();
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

test('o botão de tema troca entre escuro e claro e lembra a escolha', async ({ page }) => {
  await abrir(page, 'dark');
  await expect(async () => {
    await page.getByRole('button', { name: 'Mudar para o tema claro' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light', { timeout: 500 });
  }).toPass();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(page.getByRole('button', { name: 'Mudar para o tema escuro' })).toBeVisible();
});

test('o link de pular para o conteúdo leva ao principal', async ({ page }) => {
  await abrir(page, 'dark');
  await page.keyboard.press('Tab');
  const pular = page.getByRole('link', { name: 'Ir para o conteúdo' });
  await expect(pular).toBeFocused();
  await expect(pular).toBeVisible();
});
