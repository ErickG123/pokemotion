import { expect, test } from '@playwright/test';

test.describe('AUX-14.08 Pikachu Anatomical Posture & Locomotion Validation', () => {
  test('renders Pikachu upright on main menu and during idle, walk, dodge and attack in 3D', async ({
    page,
  }) => {
    test.setTimeout(65000);
    await page.setViewportSize({ width: 1366, height: 768 });
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => consoleErrors.push(err.message));

    await page.goto('/');
    await expect(page.locator('[data-testid="main-menu-3d-host"] canvas')).toBeVisible({
      timeout: 20000,
    });
    await page.waitForTimeout(1000);
    await page.screenshot({ path: 'docs/reports/assets/aux-14.08/01-pikachu-menu-upright.png' });

    await page.getByTestId('menu-new-game').click();
    await page.getByTestId('starter-card-pikachu').click();
    await page.getByTestId('starter-confirm-btn').click();
    await page.getByTestId('engine-mode-toggle').click();

    const canvas3d = page.locator('[data-testid="exploration-3d-canvas-host"] canvas');
    await expect(canvas3d).toBeVisible({ timeout: 20000 });
    await page.waitForTimeout(900);
    await page.screenshot({ path: 'docs/reports/assets/aux-14.08/02-pikachu-idle.png' });

    await page.keyboard.down('KeyD');
    await page.waitForTimeout(550);
    await page.screenshot({ path: 'docs/reports/assets/aux-14.08/03-pikachu-walk.png' });
    await page.keyboard.up('KeyD');

    await page.keyboard.press('ShiftLeft');
    await page.waitForTimeout(160);
    await page.keyboard.press('KeyQ');
    await page.waitForTimeout(180);
    await page.screenshot({ path: 'docs/reports/assets/aux-14.08/04-pikachu-attack.png' });

    expect(consoleErrors).toEqual([]);
  });
});
