import { expect, test } from '@playwright/test';

test.describe('AUX-29.3 Main Menu 3D Cinematic Scene & Fidelity', () => {
  test('renders real Three.js 3D clearing with animated Pokemon across viewports, save state & transition', async ({
    page,
  }) => {
    test.setTimeout(60000);
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => consoleErrors.push(err.message));

    await page.setViewportSize({ width: 1366, height: 768 });
    await page.goto('/');

    const menuCanvas = page.locator('[data-testid="main-menu-3d-host"] canvas');
    await expect(menuCanvas).toBeVisible({ timeout: 20000 });
    await page.waitForTimeout(1100);
    await expect(page.getByTestId('menu-continue')).toBeDisabled();
    await expect(page.getByTestId('menu-new-game')).toHaveClass(/primary/);
    await page.screenshot({ path: 'docs/reports/assets/aux-29.3/menu-1366x768-no-save.png' });

    // Multi-resolution checks
    for (const vp of [
      { width: 1024, height: 768 },
      { width: 1280, height: 720 },
      { width: 1920, height: 1080 },
    ]) {
      await page.setViewportSize(vp);
      await page.waitForTimeout(350);
      await expect(menuCanvas).toBeVisible();
      await page.screenshot({
        path: `docs/reports/assets/aux-29.3/menu-${vp.width}x${vp.height}.png`,
      });
    }

    // Verify Developer Mode drawer toggles technical tools cleanly
    await page.setViewportSize({ width: 1366, height: 768 });
    await page.getByTestId('menu-dev-toggle').click();
    await expect(page.getByTestId('menu-dev-drawer')).toBeVisible();

    // Verify Menu with 3D Save
    await page.evaluate(() => {
      localStorage.setItem(
        'pokemotion_save_3d_exp_v1',
        JSON.stringify({
          regionId: 'floresta-verdejante',
          species: '0007',
          x: 272,
          y: 336,
          level: 6,
          defeatedCount: 3,
        }),
      );
    });
    await page.reload();
    await expect(menuCanvas).toBeVisible({ timeout: 20000 });
    await expect(page.getByTestId('menu-continue')).toBeEnabled();
    await expect(page.getByTestId('save-summary')).toContainText('Nv. 6');
    await page.waitForTimeout(900);
    await page.screenshot({ path: 'docs/reports/assets/aux-29.3/menu-1366x768-with-save.png' });

    // Transition to gameplay and back to menu
    await page.getByTestId('menu-continue').click();
    await expect(page.locator('[data-testid="exploration-3d-canvas-host"] canvas')).toBeVisible({
      timeout: 20000,
    });
    await page.goto('/');
    await expect(menuCanvas).toBeVisible({ timeout: 20000 });

    expect(consoleErrors).toEqual([]);
  });
});
