const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*'],
  },
  {
    settings: {
      'import/internal-regex': '^@/',
    },
    rules: {
      'import/order': [
        'warn',
        {
          groups: [['builtin', 'external'], 'internal', ['parent', 'sibling', 'index']],
          'newlines-between': 'always',
          alphabetize: { order: 'asc', caseInsensitive: true },
        },
      ],
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: 'react-native',
              importNames: ['Text'],
              message: 'Use Text from @/shared/components/text.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/**/use-*.ts', 'src/**/*.tsx'],
    rules: {
      '@typescript-eslint/no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['**/*-api', '**/*-repository', '**/*-adapter'],
              allowTypeImports: true,
              message: 'Only a service calls the api, the repository and the adapter. Call the service.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/**/*.tsx'],
    rules: {
      '@typescript-eslint/no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['**/*-api', '**/*-repository', '**/*-adapter'],
              allowTypeImports: true,
              message: 'Only a service calls the api, the repository and the adapter. Call the service.',
            },
            {
              group: ['**/*-service'],
              allowTypeImports: true,
              message: 'A screen or component reads data through a hook.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/shared/components/text.tsx'],
    rules: {
      'no-restricted-imports': 'off',
    },
  },
]);
