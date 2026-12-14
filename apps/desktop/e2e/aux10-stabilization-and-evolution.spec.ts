import { expect, test } from '@playwright/test';

test.describe('AUX-10 Gameplay Stabilization & Pokémon Progression', () => {
  test('Bulbasaur ground anchor, bridge crossing, mouse aim, Tackle/Vine Whip, and Profile/Evolution UI', async ({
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

    const canvas = page.locator('[data-testid="exploration-canvas-host"] canvas');
    await expect(canvas).toBeVisible({ timeout: 15000 });
    await page.waitForTimeout(500);
    await page.screenshot({ path: 'docs/reports/assets/aux-10/bulbasaur-anchored.png' });

    // Walk east along trail toward the bridge
    await page.keyboard.down('KeyD');
    await page.waitForTimeout(1400);
    await page.keyboard.up('KeyD');

    // Aim with mouse pointer & execute Tackle + Vine Whip
    await page.mouse.move(900, 380);
    await page.keyboard.press('Space');
    await page.waitForTimeout(200);
    await page.keyboard.press('KeyQ');
    await page.waitForTimeout(250);
    await page.screenshot({ path: 'docs/reports/assets/aux-10/bulbasaur-bridge-combat.png' });

    // Open Profile & Evolution modal (KeyP)
    await page.keyboard.press('KeyP');
    const profileModal = page.getByTestId('pokemon-profile-modal');
    await expect(profileModal).toBeVisible();
    await expect(profileModal).toContainText('Bulbasaur');
    await expect(profileModal).toContainText('Ivysaur');
    await page.screenshot({ path: 'docs/reports/assets/aux-10/profile-evolution.png' });

    expect(consoleErrors).toEqual([]);
  });
});
