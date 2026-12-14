import { expect, test } from '@playwright/test';

test.describe('AUX-16 Advanced Physics & Pokémon Locomotion 3D', () => {
  test('executes fixed-timestep locomotion, dodge, attack-while-moving, bridge crossing and plateau climbing in 3D', async ({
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
    await page.getByTestId('starter-card-bulbasaur').click();
    await page.getByTestId('starter-confirm-btn').click();
    await page.getByTestId('engine-mode-toggle').click();

    const canvas3d = page.locator('[data-testid="exploration-3d-canvas-host"] canvas');
    await expect(canvas3d).toBeVisible({ timeout: 15000 });
    await page.waitForTimeout(700);

    // Walk east, dodge, and attack while moving
    await page.keyboard.down('KeyD');
    await page.waitForTimeout(450);
    await page.keyboard.press('ShiftLeft');
    await page.waitForTimeout(350);
    await page.keyboard.press('Space');
    await page.waitForTimeout(700);
    await page.keyboard.up('KeyD');
    await page.screenshot({ path: 'docs/reports/assets/aux-16/bulbasaur-bridge-dodge-attack.png' });

    // Switch to plateau map and climb ramp
    const selector = page.getByTestId('region-selector');
    await selector.selectOption('floresta-verdejante-25d-ref');
    await expect(canvas3d).toBeVisible({ timeout: 15000 });
    await page.waitForTimeout(600);
    await page.keyboard.down('KeyW');
    await page.waitForTimeout(900);
    await page.keyboard.up('KeyW');
    await page.screenshot({ path: 'docs/reports/assets/aux-16/bulbasaur-plateau-ramp.png' });

    expect(consoleErrors).toEqual([]);
  });
});
