import { expect, test, type Page } from '@playwright/test';

async function abrir(page: Page, caminho: string, tema: 'dark' | 'light' = 'dark') {
  await page.addInitScript((valor) => {
    if (window.localStorage.getItem('theme') === null) window.localStorage.setItem('theme', valor);
  }, tema);
  await page.goto(caminho);
  await expect(page.locator('html')).toHaveAttribute('data-theme', tema);
}

const passos = (page: Page) =>
  page.getByRole('list', { name: 'Itens do kit, em ordem de uso' }).locator('> li');

test('a lista de kits mostra os três kits com a contagem', async ({ page }) => {
  await abrir(page, '/kits');
  await expect(page.getByRole('heading', { level: 1, name: 'Kits prontos' })).toBeVisible();
  const site = page.getByRole('link', { name: /Vou criar um site/ });
  await expect(site).toHaveAttribute('href', '/kits/site');
  await expect(site).toContainText('5 itens');
  await expect(page.getByRole('link', { name: /Vou produzir conteúdo/ })).toContainText('4 itens');
  await expect(page.getByRole('link', { name: /Vou começar um sistema/ })).toContainText('5 itens');
});

test('o kit lista os itens na ordem de uso, numerados', async ({ page }) => {
  await abrir(page, '/kits/site');
  await expect(page.getByRole('heading', { level: 1, name: 'Vou criar um site' })).toBeVisible();
  await expect(passos(page)).toHaveCount(5);
  const ordem = await passos(page).evaluateAll((itens) =>
    itens.map((item) => item.querySelector('h3')?.textContent ?? ''),
  );
  expect(ordem[0]).toContain('Frontend Design');
  expect(ordem[3]).toContain('Impeccable');
  await expect(passos(page).first()).toContainText('01');
});

test('Copiar a instalação junta só os comandos e avisa dos itens sem comando', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await abrir(page, '/kits/site');
  await expect(page.getByText('2 itens não se instalam por comando')).toBeVisible();
  await expect(async () => {
    await page.getByRole('button', { name: 'Copiar a instalação' }).click();
    await expect(page.getByRole('button', { name: 'Copiado' })).toBeVisible({ timeout: 500 });
  }).toPass();
  const copiado = await page.evaluate(() => navigator.clipboard.readText());
  expect(copiado.split('\n')).toEqual([
    'npx skills add anthropics/skills',
    'npx skills add Leonxlnx/taste-skill',
    'npx skills add pbakaus/impeccable',
  ]);
});

test('Guardar todos põe o kit no Meu kit e a escolha sobrevive à recarga', async ({ page }) => {
  await abrir(page, '/kits/site');
  const guardar = page.getByRole('button', { name: 'Guardar todos' });
  await expect(async () => {
    await guardar.click();
    await expect(page.getByRole('button', { name: 'Guardado no Meu kit' })).toBeDisabled({
      timeout: 500,
    });
  }).toPass();
  await expect(page.getByRole('link', { name: 'Abrir o Meu kit' })).toHaveAttribute(
    'href',
    '/meu-kit',
  );
  await page.reload();
  await expect(page.getByRole('button', { name: 'Guardado no Meu kit' })).toBeDisabled();
  const ids = await page.evaluate(() => window.localStorage.getItem('skills:meu-kit'));
  expect(JSON.parse(ids ?? '[]')).toEqual([
    'frontend-design',
    'taste-skill',
    'design-extract',
    'impeccable',
    'playwright',
  ]);
});

test('kit que não existe mostra a página "não achei"', async ({ page }) => {
  await abrir(page, '/kits/nao-existe');
  await expect(page.getByRole('heading', { name: 'Não achamos essa página' })).toBeVisible();
});

for (const tema of ['dark', 'light'] as const) {
  test(`não rola para o lado, tema ${tema}`, async ({ page }) => {
    await abrir(page, '/kits/site', tema);
    const sobra = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(sobra).toBeLessThanOrEqual(0);
  });
}
