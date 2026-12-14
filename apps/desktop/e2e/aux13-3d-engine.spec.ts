import { expect, test } from '@playwright/test';

test.describe('AUX-13 Full 3D Experimental Mode (Three.js + Rapier3D + Three.Quarks)', () => {
  test('toggles 3D mode, explores Floresta 3D, executes 3D combat VFX, switches to Village/Dungeon 3D, and preserves zero console errors', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1366, height: 768 });
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => consoleErrors.push(err.message));

    await page.goto('/starter-select');
    await page.getByTestId('starter-card-bulbasaur').click();
    await page.getByTestId('starter-confirm-btn').click();

    await expect(page.locator('[data-testid="exploration-canvas-host"] canvas')).toBeVisible({
      timeout: 15000,
    });

    // Switch to 3D Experimental Mode
    await page.getByTestId('engine-mode-toggle').click();
    const canvas3d = page.locator('[data-testid="exploration-3d-canvas-host"] canvas');
    await expect(canvas3d).toBeVisible({ timeout: 15000 });
    await page.waitForTimeout(800);

    // Move east and execute Tackle + Vine Whip with Three.Quarks 3D VFX
    await page.keyboard.down('KeyD');
    await page.waitForTimeout(900);
    await page.keyboard.up('KeyD');
    await page.mouse.move(880, 380);
    await page.keyboard.press('Space');
    await page.waitForTimeout(150);
    await page.keyboard.press('KeyQ');
    await page.waitForTimeout(200);
    await page.screenshot({ path: 'docs/reports/assets/aux-13/floresta-3d-bulbasaur-combat.png' });

    // Switch to 3D Village & 3D Dungeon
    const selector = page.getByTestId('region-selector');
    await selector.selectOption('vila-inicial');
    await expect(canvas3d).toBeVisible({ timeout: 15000 });
    await page.waitForTimeout(700);
    await page.screenshot({ path: 'docs/reports/assets/aux-13/vila-3d.png' });

    await selector.selectOption('dungeon_1');
    await expect(canvas3d).toBeVisible({ timeout: 15000 });
    await page.waitForTimeout(700);
    await page.screenshot({ path: 'docs/reports/assets/aux-13/dungeon-3d.png' });

    expect(consoleErrors).toEqual([]);
  });
});
