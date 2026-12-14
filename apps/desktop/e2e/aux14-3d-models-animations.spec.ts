import { expect, test } from '@playwright/test';

test.describe('AUX-14 Pokemon 3D Models, Proportions, Animations & Live Evolution Swap', () => {
  test('renders real Charmander and Pikachu GLBs and swaps Bulbasaur -> Ivysaur live in 3D without errors', async ({
    page,
  }) => {
    test.setTimeout(60000);
    await page.setViewportSize({ width: 1366, height: 768 });
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => consoleErrors.push(err.message));

    const canvas3d = page.locator('[data-testid="exploration-3d-canvas-host"] canvas');

    // 1. Charmander 3D GLB
    await page.goto('/starter-select');
    await page.getByTestId('starter-card-charmander').click();
    await page.getByTestId('starter-confirm-btn').click();
    await page.getByTestId('engine-mode-toggle').click();
    await expect(canvas3d).toBeVisible({ timeout: 15000 });
    await page.waitForTimeout(800);
    await page.screenshot({ path: 'docs/reports/assets/aux-14/charmander-3d.png' });

    // 2. Pikachu 3D GLB
    await page.goto('/starter-select');
    await page.getByTestId('starter-card-pikachu').click();
    await page.getByTestId('starter-confirm-btn').click();
    await page.getByTestId('engine-mode-toggle').click();
    await expect(canvas3d).toBeVisible({ timeout: 15000 });
    await page.waitForTimeout(800);
    await page.screenshot({ path: 'docs/reports/assets/aux-14/pikachu-3d.png' });

    // 3. Bulbasaur -> Evolve to Ivysaur live in 3D
    await page.goto('/starter-select');
    await page.getByTestId('starter-card-bulbasaur').click();
    await page.getByTestId('starter-confirm-btn').click();
    await page.getByTestId('engine-mode-toggle').click();
    await expect(canvas3d).toBeVisible({ timeout: 15000 });
    await page.waitForTimeout(700);

    await page.keyboard.press('KeyP');
    const modal = page.getByTestId('pokemon-profile-modal');
    await expect(modal).toBeVisible();
    const xpBtn = page.getByTestId('debug-xp-btn');
    const evolveBtn = page.getByTestId('evolve-btn-2');
    for (let i = 0; i < 8 && (await evolveBtn.isDisabled()); i++) {
      await xpBtn.click();
    }
    await evolveBtn.click();
    await expect(page.getByTestId('evolution-status')).toHaveText('evolved');
    await page.keyboard.press('KeyP');
    await expect(page.getByTestId('hud-pokemon-name')).toHaveText('Ivysaur');
    await page.waitForTimeout(900);
    await page.screenshot({ path: 'docs/reports/assets/aux-14/ivysaur-evolved-3d.png' });

    expect(consoleErrors).toEqual([]);
  });
});
