import { expect, test } from '@playwright/test';

test.describe('AUX-20 Pokémon 3D VFX Studio & Elemental Library', () => {
  test('emits elemental cast and impact VFX in 3D without errors', async ({ page }) => {
    test.setTimeout(60000);
    await page.setViewportSize({ width: 1366, height: 768 });
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => consoleErrors.push(err.message));

    await page.goto('/starter-select');
    await page.getByTestId('starter-card-pikachu').click();
    await page.getByTestId('starter-confirm-btn').click();
    await page.getByTestId('engine-mode-toggle').click();

    const canvas3d = page.locator('[data-testid="exploration-3d-canvas-host"] canvas');
    await expect(canvas3d).toBeVisible({ timeout: 20000 });
    await page.waitForTimeout(700);

    await page.keyboard.press('KeyQ');
    await page.waitForTimeout(160);
    await page.screenshot({ path: 'docs/reports/assets/aux-20/pikachu-thunder-vfx.png' });

    expect(consoleErrors).toEqual([]);
  });
});
