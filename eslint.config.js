const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

const textImport = {
  name: 'react-native',
  importNames: ['Text'],
  message: 'Use Text from @/shared/components/text.',
};

const onlyServiceImports = {
  group: ['**/*-api', '**/*-repository', '**/*-adapter'],
  allowTypeImports: true,
  message: 'Only a service calls the api, the repository and the adapter. Call the service.',
};

const onlyHookImports = {
  group: ['**/*-service'],
  allowTypeImports: true,
  message: 'A screen or component reads data through a hook.',
};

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
        'error',
        {
          groups: [['builtin', 'external'], 'internal', ['sibling', 'index'], 'parent'],
          'newlines-between': 'always',
          alphabetize: { order: 'asc', caseInsensitive: true },
        },
      ],
      'no-restricted-imports': ['error', { paths: [textImport] }],
    },
  },
  {
    files: ['src/**/use-*.ts', 'src/**/*.tsx'],
    rules: {
      'no-restricted-imports': ['error', { paths: [textImport], patterns: [onlyServiceImports] }],
    },
  },
  {
    files: ['src/**/*.tsx'],
    rules: {
      'no-restricted-imports': ['error', { paths: [textImport], patterns: [onlyServiceImports, onlyHookImports] }],
    },
  },
  {
    files: ['src/shared/components/text.tsx'],
    rules: {
      'no-restricted-imports': 'off',
    },
  },
]);
