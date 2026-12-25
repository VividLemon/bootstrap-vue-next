import { fileURLToPath } from 'node:url'
import { configDefaults, defineConfig, mergeConfig } from 'vite-plus'
import viteConfig from './vite.config'

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      environment: 'happy-dom',
      exclude: [...configDefaults.exclude, 'e2e/**'],
      root: fileURLToPath(new URL('./', import.meta.url)),
      // Type-level tests (`*.test-d.ts`), checked with vue-tsc as part of the normal run
      typecheck: {
        enabled: true,
        checker: 'vue-tsc',
        include: ['tests/types/**/*.test-d.ts'],
        tsconfig: fileURLToPath(new URL('./tsconfig.type-tests.json', import.meta.url)),
      },
      coverage: {
        provider: 'v8',
        reporter: ['text', 'html'],
      },
    },
  }),
)
