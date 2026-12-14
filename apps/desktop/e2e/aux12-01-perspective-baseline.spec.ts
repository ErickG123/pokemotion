import { expect, test } from '@playwright/test';

test.describe('AUX-12.01 Perspective & Ground-Anchor Baseline A/B', () => {
  test('captures starter baselines (Bulbasaur, Pikachu, Charmander F8 debug) and 2.5D reference region A/B', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1366, height: 768 });
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => consoleErrors.push(err.message));

    // 1. Bulbasaur baseline
    await page.goto('/starter-select');
    await page.getByTestId('starter-card-bulbasaur').click();
    await page.getByTestId('starter-confirm-btn').click();
    const canvas = page.locator('[data-testid="exploration-canvas-host"] canvas');
    await expect(canvas).toBeVisible({ timeout: 15000 });
    await page.waitForTimeout(500);
    await page.screenshot({ path: 'docs/reports/assets/aux-12/01/baseline-bulbasaur.png' });

    // 2. Pikachu baseline (largest transparent bottom margin: 23px)
    await page.goto('/starter-select');
    await page.getByTestId('starter-card-pikachu').click();
    await page.getByTestId('starter-confirm-btn').click();
    await expect(canvas).toBeVisible({ timeout: 15000 });
    await page.waitForTimeout(500);
    await page.screenshot({ path: 'docs/reports/assets/aux-12/01/baseline-pikachu.png' });

    // 3. Charmander baseline + F8 ground-anchor debug markers + Candidate A/B region
    await page.goto('/starter-select');
    await page.getByTestId('starter-card-charmander').click();
    await page.getByTestId('starter-confirm-btn').click();
    await expect(canvas).toBeVisible({ timeout: 15000 });
    await page.waitForTimeout(500);

    await page.keyboard.press('F8');
    await page.waitForTimeout(250);
    await page.screenshot({ path: 'docs/reports/assets/aux-12/01/baseline-charmander-debug.png' });

    const selector = page.getByTestId('region-selector');
    await selector.selectOption('floresta-verdejante-25d-ref');
    await page.waitForTimeout(550);
    await expect(canvas).toBeVisible();
    await page.screenshot({ path: 'docs/reports/assets/aux-12/01/candidate-ref-25d.png' });

    expect(consoleErrors).toEqual([]);
  });
});
