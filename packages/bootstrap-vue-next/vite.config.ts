import { defineConfig, lazyPlugins, type SassPreprocessorOptions } from 'vite-plus'
import vue from '@vitejs/plugin-vue'
import vuePack from 'unplugin-vue/rolldown'
import Components from 'unplugin-vue-components/vite'

import { readdirSync } from 'node:fs'
import { basename, dirname, extname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import vueDevTools from 'vite-plugin-vue-devtools'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const readFilesInDirectory = (
  dir: string,
  currentDepth: number = 0,
  options: {
    minDepth?: number
    maxDepth?: number
  } = {},
): string[] => {
  const { minDepth = 0, maxDepth = Infinity } = options

  // If current depth exceeds max depth, stop processing
  if (currentDepth > maxDepth) {
    return []
  }

  let result: string[] = []

  const items = readdirSync(dir, { withFileTypes: true })

  for (const item of items) {
    const itemPath = join(dir, item.name)

    if (item.isDirectory()) {
      // Recursively process subdirectories
      if (currentDepth + 1 >= minDepth) {
        result = result.concat(readFilesInDirectory(itemPath, currentDepth + 1, options))
      }
    } else if (item.isFile()) {
      // Collect files if depth is within the range
      if (currentDepth >= minDepth) {
        result.push(itemPath)
      }
    }
  }

  return result
}
const processDirectory = (dirPath: string, baseDir: string): Record<string, string> =>
  readFilesInDirectory(dirPath, undefined, {
    maxDepth: 2,
    minDepth: 1,
  }).reduce(
    (acc, file) => {
      const ext = extname(file)
      const baseName = basename(file, ext)
      const relativePath = relative(__dirname, file)
      const dirPart = relative(dirPath, dirname(file))

      if (
        ext === '.ts' &&
        !file.endsWith('.spec.ts') &&
        !file.includes('/node_modules/') &&
        baseName === 'index'
      ) {
        const key = dirPart ? `${baseDir}/${dirPart}/index` : `${baseDir}/index`
        acc[key] = resolve(__dirname, relativePath)
      }

      return acc
    },
    {} as Record<string, string>,
  )

const components = {
  ...processDirectory(resolve(__dirname, 'src/components'), 'src/components'),
  'src/components/index': resolve(__dirname, 'src/components/index.ts'),
}
const plugins = {
  ...processDirectory(resolve(__dirname, 'src/plugins'), 'src/plugins'),
  'src/plugins/index': resolve(__dirname, 'src/plugins/index.ts'),
}
const composables = {
  ...processDirectory(resolve(__dirname, 'src/composables'), 'src/composables'),
  'src/composables/index': resolve(__dirname, 'src/composables/index.ts'),
}

// `./types/*` is exported per file, so every file in src/types needs its own declaration
const types = Object.fromEntries(
  readdirSync(resolve(__dirname, 'src/types'))
    .filter((file) => extname(file) === '.ts' && !file.endsWith('.spec.ts'))
    .map((file) => [`src/types/${basename(file, '.ts')}`, resolve(__dirname, 'src/types', file)]),
)

// Keep runtime dependencies out of the bundle so consumers' bundlers can dedupe them.
// Everything matched here must be listed in "dependencies" (or be a required peer like vue
// and vanilla-calendar-pro).
const external = ['vue', /^@vueuse\//, /^@floating-ui\//, 'vanilla-calendar-pro']

const scss = {
  charset: false,
  silenceDeprecations: ['color-functions', 'global-builtin', 'import'],
} satisfies SassPreprocessorOptions

export default defineConfig({
  // The library build (`vp pack`). `vp dev` and `vp test` use the Vite options below it
  pack: {
    entry: {
      'bootstrap-vue-next': resolve(__dirname, 'src/index.ts'),
      'src/resolvers/index': resolve(__dirname, 'src/resolvers/index.ts'),
      'src/utils/index': resolve(__dirname, 'src/utils/index.ts'),
      ...components,
      ...plugins,
      ...composables,
      ...types,
    },
    format: 'esm',
    platform: 'browser',
    target: 'baseline-widely-available', // same as Vite's default
    fixedExtension: true, // .mjs and .d.mts
    sourcemap: true,
    tsconfig: './tsconfig.app.json',
    // Rolldown replaces process.env.NODE_ENV for browser builds, which would fix the dev-only
    // warnings (src/utils/console.ts) on or off here. Leave it to the consumer's bundler
    define: { 'process.env.NODE_ENV': 'process.env.NODE_ENV' },
    // Without this, types shared between .d.mts files get names like `t` and `s`, which editors
    // then show to consumers
    outputOptions: { minifyInternalExports: false },
    deps: {
      neverBundle: external,
      // src/resolvers only imports a type from unplugin-vue-components
      dts: { neverBundle: [...external, 'unplugin-vue-components'] },
    },
    css: {
      fileName: 'bootstrap-vue-next.css',
      splitting: false,
      target: false, // as before: Sass output, not rewritten by Lightning CSS
      preprocessorOptions: {
        scss: {
          ...scss,
          // tsdown resolves `bootstrap/scss/config` through Bootstrap's `exports`, which finds no
          // file because the partial is `_config.scss`. Sass itself does find it from here
          loadPaths: [resolve(__dirname, 'node_modules'), resolve(__dirname, '../../node_modules')],
        },
      },
    },
    plugins: [vuePack()],
    dts: { vue: true, tsconfig: './tsconfig.app.json', sourcemap: false },
    hooks: {
      'build:prepare': () => {
        // Vue picks its template compiler by NODE_ENV when it loads, before any hook can set it.
        // The development one ships template comments and `v-if` placeholders to consumers
        if (process.env.NODE_ENV !== 'production') {
          throw new Error('Build with `bun run build-only`, which sets NODE_ENV=production')
        }
      },
    },
  },

  css: {
    preprocessorOptions: {
      scss,
    },
  },

  plugins: lazyPlugins(async () => [
    vueDevTools(),
    vue({
      include: [/\.vue$/, /\.md$/],
    }),
    Components({
      dts: false,
    }),
  ]),

  server: {
    host: true,
  },
})
