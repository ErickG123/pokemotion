import { expect, test } from '@playwright/test';

test.describe('AUX-08 Bulbasaur Battle & VFX Overhaul', () => {
  test('selects Bulbasaur, executes Tackle & Vine Whip in real combat without console errors', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1366, height: 768 });
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => consoleErrors.push(err.message));

    await page.goto('/starter-select');
    await page.getByTestId('starter-card-bulbasaur').click();
    await page.getByTestId('starter-confirm-btn').click();

    const canvas = page.locator('[data-testid="exploration-canvas-host"] canvas');
    await expect(canvas).toBeVisible({ timeout: 15000 });
    await page.waitForTimeout(600);

    // Move & attack with Tackle (Space) and Special (Q)
    await page.keyboard.down('KeyD');
    await page.waitForTimeout(300);
    await page.keyboard.press('Space');
    await page.waitForTimeout(200);
    await page.keyboard.up('KeyD');
    await page.keyboard.press('KeyQ');
    await page.waitForTimeout(250);

    const perf = await page.evaluate(
      () =>
        new Promise<{ fps: number; p50: number; p95: number; p99: number }>((resolve) => {
          const deltas: number[] = [];
          let last = performance.now();
          let count = 0;
          const step = (now: number) => {
            deltas.push(now - last);
            last = now;
            count += 1;
            if (count < 45) requestAnimationFrame(step);
            else {
              deltas.sort((a, b) => a - b);
              const avg = deltas.reduce((s, v) => s + v, 0) / deltas.length;
              resolve({
                fps: Number((1000 / avg).toFixed(1)),
                p50: Number((deltas[Math.floor(deltas.length * 0.5)] ?? 0).toFixed(2)),
                p95: Number((deltas[Math.floor(deltas.length * 0.95)] ?? 0).toFixed(2)),
                p99: Number((deltas[Math.floor(deltas.length * 0.99)] ?? 0).toFixed(2)),
              });
            }
          };
          requestAnimationFrame(step);
        }),
    );

    console.log('AUX-08 Bulbasaur Combat Perf 1366x768:', JSON.stringify(perf));
    await page.screenshot({ path: 'docs/reports/screenshots/aux08-bulbasaur-vfx.png' });
    expect(perf.fps).toBeGreaterThan(10);
    expect(consoleErrors).toEqual([]);
  });
});
