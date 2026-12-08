import { expect, test } from '@playwright/test';

test('boas-vindas → N=40 → Dia 1 alerta sem cinza → Dia 2 com cinzas', async ({
  page,
}) => {
  await page.goto('/');

  await expect(page.getByText(/Bem-vindo/i)).toBeVisible();
  const sideLength = page.getByLabel(/Lado do mapa/i);
  await sideLength.fill('40');
  await page.getByRole('button', { name: /Iniciar simulação/i }).click();

  await expect(page.getByText(/Dia 0/i)).toBeVisible({ timeout: 15_000 });
  await expect(page.getByText(/40x40/i)).toBeVisible();

  await page.getByRole('button', { name: /Avançar dia/i }).click();
  await expect(page.getByText(/Dia 1 · Em erupção/i)).toBeVisible();
  await expect(page.getByRole('heading', { name: /Alerta preventivo/i })).toBeVisible();

  await page.getByRole('button', { name: /Avançar dia/i }).click();
  await expect(page.getByText(/Dia 2 · Em erupção/i)).toBeVisible();
  // With activeDays seed=5, day 2 has orthogonal ash around volcano
  await expect(page.locator('[data-kind="ash"]').first()).toBeVisible({
    timeout: 10_000,
  });
});
