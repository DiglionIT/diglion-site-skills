import { expect, test, type Page } from '@playwright/test';

async function abrir(page: Page, caminho: string, tema: 'dark' | 'light' = 'dark') {
  await page.addInitScript((valor) => {
    if (window.localStorage.getItem('theme') === null) window.localStorage.setItem('theme', valor);
  }, tema);
  await page.goto(caminho);
  await expect(page.locator('html')).toHaveAttribute('data-theme', tema);
}

const janela = (page: Page) => page.getByRole('dialog', { name: 'Buscar no catálogo' });
const campo = (page: Page) => janela(page).getByRole('combobox');

async function abrirComBarra(page: Page) {
  await expect(async () => {
    await page.keyboard.press('/');
    await expect(janela(page)).toBeVisible({ timeout: 500 });
  }).toPass();
}

test.describe('só pelo teclado', () => {
  test.skip(({ isMobile }) => isMobile, 'atalho de teclado vale para o computador');

  test('a barra abre a janela, o resultado aparece enquanto digita e Enter abre o item', async ({
    page,
  }) => {
    await abrir(page, '/');
    await abrirComBarra(page);
    await expect(campo(page)).toBeFocused();

    await page.keyboard.type('impecc');
    const opcao = janela(page).getByRole('option', { name: /Impeccable/ });
    await expect(opcao).toBeVisible();
    await expect(opcao).toHaveAttribute('aria-selected', 'true');

    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/itens\/impeccable$/);
    await expect(janela(page)).toBeHidden();
    await expect(page.getByRole('heading', { level: 1, name: 'Impeccable' })).toBeVisible();
  });

  test('as setas escolhem entre os resultados', async ({ page }) => {
    await abrir(page, '/');
    await abrirComBarra(page);
    await page.keyboard.type('design');
    const opcoes = janela(page).getByRole('option');
    await expect(opcoes.nth(1)).toBeVisible();
    await expect(opcoes.first()).toHaveAttribute('aria-selected', 'true');
    await page.keyboard.press('ArrowDown');
    await expect(opcoes.nth(1)).toHaveAttribute('aria-selected', 'true');
    const nome = (await opcoes.nth(1).innerText()).split('\n')[0] ?? '';
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/itens\//);
    await expect(page.getByRole('heading', { level: 1 })).toContainText(nome.trim().slice(0, 6));
  });

  test('Esc fecha a janela', async ({ page }) => {
    await abrir(page, '/');
    await abrirComBarra(page);
    await page.keyboard.press('Escape');
    await expect(janela(page)).toBeHidden();
  });

  test('a barra digitada dentro de um campo não abre a janela', async ({ page }) => {
    await abrir(page, '/');
    await abrirComBarra(page);
    await page.keyboard.type('a/b');
    await expect(campo(page)).toHaveValue('a/b');
    await expect(janela(page)).toHaveCount(1);
  });
});

test('acha pelo apelido', async ({ page }) => {
  await abrir(page, '/');
  await page.getByRole('banner').getByRole('button', { name: 'Buscar' }).click();
  await expect(janela(page)).toBeVisible();
  await campo(page).fill('pentest');
  await expect(janela(page).getByRole('option', { name: /Strix/ })).toBeVisible();
});

test('acha pela explicação do item', async ({ page }) => {
  await abrir(page, '/');
  await page.getByRole('button', { name: /Buscar por nome/ }).click();
  await expect(janela(page)).toBeVisible();
  await campo(page).fill('teste de invasão');
  await expect(janela(page).getByRole('option', { name: /Strix/ })).toBeVisible();
});

test('sem resultado, mostra a mensagem e sugestões', async ({ page }) => {
  await abrir(page, '/');
  await page.getByRole('banner').getByRole('button', { name: 'Buscar' }).click();
  await campo(page).fill('zzzzqq');
  await expect(
    janela(page).locator('p', { hasText: 'Nada encontrado para "zzzzqq".' }),
  ).toBeVisible();
  await expect(janela(page).getByRole('option')).toHaveCount(1);
  await expect(janela(page).getByRole('option')).toContainText('Sugira na comunidade');
});

test('o botão da página inicial abre a mesma janela', async ({ page }) => {
  await abrir(page, '/');
  await page.getByRole('button', { name: /Buscar por nome/ }).click();
  await expect(janela(page)).toBeVisible();
  await expect(campo(page)).toBeFocused();
});

for (const tema of ['dark', 'light'] as const) {
  test(`a janela é legível no tema ${tema}`, async ({ page }) => {
    await abrir(page, '/', tema);
    await page.getByRole('banner').getByRole('button', { name: 'Buscar' }).click();
    await campo(page).fill('design');
    await expect(janela(page).getByRole('option').first()).toBeVisible();
    const cores = await janela(page).evaluate((elemento) => {
      const estilo = getComputedStyle(elemento);
      return { fundo: estilo.backgroundColor, texto: estilo.color };
    });
    expect(cores.fundo).not.toBe(cores.texto);
  });
}
