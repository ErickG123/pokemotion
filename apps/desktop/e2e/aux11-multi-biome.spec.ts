import { expect, test } from '@playwright/test';

test.describe('AUX-11 Multi-Biome, Interiors & Dungeon Profiles', () => {
  test('switches across biomes, village cottages, guild interior, and procedural dungeons with zero console errors', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1366, height: 768 });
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
    await page.waitForTimeout(450);

    const selector = page.getByTestId('region-selector');
    await expect(selector).toBeVisible();

    const regionsToVerify: Array<{ id: string; screenshot: string }> = [
      { id: 'vila-inicial', screenshot: 'docs/reports/assets/aux-11/vila-inicial.png' },
      { id: 'deserto-dourado', screenshot: 'docs/reports/assets/aux-11/deserto-dourado.png' },
      { id: 'vale-nevado', screenshot: 'docs/reports/assets/aux-11/vale-nevado.png' },
      { id: 'cratera-vulcanica', screenshot: 'docs/reports/assets/aux-11/cratera-vulcanica.png' },
      { id: 'interior-guilda', screenshot: 'docs/reports/assets/aux-11/interior-guilda.png' },
      { id: 'dungeon_1', screenshot: 'docs/reports/assets/aux-11/dungeon-moss.png' },
    ];

    for (const region of regionsToVerify) {
      await selector.selectOption(region.id);
      await page.waitForTimeout(550);
      await expect(canvas).toBeVisible();
      await page.screenshot({ path: region.screenshot });
    }

    expect(consoleErrors).toEqual([]);
  });
});
