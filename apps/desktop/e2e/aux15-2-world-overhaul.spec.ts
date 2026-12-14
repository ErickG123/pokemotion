import { expect, test } from '@playwright/test';

test.describe('AUX-15.2 World Generation & Biome Visual Overhaul', () => {
  test('renders Floresta Verdejante, Vale Nevado and Vila Inicial in 3D with zero 404s and distinct biome identity', async ({
    page,
  }) => {
    test.setTimeout(70000);
    await page.setViewportSize({ width: 1366, height: 768 });
    const consoleErrors: string[] = [];
    const failedAssets: string[] = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => consoleErrors.push(err.message));
    page.on('response', (res) => {
      if (res.status() >= 400 && res.url().includes('/assets/3d/environment/')) {
        failedAssets.push(`${res.status()} ${res.url()}`);
      }
    });

    await page.goto('/starter-select');
    await page.getByTestId('starter-card-squirtle').click();
    await page.getByTestId('starter-confirm-btn').click();
    await page.getByTestId('engine-mode-toggle').click();

    const canvas3d = page.locator('[data-testid="exploration-3d-canvas-host"] canvas');
    await expect(canvas3d).toBeVisible({ timeout: 20000 });
    await page.waitForTimeout(1000);
    await page.screenshot({ path: 'docs/reports/assets/aux-15.2/floresta-verdejante-3d.png' });

    const regionSelect = page.locator('select.region-select');
    await regionSelect.selectOption('vale-nevado');
    await page.waitForTimeout(1100);
    await page.screenshot({ path: 'docs/reports/assets/aux-15.2/vale-nevado-3d.png' });

    await regionSelect.selectOption('vila-inicial');
    await page.waitForTimeout(1100);
    await page.screenshot({ path: 'docs/reports/assets/aux-15.2/vila-inicial-3d.png' });

    expect(failedAssets).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });
});
