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

async function aceitando(page: Page): Promise<void> {
  await comIdentificador(page);
  await page.addInitScript(() => window.localStorage.setItem('skills:metricas', 'aceito'));
}

async function abrirMedindo(page: Page, caminho: string): Promise<void> {
  await page.goto(caminho);
  await page.waitForFunction(() => window.dataLayer !== undefined);
}

function eventos(page: Page): Promise<unknown[][]> {
  return page.evaluate(() =>
    (window.dataLayer ?? [])
      .map((entrada) => Array.from(entrada as ArrayLike<unknown>))
      .filter(([comando]) => comando === 'event')
      .map(([, nome, parametros]) => [nome, parametros]),
  );
}

test.describe('eventos', () => {
  test.beforeEach(async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await context.route(/github\.com|whatsapp\.com/, (route) => route.fulfill({ body: '' }));
    await aceitando(page);
  });

  test('copiar, abrir o link e guardar um item', async ({ page }) => {
    await abrirMedindo(page, '/itens/impeccable');
    await page.getByRole('button', { name: 'Copiar' }).click();
    await page.getByRole('link', { name: 'Abrir repositório' }).click();
    await page.getByRole('button', { name: 'Guardar: Impeccable' }).click();
    await expect
      .poll(() => eventos(page))
      .toEqual([
        ['copiar_comando', { origem: 'item', alvo: 'impeccable' }],
        ['abrir_link', { alvo: 'impeccable' }],
        ['guardar', { origem: 'item', alvo: 'impeccable' }],
      ]);
  });

  test('copiar e guardar um kit', async ({ page }) => {
    await abrirMedindo(page, '/kits/site');
    await page.getByRole('button', { name: 'Copiar a instalação' }).click();
    await page.getByRole('button', { name: 'Guardar todos' }).click();
    await expect
      .poll(() => eventos(page))
      .toEqual(
        expect.arrayContaining([
          ['copiar_comando', { origem: 'kit', alvo: 'site' }],
          ['guardar', { origem: 'kit', alvo: 'site' }],
        ]),
      );
  });

  test('copiar o comando do conector e o prompt', async ({ page }) => {
    await abrirMedindo(page, '/conectar');
    await page.getByRole('button', { name: 'Copiar o comando' }).click();
    await page.getByRole('button', { name: 'Copiar o prompt' }).click();
    await expect
      .poll(() => eventos(page))
      .toEqual(
        expect.arrayContaining([
          ['copiar_comando', { origem: 'conector', alvo: 'conector' }],
          ['copiar_comando', { origem: 'prompt', alvo: 'prompt' }],
        ]),
      );
  });

  test('entrar na comunidade pelo convite', async ({ page }) => {
    await abrirMedindo(page, '/');
    await page
      .getByRole('contentinfo', { name: 'Rodapé' })
      .getByRole('link', { name: 'Entrar na Comunidade' })
      .click();
    await expect.poll(() => eventos(page)).toEqual([['entrar_comunidade', { origem: 'convite' }]]);
  });

  test('a busca conta os resultados sem enviar o texto', async ({ page }) => {
    await abrirMedindo(page, '/');
    await page.keyboard.press('/');
    await page.getByRole('combobox').fill('impeccable');
    await expect(page.getByRole('option', { name: /Impeccable/ }).first()).toBeVisible();
    await page.keyboard.press('Escape');
    await expect.poll(() => eventos(page)).toHaveLength(1);
    const [[nome, parametros]] = (await eventos(page)) as [[string, Record<string, unknown>]];
    expect(nome).toBe('busca');
    expect(Object.keys(parametros)).toEqual(['resultados']);
  });
});
