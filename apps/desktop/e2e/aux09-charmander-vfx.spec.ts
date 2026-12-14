import { expect, test } from '@playwright/test';

test.describe('AUX-09 Real Asset Provenance & Charmander Vertical Flow', () => {
  test('verifies HTTP 200 image/png assets, F8 Runtime Asset Inspector, Scratch & Ember', async ({
    page,
    request,
  }) => {
    await page.setViewportSize({ width: 1366, height: 768 });
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => consoleErrors.push(err.message));

    for (const assetPath of [
      '/assets/environment/atlases/overworld-pmd-v2.png',
      '/assets/vfx/atlases/vfx-pmd-v2.png',
      '/assets/sprites/spritecollab/0004/Idle-Anim.png',
    ]) {
      const res = await request.get(assetPath);
      expect(res.status()).toBe(200);
      expect(res.headers()['content-type']).toContain('image/png');
      const body = await res.body();
      expect(body.byteLength).toBeGreaterThan(500);
    }

    await page.goto('/starter-select');
    await page.getByTestId('starter-card-charmander').click();
    await page.getByTestId('starter-confirm-btn').click();

    await expect(page.locator('[data-testid="exploration-canvas-host"] canvas')).toBeVisible({
      timeout: 15000,
    });
    await page.waitForTimeout(500);
    await page.screenshot({ path: 'docs/reports/assets/aux-09/charmander-floresta-after.png' });

    await page.keyboard.press('F8');
    const inspector = page.getByTestId('runtime-asset-inspector');
    await expect(inspector).toBeVisible();
    await expect(inspector).toContainText('environment.pixelhole.overworld.v2 (ExternalAssetLoaded)');
    await expect(inspector).toContainText('vfx.original.combat.v2 (OriginalAssetLoaded)');
    await expect(inspector).toContainText('Fallbacks: 0');

    await page.keyboard.down('Space');
    await page.waitForTimeout(120);
    await page.keyboard.up('Space');
    await page.waitForTimeout(200);
    await expect(inspector).toContainText('Last Move: scratch');

    await page.keyboard.down('KeyQ');
    await page.waitForTimeout(120);
    await page.keyboard.up('KeyQ');
    await page.waitForTimeout(200);
    await expect(inspector).toContainText('Last Move: ember');
    await expect(inspector).toContainText('VFX: fire_ember');

    await page.screenshot({ path: 'docs/reports/assets/aux-09/charmander-ember-inspector.png' });
    expect(consoleErrors).toEqual([]);
  });
});
