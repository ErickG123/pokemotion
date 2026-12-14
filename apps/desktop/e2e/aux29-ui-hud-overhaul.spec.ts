import { expect, test } from '@playwright/test';

test.describe('AUX-29 Game UI/UX, Immersive HUD & Presentation Profiles', () => {
  test('renders main menu, modular HUD profiles (Contextual & Debug) and pause menu without errors', async ({
    page,
  }) => {
    test.setTimeout(60000);
    await page.setViewportSize({ width: 1366, height: 768 });
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => consoleErrors.push(err.message));

    await page.goto('/');
    await expect(page.getByTestId('menu-new-game')).toBeVisible({ timeout: 15000 });
    await page.waitForTimeout(450);
    await page.screenshot({ path: 'docs/reports/assets/aux-29/main-menu.png' });

    await page.getByTestId('menu-new-game').click();
    await page.getByTestId('starter-card-bulbasaur').click();
    await page.getByTestId('starter-confirm-btn').click();
    await page.getByTestId('engine-mode-toggle').click();

    const canvas3d = page.locator('[data-testid="exploration-3d-canvas-host"] canvas');
    await expect(canvas3d).toBeVisible({ timeout: 20000 });
    await page.waitForTimeout(800);
    await page.screenshot({ path: 'docs/reports/assets/aux-29/hud-contextual.png' });

    // Cycle Contextual -> Complete -> Debug
    const cycleBtn = page.getByTestId('hud-profile-cycle-btn');
    await cycleBtn.click();
    await cycleBtn.click();
    await expect(page.getByTestId('hud-debug-strip')).toBeVisible();
    await page.screenshot({ path: 'docs/reports/assets/aux-29/hud-debug.png' });

    // Open Pause Menu
    await page.getByTestId('exploration-pause-btn').click();
    await expect(page.getByTestId('exploration-pause-modal')).toBeVisible();
    await page.screenshot({ path: 'docs/reports/assets/aux-29/pause-menu.png' });

    await page.getByTestId('exploration-resume-btn').click();
    expect(consoleErrors).toEqual([]);
  });
});
