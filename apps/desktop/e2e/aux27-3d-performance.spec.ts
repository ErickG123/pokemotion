import { expect, test } from '@playwright/test';

test.describe('AUX-27 3D Performance & Lifecycle', () => {
  test('handles multiple region switches and clean disposal without console errors', async ({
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
    await expect(canvas3d).toBeVisible({ timeout: 20000 });

    const selector = page.getByTestId('region-selector');
    for (const region of ['deserto-dourado', 'vale-nevado', 'floresta-verdejante-25d-ref', 'floresta-verdejante']) {
      await selector.selectOption(region);
      await expect(canvas3d).toBeVisible({ timeout: 15000 });
      await page.waitForTimeout(350);
    }

    expect(consoleErrors).toEqual([]);
  });
});
