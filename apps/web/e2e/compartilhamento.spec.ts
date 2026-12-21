import { expect, test } from '@playwright/test';

const BASE = 'http://localhost:3100';

test('a página do item traz o nome no título e na prévia', async ({ page }) => {
  await page.goto('/itens/impeccable');
  await expect(page).toHaveTitle('Impeccable · Diglion Skills');
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
    'content',
    'Impeccable · Diglion Skills',
  );
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    'content',
    /detector de "cara de IA"/,
  );
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    `${BASE}/itens/impeccable`,
  );
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    'content',
    new RegExp(`^${BASE}/itens/impeccable/opengraph-image`),
  );
});

test('a imagem de prévia do item e a da página inicial saem como PNG', async ({ request }) => {
  for (const caminho of ['/itens/impeccable/opengraph-image', '/opengraph-image']) {
    const resposta = await request.get(caminho);
    expect(resposta.status(), caminho).toBe(200);
    expect(resposta.headers()['content-type']).toContain('image/png');
    const corpo = await resposta.body();
    expect(corpo.length).toBeGreaterThan(5000);
    expect([...corpo.subarray(1, 4)]).toEqual([80, 78, 71]);
  }
});

test('cada tipo de página tem título e endereço próprios', async ({ page }) => {
  const casos = [
    ['/', 'Diglion Skills', BASE],
    ['/categorias/design', 'Design e telas · Diglion Skills', `${BASE}/categorias/design`],
    ['/kits', 'Kits prontos · Diglion Skills', `${BASE}/kits`],
    ['/kits/site', 'Vou criar um site · Diglion Skills', `${BASE}/kits/site`],
    ['/conectar', 'Conectar ao Claude · Diglion Skills', `${BASE}/conectar`],
  ] as const;
  for (const [caminho, titulo, canonico] of casos) {
    await page.goto(caminho);
    await expect(page, caminho).toHaveTitle(titulo);
    await expect(page.locator('link[rel="canonical"]'), caminho).toHaveAttribute('href', canonico);
    await expect(page.locator('meta[property="og:image"]'), caminho).toHaveCount(1);
  }
});

test('o Meu kit não entra no Google', async ({ page }) => {
  await page.goto('/meu-kit');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
});

test('o mapa do site lista as páginas, sem o Meu kit', async ({ request }) => {
  const resposta = await request.get('/sitemap.xml');
  expect(resposta.status()).toBe(200);
  const xml = await resposta.text();
  const enderecos = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  expect(enderecos).toEqual(
    expect.arrayContaining([
      `${BASE}/`,
      `${BASE}/kits`,
      `${BASE}/conectar`,
      `${BASE}/categorias/design`,
      `${BASE}/kits/site`,
      `${BASE}/itens/impeccable`,
    ]),
  );
  expect(enderecos.filter((e) => e?.includes('/itens/'))).toHaveLength(20);
  expect(enderecos.filter((e) => e?.includes('/categorias/'))).toHaveLength(9);
  expect(enderecos.some((e) => e?.includes('meu-kit'))).toBe(false);
});

test('o robots.txt aponta o mapa do site', async ({ request }) => {
  const texto = await (await request.get('/robots.txt')).text();
  expect(texto).toContain(`Sitemap: ${BASE}/sitemap.xml`);
  expect(texto).toContain('Disallow: /meu-kit');
});
