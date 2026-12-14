import { expect, test } from '@playwright/test';

test.describe('AUX-01 Visual, Sprite, Input Mode & Exploration Regression', () => {
  test('validates individual animated starter previews, Floresta Verdejante, webcam prompt, and captures screenshots', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    page.on('pageerror', (err) => {
      consoleErrors.push(err.message);
    });

    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto('/');
    await page.screenshot({ path: 'docs/reports/screenshots/aux01-home.png' });

    await page.getByTestId('menu-new-game').click();
    await expect(page.locator('.starter-card pm-sprite-preview canvas')).toHaveCount(5);
    await page.getByTestId('starter-card-pikachu').click();
    await page.waitForTimeout(250);
    await page.screenshot({ path: 'docs/reports/screenshots/aux01-starter-select.png' });

    await page.getByTestId('starter-confirm-btn').click();
    await expect(page.locator('[data-testid="exploration-canvas-host"] canvas')).toHaveCount(1);
    await page.waitForTimeout(350);

    await page.keyboard.down('KeyD');
    await page.waitForTimeout(300);
    await page.keyboard.up('KeyD');
    await page.screenshot({ path: 'docs/reports/screenshots/aux01-floresta-verdejante.png' });

    // Switch to webcam mode: must prompt explicitly instead of silently falling back
    await page.getByRole('button', { name: 'webcam', exact: true }).click();
    await expect(page.getByTestId('webcam-required-prompt')).toBeVisible();

    // Return to keyboard mode and pause
    await page.getByRole('button', { name: 'keyboard', exact: true }).click();
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('exploration-pause-modal')).toBeVisible();
    await page.getByTestId('exploration-exit-btn').click();

    await page.goto('/assets-viewer');
    await page.waitForTimeout(300);
    await page.screenshot({ path: 'docs/reports/screenshots/aux01-sprite-inspector.png' });

    await page.goto('/observatory');
    await expect(page.getByRole('heading', { name: /Observatory/ })).toBeVisible();

    expect(consoleErrors).toEqual([]);
  });
});
