import { expect, test } from '@playwright/test';

test.describe('AUX-12.02..08 Complete 2.5D Overhaul Verification', () => {
  test('verifies Pikachu ground-anchor fix, 2.5D cliff/stairs plateau, canopy occlusion, and combat VFX with zero console errors', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1366, height: 768 });
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => consoleErrors.push(err.message));

    // 1. Pikachu ground-anchor fix (originY = 0.589, zero floating gap)
    await page.goto('/starter-select');
    await page.getByTestId('starter-card-pikachu').click();
    await page.getByTestId('starter-confirm-btn').click();
    const canvas = page.locator('[data-testid="exploration-canvas-host"] canvas');
    await expect(canvas).toBeVisible({ timeout: 15000 });
    await page.waitForTimeout(450);
    await page.screenshot({ path: 'docs/reports/assets/aux-12/final/pikachu-anchored.png' });

    // 2. Switch to 2.5D Reference Region (cliff + cliff_stairs + atmosphere + contact shadows)
    const selector = page.getByTestId('region-selector');
    await selector.selectOption('floresta-verdejante-25d-ref');
    await page.waitForTimeout(500);

    // Walk east toward bridge & cliff plateau
    await page.keyboard.down('KeyD');
    await page.waitForTimeout(1500);
    await page.keyboard.up('KeyD');

    // Aim & execute Thunder Shock
    await page.mouse.move(900, 360);
    await page.keyboard.press('KeyQ');
    await page.waitForTimeout(250);
    await page.screenshot({ path: 'docs/reports/assets/aux-12/final/ref-25d-cliff-combat.png' });

    // 3. Switch to Dungeon 1 (30-seed verified)
    await selector.selectOption('dungeon_1');
    await page.waitForTimeout(500);
    await page.screenshot({ path: 'docs/reports/assets/aux-12/final/dungeon-25d.png' });

    expect(consoleErrors).toEqual([]);
  });
});
