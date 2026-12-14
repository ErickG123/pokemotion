import { expect, test } from '@playwright/test';

test.describe('AUX-03 Trainer Guide, Move Dex & VFX Studio', () => {
  test('opens Trainer Guide, filters gestures, runs keyboard practice, and inspects Move Dex VFX', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => consoleErrors.push(err.message));

    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto('/guide');

    await expect(page.getByTestId('gesture-card-closed_fist')).toBeVisible();
    await page.getByTestId('gesture-card-closed_fist').click();
    await page.waitForTimeout(250);
    await page.screenshot({ path: 'docs/reports/screenshots/aux03-trainer-guide.png' });

    await page.getByTestId('guide-practice-btn').click();
    await page.getByTestId('guide-kb-practice-btn').click();
    await expect(page.getByTestId('guide-practice-feedback')).toContainText('Teclado');

    await page.goto('/move-dex');
    await expect(page.getByRole('heading', { name: /Move Dex/ })).toBeVisible();
    await page.waitForTimeout(250);
    await page.screenshot({ path: 'docs/reports/screenshots/aux03-move-dex.png' });

    expect(consoleErrors).toEqual([]);
  });
});
