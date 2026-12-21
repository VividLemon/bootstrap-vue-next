import { fileURLToPath } from 'node:url'
import { globalIgnores } from 'eslint/config'
import { defineConfigWithVueTs, vueTsConfigs } from '@vue/eslint-config-typescript'
import pluginVue from 'eslint-plugin-vue'
import pluginVitest from '@vitest/eslint-plugin'
import pluginOxlint from 'eslint-plugin-oxlint'
import skipFormatting from 'eslint-config-prettier/flat'
import globals from 'globals'

// The one ESLint config for the whole workspace. ESLint looks up the nearest eslint.config.* from
// each linted file, and no package has its own, so every package gets these rules. Keep package
// differences here, scoped with `files`, rather than adding package configs.
export default defineConfigWithVueTs(
  {
    name: 'bvn/files-to-lint',
    files: ['**/*.{vue,ts,mts,tsx,js,mjs}'],
  },

  globalIgnores([
    '**/dist/**',
    '**/dist-ssr/**',
    '**/coverage/**',
    '**/.nuxt/**',
    '**/.output/**',
    '**/.vitepress/dist/**',
    '**/.vitepress/cache/**',
    // Rendered as examples on the docs site and in the Copilot instructions
    'apps/docs/**/demo/**',
    '.github/demo/**',
    // Consumer StackBlitz starter for pkg-pr-new, not a workspace member
    'templates/**',
    // Prototype scripts
    'architecture/**',
    // Vendored skills
    'skills/**',
    '.agents/**',
  ]),

  ...pluginVue.configs['flat/recommended'],
  vueTsConfigs.recommended,

  {
    name: 'bvn/node',
    files: ['packages/mcp/**/*.ts', '**/*.config.{ts,mts,js,mjs}'],
    languageOptions: { globals: globals.node },
  },

  {
    name: 'bvn/nuxt-routes',
    // Nuxt names these by file: pages, layouts and the app / error roots
    files: ['packages/nuxt/**/{pages,layouts}/**/*.vue', 'packages/nuxt/**/{app,error}.vue'],
    rules: { 'vue/multi-word-component-names': 'off' },
  },

  {
    ...pluginVitest.configs.recommended,
    name: 'bvn/tests',
    files: ['**/*.spec.{ts,tsx}', '**/*.test.{ts,tsx}', '**/__tests__/**/*.{ts,tsx}'],
    // packages/mcp tests run on node:test, not Vitest
    ignores: ['packages/mcp/**'],
    rules: {
      ...pluginVitest.configs.recommended.rules,
      'vue/one-component-per-file': 'off',
    },
  },

  // Rules Oxlint already runs (the `lint` block of vite.config.ts) are turned off here
  ...(await pluginOxlint.buildFromConfigFile(
    fileURLToPath(new URL('./vite.config.ts', import.meta.url)),
  )),

  {
    name: 'bvn/no-non-null-assertion',
    // `value!` hides a possible null from TypeScript: narrow it, or change the type. Specs may use it.
    // Here and not in Oxlint, as every package lints with ESLint, which also reads Vue templates
    files: ['**/*.{vue,ts,mts,tsx}'],
    ignores: ['**/*.{spec,test}.{ts,tsx}', '**/__tests__/**'],
    rules: {
      '@typescript-eslint/no-non-null-assertion': 'error',
      'vue/no-restricted-syntax': [
        'error',
        { selector: 'TSNonNullExpression', message: 'Forbidden non-null assertion.' },
      ],
    },
  },

  // Oxfmt formats; no ESLint formatting rules
  skipFormatting,
)
