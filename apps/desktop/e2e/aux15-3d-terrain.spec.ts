import { expect, test } from '@playwright/test';

test.describe('AUX-15 World Terrain & Procedural Environment Engine 3D', () => {
  test('renders smooth vertex-colored terrain, river/bridge, Poisson vegetation, cliff plateau, desert, and snow in 3D', async ({
    page,
  }) => {
    test.setTimeout(60000);
    await page.setViewportSize({ width: 1366, height: 768 });
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => consoleErrors.push(err.message));

    await page.goto('/starter-select');
    await page.getByTestId('starter-card-squirtle').click();
    await page.getByTestId('starter-confirm-btn').click();
    await page.getByTestId('engine-mode-toggle').click();

    const canvas3d = page.locator('[data-testid="exploration-3d-canvas-host"] canvas');
    await expect(canvas3d).toBeVisible({ timeout: 15000 });
    await page.waitForTimeout(800);

    // Walk east onto bridge over depressed river channel
    await page.keyboard.down('KeyD');
    await page.waitForTimeout(1600);
    await page.keyboard.up('KeyD');
    await page.screenshot({ path: 'docs/reports/assets/aux-15/floresta-3d-bridge-river.png' });

    const selector = page.getByTestId('region-selector');
    await selector.selectOption('floresta-verdejante-25d-ref');
    await expect(canvas3d).toBeVisible({ timeout: 15000 });
    await page.waitForTimeout(700);
    await page.screenshot({ path: 'docs/reports/assets/aux-15/ref-plateau-3d.png' });

    await selector.selectOption('deserto-dourado');
    await expect(canvas3d).toBeVisible({ timeout: 15000 });
    await page.waitForTimeout(700);
    await page.screenshot({ path: 'docs/reports/assets/aux-15/deserto-3d.png' });

    await selector.selectOption('vale-nevado');
    await expect(canvas3d).toBeVisible({ timeout: 15000 });
    await page.waitForTimeout(700);
    await page.screenshot({ path: 'docs/reports/assets/aux-15/vale-nevado-3d.png' });

    expect(consoleErrors).toEqual([]);
  });
});
