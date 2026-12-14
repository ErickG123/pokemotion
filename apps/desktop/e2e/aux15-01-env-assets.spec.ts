import { expect, test } from '@playwright/test';

test.describe('AUX-15.01 Environment Asset Acquisition & Runtime Integration', () => {
  test('loads KayKit CC0 3D environment models without 404s and renders them across regions', async ({
    page,
  }) => {
    test.setTimeout(60000);
    await page.setViewportSize({ width: 1366, height: 768 });
    const consoleErrors: string[] = [];
    const failedAssetUrls: string[] = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => consoleErrors.push(err.message));
    page.on('response', (res) => {
      if (res.url().includes('/assets/3d/environment/') && res.status() >= 400) {
        failedAssetUrls.push(`${res.status()} ${res.url()}`);
      }
    });

    await page.goto('/starter-select');
    await page.getByTestId('starter-card-pikachu').click();
    await page.getByTestId('starter-confirm-btn').click();
    await page.getByTestId('engine-mode-toggle').click();

    const canvas3d = page.locator('[data-testid="exploration-3d-canvas-host"] canvas');
    await expect(canvas3d).toBeVisible({ timeout: 20000 });
    await page.waitForTimeout(900);
    await page.screenshot({ path: 'docs/reports/assets/aux-15-01/floresta-kaykit.png' });

    const selector = page.getByTestId('region-selector');
    await selector.selectOption('floresta-verdejante-25d-ref');
    await expect(canvas3d).toBeVisible({ timeout: 15000 });
    await page.waitForTimeout(800);
    await page.screenshot({ path: 'docs/reports/assets/aux-15-01/floresta-ref-kaykit.png' });

    await selector.selectOption('deserto-dourado');
    await expect(canvas3d).toBeVisible({ timeout: 15000 });
    await page.waitForTimeout(800);
    await page.screenshot({ path: 'docs/reports/assets/aux-15-01/deserto-kaykit.png' });

    expect(failedAssetUrls).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });
});
