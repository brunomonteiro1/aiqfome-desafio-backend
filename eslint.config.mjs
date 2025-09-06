import pluginJs from '@eslint/js';
import importPlugin from 'eslint-plugin-import';
import unicorn from 'eslint-plugin-unicorn';
import globals from 'globals';
import tseslint from 'typescript-eslint';

/** @type {import('eslint').Linter.Config[]} */
export default [
    { files: ['**/*.{js,mjs,cjs,ts}'] },
    { ignores: ['dist/**'] },
    { languageOptions: { globals: { ...globals.node } } },
    pluginJs.configs.recommended,
    ...tseslint.configs.recommended,
    ...tseslint.configs.strict,
    {
        files: ['**/*.tsx', '**/*.ts'],
        languageOptions: {
            parser: tseslint.parser,
            parserOptions: {
                project: true,
                tsconfigRootDir: import.meta.dirname,
                projectService: true,
            },
        },
        plugins: { import: importPlugin },
        rules: {
            'import/no-default-export': 'error',
            '@typescript-eslint/no-non-null-assertion': 'off',
        },
    },
    {
        plugins: { unicorn },
        rules: {
            'unicorn/filename-case': ['error', { cases: { kebabCase: true } }],
        },
    },
    {
        rules: {
            'no-console': 'warn',
            '@typescript-eslint/no-extraneous-class': 'off',
        },
    },
    {
        files: ['drizzle.config.ts', 'vitest.config.ts'],
        plugins: { import: importPlugin },
        rules: { 'import/no-default-export': 'off' },
    },
    {
        plugins: { import: importPlugin },
        rules: {
            'import/order': [
                'error',
                {
                    groups: [
                        'builtin',
                        'external',
                        'internal',
                        'parent',
                        'sibling',
                        'index',
                        'object',
                        'type',
                    ],
                    'newlines-between': 'always',
                    alphabetize: {
                        order: 'asc',
                        caseInsensitive: true,
                    },
                },
            ],
        },
    },
];
