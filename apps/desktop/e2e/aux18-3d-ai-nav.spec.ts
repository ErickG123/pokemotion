import { expect, test } from '@playwright/test';

test.describe('AUX-18 Advanced Pokémon AI & Navigation 3D', () => {
  test('steps multiple wild Pokémon with line-of-sight, separation steering and combat without errors', async ({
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
    await page.getByTestId('starter-card-eevee').click();
    await page.getByTestId('starter-confirm-btn').click();
    await page.getByTestId('engine-mode-toggle').click();

    const canvas3d = page.locator('[data-testid="exploration-3d-canvas-host"] canvas');
    await expect(canvas3d).toBeVisible({ timeout: 20000 });
    await page.waitForTimeout(1000);

    // Move toward wilds, cycle target and attack
    await page.keyboard.down('KeyD');
    await page.waitForTimeout(800);
    await page.keyboard.up('KeyD');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Space');
    await page.waitForTimeout(900);

    await page.screenshot({ path: 'docs/reports/assets/aux-18/eevee-wild-ai-combat.png' });
    expect(consoleErrors).toEqual([]);
  });
});
