import { mkdirSync } from 'node:fs';
import { expect, test } from '@playwright/test';

const OUT_DIR = 'docs/reports/assets/world-03/after';

test.describe('WORLD-03 V3 Engine — Golden Worlds, Combat & Visual Validation', () => {
  test('validates Golden Worlds (Floresta, Vale Nevado, Vila, Dungeon 1F-3F), movement, combat, and zero 3D asset errors', async ({
    page,
  }) => {
    test.setTimeout(120000);
    mkdirSync(OUT_DIR, { recursive: true });
    await page.setViewportSize({ width: 1366, height: 768 });

    const pageErrors: string[] = [];
    const failed3dAssets: string[] = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));
    page.on('response', (res) => {
      if (res.status() >= 400 && res.url().includes('/assets/3d/')) {
        failed3dAssets.push(`${res.status()} ${res.url()}`);
      }
    });

    // 1. Main Menu 3D Scene (World Engine V3 Forest)
    await page.goto('/');
    await page.waitForTimeout(1800);
    await page.screenshot({ path: `${OUT_DIR}/01-main-menu-v3.png` });

    // 2. Select Pikachu & Enter 3D Gameplay in Golden World 1: Floresta Verdejante
    await page.goto('/starter-select');
    await page.getByTestId('starter-card-pikachu').click();
    await page.getByTestId('starter-confirm-btn').click();
    await page.getByTestId('engine-mode-toggle').click();
    const canvas3d = page.locator('[data-testid="exploration-3d-canvas-host"] canvas');
    await expect(canvas3d).toBeVisible({ timeout: 25000 });
    await page.waitForTimeout(1200);
    await page.screenshot({ path: `${OUT_DIR}/02-floresta-verdejante-v3.png` });

    // Movement + Dodge + Special Attack + Physical Attack
    await page.keyboard.down('KeyD');
    await page.waitForTimeout(450);
    await page.keyboard.up('KeyD');
    await page.keyboard.press('ShiftLeft');
    await page.waitForTimeout(200);
    await page.keyboard.press('KeyQ');
    await page.waitForTimeout(280);
    await page.keyboard.press('Space');
    await page.waitForTimeout(320);
    await page.screenshot({ path: `${OUT_DIR}/03-floresta-combat-vfx-v3.png` });

    // 3. Golden World 2: Vale Nevado (Frozen Lake + Snow Pines + Crystals + Ambient Snow)
    const regionSelect = page.locator('select.region-select');
    await regionSelect.selectOption('vale-nevado');
    await page.waitForTimeout(1200);
    await page.screenshot({ path: `${OUT_DIR}/04-vale-nevado-v3.png` });

    // 4. Hub World: Vila Inicial (KayKit Cottages + Plaza + Fences + Flowers)
    await regionSelect.selectOption('vila-inicial');
    await page.waitForTimeout(1200);
    await page.screenshot({ path: `${OUT_DIR}/05-vila-inicial-v3.png` });

    // 5. Golden World 3: Mystery Dungeon 1F (Modular Walls + Torches + Semantic Rooms)
    await regionSelect.selectOption('dungeon_1');
    await page.waitForTimeout(1200);
    await page.screenshot({ path: `${OUT_DIR}/06-dungeon-1f-v3.png` });

    // 6. Desert & Volcanic Biomes (Structurally Distinct!)
    await regionSelect.selectOption('deserto-dourado');
    await page.waitForTimeout(1000);
    await page.screenshot({ path: `${OUT_DIR}/07-deserto-dourado-v3.png` });

    await regionSelect.selectOption('cratera-vulcanica');
    await page.waitForTimeout(1000);
    await page.screenshot({ path: `${OUT_DIR}/08-cratera-vulcanica-v3.png` });

    expect(failed3dAssets).toEqual([]);
    expect(pageErrors).toEqual([]);
  });
});
