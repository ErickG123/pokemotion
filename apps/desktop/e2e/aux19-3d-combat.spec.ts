import { expect, test } from '@playwright/test';

test.describe('AUX-19 Advanced Combat & Battle Engine 3D', () => {
  test('executes basic and special moves, target lock and hit resolution without errors', async ({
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
    await page.getByTestId('starter-card-charmander').click();
    await page.getByTestId('starter-confirm-btn').click();
    await page.getByTestId('engine-mode-toggle').click();

    const canvas3d = page.locator('[data-testid="exploration-3d-canvas-host"] canvas');
    await expect(canvas3d).toBeVisible({ timeout: 20000 });
    await page.waitForTimeout(800);

    await page.keyboard.down('KeyD');
    await page.waitForTimeout(700);
    await page.keyboard.up('KeyD');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Space');
    await page.waitForTimeout(250);
    await page.keyboard.press('KeyQ');
    await page.waitForTimeout(700);

    await page.screenshot({ path: 'docs/reports/assets/aux-19/charmander-ember-combat.png' });
    expect(consoleErrors).toEqual([]);
  });
});
