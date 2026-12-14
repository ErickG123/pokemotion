import { mkdirSync } from 'node:fs';
import { expect, test } from '@playwright/test';

const OUT_DIR = 'docs/reports/assets/world-03/baseline';

test.describe('WORLD-03.00.03 Functional & Visual Baseline (AS-IS)', () => {
  test('captures baseline screenshots and metrics for 5 starters and 4 regions', async ({
    page,
  }) => {
    test.setTimeout(120000);
    mkdirSync(OUT_DIR, { recursive: true });
    await page.setViewportSize({ width: 1366, height: 768 });

    const consoleErrors: string[] = [];
    const failedAssets: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => consoleErrors.push(err.message));
    page.on('response', (res) => {
      if (res.status() >= 400 && res.url().includes('/assets/3d/')) {
        failedAssets.push(`${res.status()} ${res.url()}`);
      }
    });

    const starters = ['bulbasaur', 'charmander', 'squirtle', 'pikachu', 'eevee'] as const;

    for (const slug of starters) {
      await page.goto('/starter-select');
      await page.getByTestId(`starter-card-${slug}`).click();
      await page.getByTestId('starter-confirm-btn').click();
      await page.getByTestId('engine-mode-toggle').click();

      const canvas3d = page.locator('[data-testid="exploration-3d-canvas-host"] canvas');
      await expect(canvas3d).toBeVisible({ timeout: 20000 });
      await page.waitForTimeout(900);
      await page.screenshot({ path: `${OUT_DIR}/starter-${slug}-floresta.png` });

      if (slug === 'bulbasaur') {
        const regionSelect = page.locator('select.region-select');
        await regionSelect.selectOption('vale-nevado');
        await page.waitForTimeout(950);
        await page.screenshot({ path: `${OUT_DIR}/region-vale-nevado.png` });

        await regionSelect.selectOption('vila-inicial');
        await page.waitForTimeout(950);
        await page.screenshot({ path: `${OUT_DIR}/region-vila-inicial.png` });

        await regionSelect.selectOption('dungeon_1');
        await page.waitForTimeout(950);
        await page.screenshot({ path: `${OUT_DIR}/region-dungeon-1.png` });
      }
    }

    expect(failedAssets).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });
});
