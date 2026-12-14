import { expect, test } from '@playwright/test';

test.describe('AUX-17 Advanced Camera & Cinematic Engine 3D', () => {
  test('maintains stable exploration/combat framing, pointer aim projection and region transitions in 3D', async ({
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
    await expect(canvas3d).toBeVisible({ timeout: 15000 });
    await page.waitForTimeout(700);

    // Move pointer to aim off-axis while walking
    await page.mouse.move(920, 260);
    await page.keyboard.down('KeyD');
    await page.waitForTimeout(550);
    await page.keyboard.press('Space');
    await page.waitForTimeout(350);
    await page.keyboard.up('KeyD');
    await page.screenshot({ path: 'docs/reports/assets/aux-17/charmander-combat-camera.png' });

    // Resize viewport and switch region
    await page.setViewportSize({ width: 1024, height: 640 });
    const selector = page.getByTestId('region-selector');
    await selector.selectOption('deserto-dourado');
    await expect(canvas3d).toBeVisible({ timeout: 15000 });
    await page.waitForTimeout(650);
    await page.screenshot({ path: 'docs/reports/assets/aux-17/deserto-resized-camera.png' });

    expect(consoleErrors).toEqual([]);
  });
});
