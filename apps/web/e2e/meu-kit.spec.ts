import { expect, test, type Page } from '@playwright/test';

async function abrir(page: Page, caminho: string, tema: 'dark' | 'light' = 'dark') {
  await page.addInitScript((valor) => {
    if (window.localStorage.getItem('theme') === null) window.localStorage.setItem('theme', valor);
  }, tema);
  await page.goto(caminho);
  await expect(page.locator('html')).toHaveAttribute('data-theme', tema);
}

async function irParaMeuKit(page: Page, celular: boolean) {
  if (celular) {
    await expect(async () => {
      await page.getByRole('button', { name: 'Abrir o menu' }).click();
      await expect(page.getByRole('navigation', { name: 'Menu principal' })).toBeVisible({
        timeout: 500,
      });
    }).toPass();
  }
  await page
    .getByRole('navigation', { name: 'Menu principal' })
    .getByRole('link', { name: 'Meu kit' })
    .click();
}

const guardados = (page: Page) =>
  page.getByRole('list', { name: 'Itens guardados' }).locator('> li');

async function guardarNaPagina(page: Page, nome: string) {
  const botao = page.getByRole('button', { name: `Guardar: ${nome}` });
  await expect(async () => {
    await botao.click();
    await expect(page.getByRole('button', { name: `Guardado: ${nome}` })).toBeVisible({
      timeout: 500,
    });
  }).toPass();
}

test('Meu kit vazio mostra o estado vazio com caminhos', async ({ page }) => {
  await abrir(page, '/meu-kit');
  await expect(page.getByRole('heading', { level: 1, name: 'Meu kit' })).toBeVisible();
  await expect(page.getByText('Você ainda não guardou nada')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Ver os kits prontos' })).toHaveAttribute(
    'href',
    '/kits',
  );
});

test('guardar um item, recarregar e ver que continua lá; tirar funciona', async ({
  page,
  isMobile,
}) => {
  await abrir(page, '/itens/impeccable');
  await guardarNaPagina(page, 'Impeccable');
  await page.reload();
  await expect(page.getByRole('button', { name: 'Guardado: Impeccable' })).toBeVisible();

  await irParaMeuKit(page, isMobile);
  await expect(page).toHaveURL(/\/meu-kit$/);
  await expect(guardados(page)).toHaveCount(1);
  await expect(guardados(page).first()).toContainText('Impeccable');

  await page.getByRole('button', { name: 'Tirar Impeccable do Meu kit' }).click();
  await expect(page.getByText('Você ainda não guardou nada')).toBeVisible();
  await page.reload();
  await expect(page.getByText('Você ainda não guardou nada')).toBeVisible();
});

test('Instalar tudo copia só os comandos e o prompt traz a lista inteira', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await abrir(page, '/kits/site');
  const guardarTodos = page.getByRole('button', { name: 'Guardar todos' });
  await expect(async () => {
    await guardarTodos.click();
    await expect(page.getByRole('button', { name: 'Guardado no Meu kit' })).toBeVisible({
      timeout: 500,
    });
  }).toPass();
  await page.getByRole('link', { name: 'Abrir o Meu kit' }).click();
  await expect(guardados(page)).toHaveCount(5);
  await expect(page.getByText(/Itens sem comando ficam de fora/)).toBeVisible();

  await page.getByRole('button', { name: 'Instalar tudo' }).click();
  await expect(page.getByRole('button', { name: 'Comandos copiados' }).first()).toBeVisible();
  const comandos = await page.evaluate(() => navigator.clipboard.readText());
  expect(comandos.split('\n')).toEqual([
    'npx skills add anthropics/skills',
    'npx skills add Leonxlnx/taste-skill',
    'npx skills add pbakaus/impeccable',
  ]);

  await page.getByRole('button', { name: 'Copiar o prompt para o Claude' }).click();
  const prompt = await page.evaluate(() => navigator.clipboard.readText());
  expect(prompt).toContain('catálogo da Diglion');
  expect(prompt).toContain(
    '1. Frontend Design (Anthropic) (Skill): npx skills add anthropics/skills',
  );
  expect(prompt).toMatch(/3\. Design Extract \(Conector \(MCP\)\): sem comando, abra https:\/\//);
  expect(prompt.split('\n').filter((linha) => /^\d+\. /.test(linha))).toHaveLength(5);
});

test('Esvaziar o Meu kit tira tudo', async ({ page }) => {
  await abrir(page, '/itens/biome');
  await guardarNaPagina(page, 'Biome');
  await page.goto('/meu-kit');
  await expect(guardados(page)).toHaveCount(1);
  await page.getByRole('button', { name: 'Esvaziar o Meu kit' }).click();
  await expect(page.getByText('Você ainda não guardou nada')).toBeVisible();
});

test('item que saiu do catálogo some da lista sem dar erro', async ({ page }) => {
  await page.addInitScript(() => {
    window.localStorage.setItem('skills:meu-kit', JSON.stringify(['impeccable', 'ja-saiu']));
  });
  await abrir(page, '/meu-kit');
  await expect(guardados(page)).toHaveCount(1);
});

test('com o armazenamento bloqueado, o Meu kit funciona na hora e sem erro', async ({
  page,
  isMobile,
}) => {
  await page.addInitScript(() => {
    const bloqueado = () => {
      throw new DOMException('bloqueado', 'SecurityError');
    };
    Object.defineProperty(window, 'localStorage', {
      get: bloqueado,
    });
  });
  const erros: string[] = [];
  page.on('pageerror', (erro) => erros.push(erro.message));
  await page.goto('/itens/impeccable');
  await guardarNaPagina(page, 'Impeccable');
  await irParaMeuKit(page, isMobile);
  await expect(guardados(page)).toHaveCount(1);
  expect(erros).toEqual([]);
});

for (const tema of ['dark', 'light'] as const) {
  test(`não rola para o lado, tema ${tema}`, async ({ page }) => {
    await page.addInitScript(() => {
      if (window.localStorage.getItem('skills:meu-kit') === null) {
        window.localStorage.setItem('skills:meu-kit', JSON.stringify(['impeccable', 'biome']));
      }
    });
    await abrir(page, '/meu-kit', tema);
    await expect(guardados(page)).toHaveCount(2);
    const sobra = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(sobra).toBeLessThanOrEqual(0);
  });
}
