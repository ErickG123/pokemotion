import eslint from '@eslint/js';
import tseslint from 'typescript-eslint';
import angular from 'angular-eslint';

export default tseslint.config(
  {
    ignores: [
      '**/node_modules/**',
      '**/dist/**',
      '**/.angular/**',
      '**/target/**',
      '**/playwright-report/**',
      '**/test-results/**',
      'apps/desktop/src/assets/wasm/**',
    ],
  },
  {
    files: ['**/*.ts'],
    extends: [eslint.configs.recommended, ...tseslint.configs.recommended],
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/consistent-type-imports': [
        'error',
        { prefer: 'type-imports', fixStyle: 'inline-type-imports' },
      ],
      'no-restricted-syntax': [
        'error',
        {
          selector: 'CallExpression[callee.name="setInterval"]',
          message:
            'setInterval is forbidden for simulation loops; use requestAnimationFrame with fixed-step accumulator.',
        },
      ],
    },
  },
  {
    files: ['apps/desktop/src/**/*.ts'],
    extends: [...angular.configs.tsRecommended],
    processor: angular.processInlineTemplates,
    rules: {
      '@angular-eslint/prefer-standalone': 'error',
      'no-restricted-syntax': [
        'error',
        {
          selector:
            'Decorator[expression.callee.name="Component"] Property[key.name=/^(template|styles)$/]',
          message:
            'Inline template and inline styles are forbidden; use external templateUrl and styleUrl.',
        },
        {
          selector: 'CallExpression[callee.name="setInterval"]',
          message:
            'setInterval is forbidden for simulation loops; use requestAnimationFrame with fixed-step accumulator.',
        },
      ],
      '@angular-eslint/component-selector': [
        'error',
        { type: 'element', prefix: 'pm', style: 'kebab-case' },
      ],
      '@angular-eslint/directive-selector': [
        'error',
        { type: 'attribute', prefix: 'pm', style: 'camelCase' },
      ],
    },
  },
  {
    files: ['apps/desktop/src/app/features/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['**/features/*', '../features/*'],
              message: 'Angular features must not import internals of another feature.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['packages/contracts/src/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@pokemotion/*', '@angular/*', 'phaser', '@mediapipe/*'],
              message: '@pokemotion/contracts must have zero internal or framework dependencies.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['packages/*-domain/src/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@angular/*', 'phaser', '@mediapipe/*', '@tauri-apps/*'],
              message: 'Domain packages must remain decoupled from UI, Phaser, MediaPipe, and Tauri.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['apps/desktop/src/**/*.html'],
    extends: [...angular.configs.templateRecommended],
  },
);
