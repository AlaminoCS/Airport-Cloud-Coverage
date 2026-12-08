import { expect, test } from '@playwright/test';

test.describe('E2E bordas (T-41)', () => {
  test('N inválido mostra erro PT-BR', async ({ page }) => {
    await page.goto('/');
    await page.getByLabel(/Lado do mapa/i).fill('19');
    await page.getByRole('button', { name: /Iniciar simulação/i }).click();
    await expect(page.getByRole('alert')).toContainText(/20 e 400/);
  });

  test('voltar no Dia 0 permanece desabilitado', async ({ page }) => {
    await page.goto('/');
    await page.getByLabel(/Lado do mapa/i).fill('40');
    await page.getByRole('button', { name: /Iniciar simulação/i }).click();
    await expect(page.getByText(/Dia 0 ·/i)).toBeVisible({ timeout: 15_000 });
    await expect(page.getByRole('button', { name: /Voltar dia/i })).toBeDisabled();
  });

  test('reinício volta ao formulário', async ({ page }) => {
    await page.goto('/');
    await page.getByLabel(/Lado do mapa/i).fill('40');
    await page.getByRole('button', { name: /Iniciar simulação/i }).click();
    await expect(page.getByText(/Dia 0 ·/i)).toBeVisible({ timeout: 15_000 });
    await page.getByRole('button', { name: /Reiniciar/i }).click();
    await expect(page.getByText(/Bem-vindo/i)).toBeVisible();
    await expect(page.getByLabel(/Lado do mapa/i)).toBeVisible();
  });

  test('avança até voos liberados com activeDays seed', async ({ page }) => {
    await page.goto('/');
    await page.getByLabel(/Lado do mapa/i).fill('20');
    await page.getByRole('button', { name: /Iniciar simulação/i }).click();
    await expect(page.getByText(/Dia 0 ·/i)).toBeVisible({ timeout: 15_000 });

    // VITE_E2E seeds activeDays=5 → max day = 7
    for (let i = 0; i < 7; i += 1) {
      await page.getByRole('button', { name: /Avançar dia/i }).click();
    }

    await expect(
      page.getByText(/voos estão novamente liberados/i),
    ).toBeVisible({ timeout: 15_000 });
    await expect(page.getByRole('button', { name: /Avançar dia/i })).toBeDisabled();
  });
});
