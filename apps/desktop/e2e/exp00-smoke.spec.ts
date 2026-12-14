import { expect, test } from '@playwright/test';

test.describe('EXP-00 App Shell & Spikes Smoke', () => {
  test('renders environment diagnostics, switches language, verifies local WASM, and moves Phaser marker with keyboard', async ({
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

    await page.goto('/diagnostics');

    await expect(page.getByRole('heading', { name: 'PokéMotion' })).toBeVisible();
    await expect(page.getByTestId('wasm-status-badge')).toContainText('Pronto', {
      timeout: 15000,
    });

    await page.getByTestId('lang-en-btn').click();
    await expect(page.getByRole('heading', { name: 'Environment Diagnostics' })).toBeVisible();
    await page.getByTestId('lang-pt-btn').click();

    await expect(page.getByTestId('camera-status-badge')).toContainText('Aguardando consentimento');

    await page.getByTestId('mediapipe-probe-btn').click();
    await expect(page.getByTestId('mediapipe-probe-result')).toContainText('ready', {
      timeout: 15000,
    });

    const canvas = page.locator('[data-testid="phaser-canvas-host"] canvas');
    await expect(canvas).toBeVisible({ timeout: 15000 });

    const initialPos = await page.getByTestId('phaser-pos').textContent();
    await page.keyboard.down('KeyD');
    await page.waitForTimeout(350);
    await page.keyboard.up('KeyD');

    const movedPos = await page.getByTestId('phaser-pos').textContent();
    expect(movedPos).not.toBe(initialPos);
    expect(consoleErrors).toEqual([]);
  });
});
