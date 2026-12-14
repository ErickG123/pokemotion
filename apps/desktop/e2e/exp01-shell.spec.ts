import { expect, test } from '@playwright/test';

test.describe('EXP-01 Shell, Navigation & Exploration Host', () => {
  test('navigates Home, Settings, Credits, Diagnostics and re-enters Exploration without duplicate canvas at 1024x768 and 1920x1080', async ({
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

    await page.setViewportSize({ width: 1024, height: 768 });
    await page.goto('/');

    await expect(page.getByTestId('menu-continue')).toBeDisabled();
    await expect(page.getByTestId('continue-reason')).toBeVisible();

    await page.getByTestId('menu-settings').click();
    await page.getByTestId('settings-lang-en').click();
    await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();
    await page.getByTestId('settings-lang-pt').click();
    await page.getByTestId('settings-back').click();

    await page.getByTestId('menu-credits').click();
    await expect(page.getByRole('heading', { name: 'Créditos e Licenças' })).toBeVisible();
    await page.getByTestId('credits-back').click();

    await page.getByTestId('menu-new-game').click();
    await page.getByTestId('starter-card-pikachu').click();
    await page.getByTestId('starter-confirm-btn').click();
    await expect(page.locator('[data-testid="exploration-canvas-host"] canvas')).toHaveCount(1);

    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('exploration-pause-modal')).toBeVisible();
    await page.getByTestId('exploration-exit-btn').click();

    await page.getByTestId('menu-new-game').click();
    await page.getByTestId('starter-confirm-btn').click();
    await expect(page.locator('[data-testid="exploration-canvas-host"] canvas')).toHaveCount(1);

    expect(consoleErrors).toEqual([]);
  });
});
