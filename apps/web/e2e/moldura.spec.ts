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

    test('o rodapé leva à Diglion e tem o convite da comunidade', async ({ page }) => {
      await abrir(page, tema);
      const rodape = page.getByRole('contentinfo');
      await rodape.scrollIntoViewIfNeeded();
      await expect(rodape.getByRole('link', { name: 'Diglion', exact: true })).toHaveAttribute(
        'href',
        'https://diglion.com.br',
      );
      await expect(
        rodape.getByRole('heading', { name: 'We are Shapers. We are Diglion.' }),
      ).toBeVisible();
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

test('a lâmpada troca entre escuro e claro e lembra a escolha', async ({ page }) => {
  await abrir(page, 'dark');
  const lampada = page.getByRole('button', { name: /Trocar o tema/ });
  await expect(async () => {
    await lampada.press('Enter');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light', { timeout: 500 });
  }).toPass();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(page.getByRole('button', { name: /Trocar o tema/ })).toBeVisible();
});

test('puxar a lâmpada para baixo troca o tema', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await abrir(page, 'dark');
  const caixa = await page.getByRole('button', { name: /Trocar o tema/ }).boundingBox();
  if (!caixa) throw new Error('lâmpada sem posição na tela');
  const x = caixa.x + caixa.width / 2;
  const y = caixa.y + caixa.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x, y + 30, { steps: 6 });
  await page.mouse.up();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});

test('o link de pular para o conteúdo leva ao principal', async ({ page }) => {
  await abrir(page, 'dark');
  await page.keyboard.press('Tab');
  const pular = page.getByRole('link', { name: 'Ir para o conteúdo' });
  await expect(pular).toBeFocused();
  await expect(pular).toBeVisible();
});

test('as páginas saem com os cabeçalhos de segurança', async ({ request }) => {
  const cabecalhos = (await request.get('/')).headers();
  expect(cabecalhos['content-security-policy']).toContain("frame-ancestors 'none'");
  expect(cabecalhos['x-frame-options']).toBe('DENY');
  expect(cabecalhos['x-content-type-options']).toBe('nosniff');
  expect(cabecalhos['referrer-policy']).toBe('strict-origin-when-cross-origin');
  expect(cabecalhos['strict-transport-security']).toContain('max-age=');
});
