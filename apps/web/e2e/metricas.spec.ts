import { expect, test, type Page } from '@playwright/test';

const ID = 'G-TESTE000';

async function observarGoogle(page: Page): Promise<string[]> {
  const chamadas: string[] = [];
  await page.route(/googletagmanager\.com|google-analytics\.com/, async (route) => {
    chamadas.push(route.request().url());
    await route.fulfill({ contentType: 'text/javascript', body: '' });
  });
  return chamadas;
}

async function comIdentificador(page: Page): Promise<string[]> {
  await page.route('**/api/config-metricas', (route) => route.fulfill({ json: { id: ID } }));
  return observarGoogle(page);
}

const aviso = (page: Page) => page.getByRole('complementary', { name: 'Aviso de métricas' });

test('sem identificador não há aviso nem chamada ao Google', async ({ page }) => {
  const chamadas = await observarGoogle(page);
  const configuracao = page.waitForResponse('**/api/config-metricas');
  await page.goto('/');
  expect(await (await configuracao).json()).toEqual({ id: null });
  await expect(aviso(page)).toHaveCount(0);
  expect(chamadas).toHaveLength(0);
});

test('só carrega o Google depois do aceite e lembra a escolha', async ({ page }) => {
  const chamadas = await comIdentificador(page);
  await page.goto('/');
  await expect(aviso(page)).toBeVisible();
  expect(chamadas).toHaveLength(0);

  await aviso(page).getByRole('button', { name: 'Aceitar' }).click();
  await expect(aviso(page)).toHaveCount(0);
  await expect.poll(() => chamadas).toEqual([`https://www.googletagmanager.com/gtag/js?id=${ID}`]);

  await page.reload();
  await expect.poll(() => chamadas.length).toBe(2);
  await expect(aviso(page)).toHaveCount(0);
});

test('a recusa não carrega nada e não pergunta de novo', async ({ page }) => {
  const chamadas = await comIdentificador(page);
  await page.goto('/');
  await aviso(page).getByRole('button', { name: 'Recusar' }).click();
  await expect(aviso(page)).toHaveCount(0);

  const configuracao = page.waitForResponse('**/api/config-metricas');
  await page.reload();
  await configuracao;
  await expect(aviso(page)).toHaveCount(0);
  expect(chamadas).toHaveLength(0);
});

test('a escolha pode ser trocada em Privacidade', async ({ page }) => {
  await comIdentificador(page);
  await page.goto('/privacidade');
  await expect(page.getByRole('status')).toContainText('Você ainda não escolheu.');
  await page.getByRole('button', { name: 'Aceitar' }).click();
  await expect(page.getByRole('status')).toContainText('Você aceitou');
  await page.getByRole('button', { name: 'Recusar' }).click();
  await expect(page.getByRole('status')).toContainText('Você recusou');
  expect(await page.evaluate((id) => Reflect.get(window, `ga-disable-${id}`), ID)).toBe(true);
});

test('o aviso não faz a página rolar para o lado', async ({ page }) => {
  await comIdentificador(page);
  await page.goto('/');
  await expect(aviso(page)).toBeVisible();
  const sobra = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(sobra).toBeLessThanOrEqual(0);
});
