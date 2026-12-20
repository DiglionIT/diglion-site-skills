import { expect, test, type Page } from '@playwright/test';

async function abrir(page: Page, caminho: string, tema: 'dark' | 'light' = 'dark') {
  await page.addInitScript((valor) => {
    if (window.localStorage.getItem('theme') === null) window.localStorage.setItem('theme', valor);
  }, tema);
  await page.goto(caminho);
  await expect(page.locator('html')).toHaveAttribute('data-theme', tema);
}

const lista = (page: Page) =>
  page.getByRole('list', { name: 'Itens da categoria' }).locator('> li');
const total = (page: Page) => page.getByRole('status');

test('a categoria lista os itens, com os que a Diglion usa primeiro', async ({ page }) => {
  await abrir(page, '/categorias/design');
  await expect(page.getByRole('heading', { level: 1, name: 'Design e telas' })).toBeVisible();
  await expect(total(page)).toHaveText('6 itens');
  await expect(lista(page)).toHaveCount(6);
  const selos = lista(page).filter({ hasText: 'Usamos na Diglion' });
  expect(await selos.count()).toBeGreaterThan(0);
  const primeiros = await lista(page).evaluateAll((itens) =>
    itens.map((item) => item.textContent?.includes('Usamos na Diglion') ?? false),
  );
  expect(primeiros).toEqual([...primeiros].sort((a, b) => Number(b) - Number(a)));
});

test('cada item mostra tipo, custo e leva à sua página', async ({ page }) => {
  await abrir(page, '/categorias/design');
  const impeccable = lista(page).filter({ hasText: 'Impeccable' });
  await expect(impeccable).toContainText('Skill');
  await expect(impeccable).toContainText('Grátis');
  await expect(impeccable.getByRole('link', { name: 'Impeccable' })).toHaveAttribute(
    'href',
    '/itens/impeccable',
  );
});

test('cada filtro muda a lista e a contagem, e Limpar filtros volta tudo', async ({ page }) => {
  await abrir(page, '/categorias/programacao');
  await expect(total(page)).toHaveText('4 itens');
  const filtros = page.getByRole('navigation', { name: 'Filtrar' });

  await filtros.getByRole('link', { name: 'Repositório' }).click();
  await expect(page).toHaveURL(/tipo=repositorio/);
  await expect(total(page)).toHaveText('2 itens');
  await expect(lista(page)).toHaveCount(2);
  await expect(filtros.getByRole('link', { name: 'Repositório' })).toHaveAttribute(
    'aria-current',
    'true',
  );

  await filtros.getByRole('link', { name: 'Pago', exact: true }).click();
  await expect(total(page)).toHaveText('0 itens');
  await expect(page.getByText('Nenhum item com esses filtros')).toBeVisible();

  await filtros.getByRole('link', { name: 'Limpar filtros' }).click();
  await expect(page).toHaveURL(/\/categorias\/programacao$/);
  await expect(total(page)).toHaveText('4 itens');
  await expect(lista(page)).toHaveCount(4);
  await expect(filtros.getByRole('link', { name: 'Limpar filtros' })).toHaveCount(0);
});

test('o filtro "Usamos na Diglion" mostra só os itens com o selo', async ({ page }) => {
  await abrir(page, '/categorias/design');
  await page
    .getByRole('navigation', { name: 'Filtrar' })
    .getByRole('link', { name: 'Usamos na Diglion' })
    .click();
  await expect(page).toHaveURL(/usamos=true/);
  const quantos = await lista(page).count();
  expect(quantos).toBeGreaterThan(0);
  await expect(lista(page).filter({ hasText: 'Usamos na Diglion' })).toHaveCount(quantos);
});

test('clicar de novo no filtro ativo o tira', async ({ page }) => {
  await abrir(page, '/categorias/design?custo=gratis');
  const filtros = page.getByRole('navigation', { name: 'Filtrar' });
  await filtros.getByRole('link', { name: 'Grátis', exact: true }).click();
  await expect(page).toHaveURL(/\/categorias\/design$/);
  await expect(total(page)).toHaveText('6 itens');
});

test('filtro inválido na URL é ignorado', async ({ page }) => {
  await abrir(page, '/categorias/design?tipo=plugin&custo=barato');
  await expect(total(page)).toHaveText('6 itens');
});

test('categoria sem itens mostra o estado vazio', async ({ page }) => {
  await abrir(page, '/categorias/documentos');
  await expect(
    page.getByRole('heading', { level: 1, name: 'Documentos e apresentações' }),
  ).toBeVisible();
  await expect(page.getByText('Ainda não temos itens aqui')).toBeVisible();
});

test('categoria que não existe mostra a página "não achei"', async ({ page }) => {
  await abrir(page, '/categorias/culinaria');
  await expect(page.getByRole('heading', { name: 'Não achamos essa página' })).toBeVisible();
});

test('a categoria da página inicial leva à sua página', async ({ page }) => {
  await abrir(page, '/');
  await page.getByRole('link', { name: /Segurança e qualidade/ }).click();
  await expect(page).toHaveURL(/\/categorias\/seguranca$/);
  await expect(
    page.getByRole('heading', { level: 1, name: 'Segurança e qualidade' }),
  ).toBeVisible();
});

for (const tema of ['dark', 'light'] as const) {
  test(`não rola para o lado, tema ${tema}`, async ({ page }) => {
    await abrir(page, '/categorias/design', tema);
    const sobra = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(sobra).toBeLessThanOrEqual(0);
  });
}
