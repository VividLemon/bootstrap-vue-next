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
      // Type-level tests (`*.test-d.ts`), checked with vue-tsc as part of the normal run. Keep
      // `tsconfig`: the default is the root tsconfig.json, which contains no files, so the type
      // tests would pass without checking anything
      typecheck: {
        enabled: true,
        checker: 'vue-tsc',
        include: ['src/**/*.test-d.ts'],
        tsconfig: './tsconfig.app.json',
      },
      coverage: {
        provider: 'v8',
        reporter: ['text', 'html'],
      },
    },
  }),
)
