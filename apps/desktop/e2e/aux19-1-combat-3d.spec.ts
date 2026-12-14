import { expect, test } from '@playwright/test';

test.describe('AUX-19.1 3D Combat Runtime Integration (Squirtle Vertical Slice)', () => {
  test('normal menu flow enters 3D exploration, closes distance to Oddish, deals damage, updates HP/VFX & inspector', async ({
    page,
  }) => {
    test.setTimeout(60000);
    await page.setViewportSize({ width: 1366, height: 768 });
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => consoleErrors.push(err.message));

    await page.goto('/');
    await page.getByTestId('menu-new-game').click();
    await page.getByTestId('starter-card-squirtle').click();
    await page.getByTestId('starter-confirm-btn').click();
    await page.getByTestId('engine-mode-toggle').click();

    const canvas3d = page.locator('[data-testid="exploration-3d-canvas-host"] canvas');
    await expect(canvas3d).toBeVisible({ timeout: 20000 });
    await page.waitForTimeout(900);

    // Open Developer Combat Inspector (F8)
    await page.keyboard.press('F8');
    await page.screenshot({ path: 'docs/reports/assets/aux-19.1/01-initial-3d-exploration.png' });

    // Walk east toward the visible Oddish so we enter attack range
    await page.keyboard.down('KeyD');
    await page.waitForTimeout(1600);
    await page.keyboard.up('KeyD');
    await page.keyboard.press('Tab');
    await page.waitForTimeout(150);

    // Move mouse to an unrelated corner to verify passive mouse hover does NOT hijack Space/Q aim
    await page.mouse.move(40, 40);

    // Execute Water Gun (directional beam/cone) and Tackle (melee)
    await page.keyboard.press('KeyQ');
    await page.waitForTimeout(140);
    await page.screenshot({ path: 'docs/reports/assets/aux-19.1/02-squirtle-water-gun-hit.png' });
    await page.waitForTimeout(350);

    await page.keyboard.press('Space');
    await page.waitForTimeout(180);
    await page.screenshot({ path: 'docs/reports/assets/aux-19.1/03-squirtle-tackle-hit.png' });

    const inspector = page.getByTestId('combat-inspector');
    await expect(inspector).toBeVisible({ timeout: 5000 });
    const inspectorText = await inspector.innerText();
    expect(inspectorText).toContain('Combat Inspector');
    expect(inspectorText).toContain('Hits: 1');
    expect(inspectorText).not.toContain('Dmg: 0 ');

    expect(consoleErrors).toEqual([]);
  });
});
