import { defineConfig } from 'vite-plus'

// Workspace-wide lint and format settings (https://viteplus.dev/guide/monorepo).
// `vp lint`, `vp fmt` and `vp check` only read this root config; package vite.config.ts files
// keep their Vite, Vitest and framework settings. Package differences go in `overrides`.
export default defineConfig({
  fmt: {
    // One style everywhere: Oxfmt's defaults plus these two. Prettier is gone
    semi: false,
    singleQuote: true,
    // Generated (release-please changelogs, the lockfile) or vendored (skills from twbs/bootstrap)
    ignorePatterns: [
      '**/CHANGELOG.md',
      'bun.lock',
      'skills/**',
      '.agents/skills/**',
      'skills-lock.json',
    ],
    overrides: [{ files: ['**/*.css', '**/*.scss', '**/*.html'], options: { singleQuote: false } }],
  },
  lint: {
    // Same settings each package's .oxlintrc.json had (packages/bootstrap-vue-next, apps/docs,
    // apps/playground); not type-aware, since vue-tsc type-checks each package
    plugins: ['eslint', 'typescript', 'unicorn', 'oxc', 'vue', 'vitest'],
    env: { browser: true },
    categories: { correctness: 'error' },
    // templates/vite is the consumer StackBlitz starter for pkg-pr-new (plain Vite, not a
    // workspace member); docs demos (and .github/demo) are rendered as examples; architecture/ holds
    // prototype scripts
    ignorePatterns: [
      'templates/**',
      'apps/docs/**/demo/**',
      // v1 API on purpose
      'apps/docs/src/docs/migration-guide/v1/snippets/**',
      '.github/demo/**',
      'architecture/**',
    ],
    jsPlugins: [{ name: 'vite-plus', specifier: 'vite-plus/oxlint-plugin' }],
    rules: { 'vite-plus/prefer-vite-plus-imports': 'error' },
  },
  // Pre-commit (.vite-hooks/pre-commit runs `vp staged`). One glob so the two commands run one after
  // the other on each file instead of racing: ESLint fixes first, then Oxfmt formats and Oxlint checks
  staged: {
    '*': ['eslint --cache --fix --no-warn-ignored', 'vp check --fix'],
  },
})
