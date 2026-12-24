import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import tseslint from 'typescript-eslint';
import prettier from 'eslint-config-prettier';

export default tseslint.config(
  { ignores: ['dist', 'node_modules', 'coverage', 'src/types', 'eslint.config.js'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  prettier,
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      ecmaVersion: 2022,
      globals: globals.browser,
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
    },
  },
  // Khóa ranh giới import: features/patterns KHÔNG được import trực tiếp thư viện UI/HTTP/Query.
  {
    files: ['src/features/**/*.{ts,tsx}', 'src/patterns/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: 'antd',
              message: 'Hãy import component bọc từ @/ui thay vì trực tiếp từ antd.',
            },
            {
              name: '@ant-design/icons',
              message: 'Hãy import icon từ @/ui thay vì trực tiếp từ @ant-design/icons.',
            },
            {
              name: 'axios',
              message: 'Hãy dùng httpClient từ @/core/http thay vì axios.',
            },
            {
              name: '@tanstack/react-query',
              message: 'Hãy dùng hook bọc từ @/core/query thay vì @tanstack/react-query.',
            },
          ],
        },
      ],
    },
  },
);
