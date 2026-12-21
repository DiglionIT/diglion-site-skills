import { expect, test, type Page } from '@playwright/test';

const COMANDO = 'claude mcp add --transport http diglion-skills https://skills.diglion.com.br/mcp';

const PROMPT = `Use o catálogo da Diglion em https://skills.diglion.com.br/llms.txt
(lista completa em /catalogo.json). Antes de recomendar, me pergunte:
o que eu vou construir, em que linguagem e o que eu já tenho instalado.
Depois me diga as skills, repositórios e conectores que servem, por que
cada um, e os comandos para instalar. Não recomende nada fora do catálogo.`;

async function abrir(page: Page, tema: 'dark' | 'light' = 'dark') {
  await page.addInitScript((valor) => {
    if (window.localStorage.getItem('theme') === null) window.localStorage.setItem('theme', valor);
  }, tema);
  await page.goto('/conectar');
  await expect(page.locator('html')).toHaveAttribute('data-theme', tema);
}

async function copiar(page: Page, botao: string, confirmacao: string): Promise<string> {
  await expect(async () => {
    await page.getByRole('button', { name: botao }).click();
    await expect(page.getByRole('button', { name: confirmacao })).toBeVisible({ timeout: 500 });
  }).toPass();
  return page.evaluate(() => navigator.clipboard.readText());
}

test('o botão do conector entrega o comando exato', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await abrir(page);
  await expect(page.getByRole('heading', { level: 1, name: 'Conectar ao Claude' })).toBeVisible();
  expect(await copiar(page, 'Copiar o comando', 'Comando copiado')).toBe(COMANDO);
});

test('o botão do prompt entrega o texto exato', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await abrir(page);
  expect(await copiar(page, 'Copiar o prompt', 'Prompt copiado')).toBe(PROMPT);
});

test('o passo a passo cobre Claude Code, Claude Desktop e claude.ai', async ({ page }) => {
  await abrir(page);
  const passos = page.getByRole('region', { name: 'Passo a passo' });
  for (const nome of ['Claude Code', 'Claude Desktop', 'claude.ai']) {
    await expect(passos.getByRole('heading', { name: nome })).toBeVisible();
  }
  await expect(passos.getByText('Adicionar conector personalizado').first()).toBeVisible();
});

test('mostra a conversa de exemplo', async ({ page }) => {
  await abrir(page);
  const conversa = page.getByRole('region', { name: 'Conversa de exemplo' });
  await expect(conversa).toBeVisible();
  await expect(conversa.getByRole('listitem')).toHaveCount(4);
});

for (const tema of ['dark', 'light'] as const) {
  test(`não rola para o lado, tema ${tema}`, async ({ page }) => {
    await abrir(page, tema);
    const sobra = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(sobra).toBeLessThanOrEqual(0);
  });
}
