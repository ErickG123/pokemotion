import { expect, test } from '@playwright/test';

test.describe('AUX-07 Environment & World Visual Overhaul', () => {
  for (const vp of [
    { width: 1366, height: 768 },
    { width: 1920, height: 1080 },
  ]) {
    test(`renders overworld-pmd-v2 at ${vp.width}x${vp.height}, moves, attacks, and logs FPS`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      const consoleErrors: string[] = [];
      page.on('console', (msg) => {
        if (msg.type() === 'error') consoleErrors.push(msg.text());
      });
      page.on('pageerror', (err) => consoleErrors.push(err.message));

      await page.goto('/starter-select');
      await page.getByTestId('starter-card-charmander').click();
      await page.getByTestId('starter-confirm-btn').click();

      const canvas = page.locator('[data-testid="exploration-canvas-host"] canvas');
      await expect(canvas).toBeVisible({ timeout: 15000 });
      await page.waitForTimeout(800);

      await page.keyboard.down('KeyD');
      await page.waitForTimeout(450);
      await page.keyboard.up('KeyD');
      await page.keyboard.press('Space');
      await page.waitForTimeout(300);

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

      console.log(`AUX-07 Perf ${vp.width}x${vp.height}:`, JSON.stringify(perf));
      await page.screenshot({
        path: `docs/reports/screenshots/aux07-after-${vp.width}x${vp.height}.png`,
      });
      expect(perf.fps).toBeGreaterThan(10);
      expect(consoleErrors).toEqual([]);
    });
  }
});
