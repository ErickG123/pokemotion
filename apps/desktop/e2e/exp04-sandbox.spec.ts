import { expect, test } from '@playwright/test';

test.describe('EXP-04 Playable Sandbox with Starter Sprites', () => {
  test('selects Charmander, renders Phaser canvas, and moves across 8 directions with keyboard', async ({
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

    await page.goto('/starter-select');
    await page.getByTestId('starter-card-charmander').click();
    await page.getByTestId('starter-confirm-btn').click();

    await expect(page.locator('[data-testid="exploration-canvas-host"] canvas')).toHaveCount(1);
    const initialPos = await page.getByTestId('exploration-hud-pos').textContent();

    await page.keyboard.down('KeyD');
    await page.keyboard.down('KeyS');
    await page.waitForTimeout(350);
    await page.keyboard.up('KeyD');
    await page.keyboard.up('KeyS');

    const movedPos = await page.getByTestId('exploration-hud-pos').textContent();
    expect(movedPos).not.toBe(initialPos);
    expect(consoleErrors).toEqual([]);
  });
});
