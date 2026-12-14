import { defineConfig } from 'vitest/config';
import path from 'node:path';

export default defineConfig({
  resolve: {
    alias: {
      '@pokemotion/contracts': path.resolve(__dirname, 'packages/contracts/src/index.ts'),
      '@pokemotion/pokemon-domain': path.resolve(__dirname, 'packages/pokemon-domain/src/index.ts'),
      '@pokemotion/game-domain': path.resolve(__dirname, 'packages/game-domain/src/index.ts'),
      '@pokemotion/vision-engine': path.resolve(__dirname, 'packages/vision-engine/src/index.ts'),
      '@pokemotion/gesture-engine': path.resolve(__dirname, 'packages/gesture-engine/src/index.ts'),
      '@pokemotion/input-engine': path.resolve(__dirname, 'packages/input-engine/src/index.ts'),
      '@pokemotion/game-engine': path.resolve(__dirname, 'packages/game-engine/src/index.ts'),
      '@pokemotion/asset-engine': path.resolve(__dirname, 'packages/asset-engine/src/index.ts'),
      '@pokemotion/world-engine': path.resolve(__dirname, 'packages/world-engine/src/index.ts'),
      '@pokemotion/battle-engine': path.resolve(__dirname, 'packages/battle-engine/src/index.ts'),
    },
  },
  test: {
    include: ['packages/**/*.spec.ts'],
    environment: 'node',
  },
});
