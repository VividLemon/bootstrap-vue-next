# Spike: `vp pack` as the library build for `bootstrap-vue-next`

Status: spike, uncommitted. Base: `origin/bootstrap-v6` @ `b98abe434`. Date: 2026-12-14.

Question: can `vp pack` (tsdown + rolldown-plugin-dts, using vue-tsc for SFCs) replace
`vp build` (Vite lib mode + `unplugin-dts` + an `afterBuild` that copies `.d.ts` → `.d.mts`)?

**Verdict: GO.** It produces an equivalent `dist`. Three config workarounds are required, and
one small `package.json` change. The declarations are better than today's: the 128 node16
resolution errors that `attw` reports on the current output are gone. Build time drops from
about 7.8 s to 5.5 s.

## Toolchain actually used

| Piece                                          | Version       |
| ---------------------------------------------- | ------------- |
| global `vp` / local `vite-plus`                | 1.9.0 / 1.7.0 |
| tsdown (bundled in `vite-plus` as `vite/pack`) | 0.23.4        |
| rolldown                                       | 1.2.19        |
| vue-tsc / typescript                           | 3.4.x / 6.0.3 |
| `unplugin-vue` (new devDependency)             | 8.0.1         |

CSS support comes with Vite+ (`@tsdown/css` + Lightning CSS), so no extra install is needed.
`sass-embedded` is already a devDependency.

> Docs drift: in tsdown 0.23 the Vue switch is **`dts.vue: true`**, flat on the dts
> options. It is not `dts.tsc.vue`. Using it implies the `tsc` generator.

## Config used

The `pack` block was added next to the existing `build` block in
`packages/bootstrap-vue-next/vite.config.ts`; the `build` block is unchanged.
`components`, `plugins` and `composables` are the existing `processDirectory` maps.

```ts
import VuePack from 'unplugin-vue/rolldown'

const typeEntries = Object.fromEntries(
  readdirSync(resolve(__dirname, 'src/types'))
    .filter((f) => f.endsWith('.ts') && !f.endsWith('.spec.ts') && f !== 'index.ts')
    .map((f) => [`src/types/${basename(f, '.ts')}`, resolve(__dirname, 'src/types', f)]),
)
const external = ['vue', /^@vueuse\//, /^@floating-ui\//, 'reka-ui']

pack: {
  entry: {
    'bootstrap-vue-next': resolve(__dirname, 'src/index.ts'),
    'src/resolvers/index': resolve(__dirname, 'src/resolvers/index.ts'),
    'src/utils/index': resolve(__dirname, 'src/utils/index.ts'),
    ...components, ...plugins, ...composables,
    'src/types/index': resolve(__dirname, 'src/types/index.ts'),
    ...typeEntries,                       // 49 extra entries for exports["./types/*"]
  },
  format: 'esm',
  platform: 'browser',
  define: { 'process.env.NODE_ENV': 'process.env.NODE_ENV' },   // workaround 1
  fixedExtension: true,                   // .mjs / .d.mts natively, so the copy step goes away
  outputOptions: { minifyInternalExports: false },               // workaround 2
  sourcemap: true,
  minify: false,
  clean: true,
  tsconfig: './tsconfig.app.json',
  deps: {
    neverBundle: external,
    dts: { neverBundle: [...external, /^unplugin-vue-components/] }, // type-only import in src/resolvers
  },
  css: {
    fileName: 'bootstrap-vue-next.css',
    splitting: false,
    preprocessorOptions: {
      scss: {
        charset: false,
        silenceDeprecations: ['color-functions', 'global-builtin', 'import'],
        loadPaths: [resolve(__dirname, 'node_modules'), resolve(__dirname, '../../node_modules')], // workaround 3
      },
    },
  },
  plugins: [VuePack({ isProduction: true })],
  dts: { vue: true, tsconfig: './tsconfig.app.json', sourcemap: false },
},
```

The spike also passed `unplugin-vue-components/rolldown` (`ComponentsPack({ dts: false })`).
It turned out to be a no-op (see below), so the block above leaves it out.

`package.json`: the root `types` field and every `exports[*].types` move to wherever
the JS lives (`.d.mts` is emitted next to each entry's `.mjs`):

```diff
-  "types": "./dist/index.d.mts",
+  "types": "./dist/bootstrap-vue-next.d.mts",
-      "types": "./dist/components/*/index.d.mts",
+      "types": "./dist/src/components/*/index.d.mts",
   … the same for components, plugins, composables, resolvers, utils, types, types/*
```

Consumer import specifiers do not change. Only someone who deep-imports declaration files by
path (`bootstrap-vue-next/dist/components/...d.mts`) would notice, and those paths are not in
`exports`.

## Workarounds and why they are needed

1. **`process.env.NODE_ENV` was inlined at library build time.** For browser/neutral
   platforms Rolldown replaces it with `"development"` when not minifying. In
   `src/utils/console.ts` that dead-code-eliminated the `shouldLogToConsole` guard, so dev
   warnings would always fire in consumers' production apps. The identity `define` keeps the
   expression for the consumer's bundler, and the output now matches the baseline.
2. **Mangled type names in consumer hovers.** Shared `.d.mts` chunks re-export as
   `export { Placement as d, … }`, and TS then prints those aliases. For example BTable's
   `color?: s`, `tbody?: tc<Item>`, and `Placement` shown as `d`. Setting
   `minifyInternalExports: false` restores the real names. It applies to JS chunks too
   (longer internal export names, so a few hundred bytes more after consumer minification).
3. **Sass could not resolve `bootstrap/scss/config`.** tsdown's Sass resolver strictly honours
   bootstrap's `exports` map, which does not expose `./scss/*`. Vite's resolver falls back to
   the file system. The `loadPaths` setting covers both the hoisted root `node_modules` and a
   package-local one.

## Parity results

Baseline is `vp build` on the same commit (saved copy). Pack is `vp pack` with the config
above plus the `package.json` change.

| #   | Item                                                                                                                                   | Result              | Notes                                                                                                                                                                                                                                                                                                                                                                   |
| --- | -------------------------------------------------------------------------------------------------------------------------------------- | ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Every `exports` / `types` target resolves (126 subpaths, 201 targets: all components/plugins/composables, all 49 `types/*`, CSS, SCSS) | **PASS**            | 0 missing in both. Pack needs the `types` path change; the old `package.json` against the pack dist does not resolve.                                                                                                                                                                                                                                                   |
| 2   | Exported names per subpath (1,895 name × subpath pairs)                                                                                | **PASS**            | identical sets, no missing or extra names                                                                                                                                                                                                                                                                                                                               |
| 3   | Exported types semantically equal (mutual assignability, baseline vs pack, both packages loaded in one program)                        | **PASS***           | 215 mismatches vs **214 in a control run** (baseline vs a copy of itself). Those 214 are the classes with `private` members (`BvEvent`, `BvTriggerableEvent`, …) and everything that uses them, which never match across two copies. The one extra mismatch is the `Types` namespace, see blocker-lite B1. 164 generic aliases were skipped (they need type arguments). |
| 4   | Generic components (BTable, BTableLite, BFormSelect, …)                                                                                | **PASS**            | they keep their `<Item>` / generic signatures; no export is `any` (the only `any` is `ClassValue`, which is `any` in the baseline too)                                                                                                                                                                                                                                  |
| 5   | `defineSlots` / emits / exposes types (`ComponentEmits`, `ComponentSlots`, `ComponentExposes`, `ComponentProps`)                       | **PASS**            | covered by #3; differences in the printed text are only member ordering                                                                                                                                                                                                                                                                                                 |
| 6   | `declare module 'vue' { GlobalComponents }` augmentation                                                                               | **PASS**            | the same 127 entries, none `any`; the same pre-existing `skipLibCheck: false` diagnostic in both                                                                                                                                                                                                                                                                        |
| 7   | CSS output and file name                                                                                                               | **PASS**            | `dist/bootstrap-vue-next.css`, byte-identical except Vite's trailing `/*$vite$:1*/` marker (31,111 B vs 31,100 B)                                                                                                                                                                                                                                                       |
| 8   | Externals                                                                                                                              | **PASS**            | bare imports in both: `vue`, `@vueuse/core`, `@floating-ui/vue`, `reka-ui`. Nothing else is bundled differently.                                                                                                                                                                                                                                                        |
| 9   | Chunking                                                                                                                               | **PASS**            | 106 shared JS chunks vs 107; same entry layout (`dist/src/**/index.mjs`, `dist/bootstrap-vue-next.mjs`). Pack adds 49 `src/types/*.mjs` entries, 45 of them empty because those modules are type-only, and 53 hashed `.d.mts` chunks.                                                                                                                                   |
| 10  | Tree-shaking per subpath (consumer bundle with rolldown, minified, externals as above)                                                 | **PASS**            | BButton 12,122 → 12,108 B; BTable 36,729 → 37,038 (+0.8%); useToast 33,812 → 33,809; createBootstrap 2,559 → 2,571; whole library 328,620 → 331,086 (+0.8%). Root and deep-subpath imports give the same size in both builds.                                                                                                                                           |
| 11  | Total `dist` size                                                                                                                      | **PASS**            | 3.01 MB → 2.49 MB (313 per-file `.d.ts`+`.d.mts` pairs → 176 bundled `.d.mts`)                                                                                                                                                                                                                                                                                          |
| 12  | Build time (`vp build` vs `vp pack`, 3 runs)                                                                                           | **PASS**            | 7.2 / 7.9 / 7.7 s → 5.3 / 5.7 / 5.5 s wall; peak RSS 1.65 GB → 1.43 GB. In both, about 75% of the time is the declaration step.                                                                                                                                                                                                                                         |
| 13  | `bun run --filter docs type-check` against the pack dist                                                                               | **PASS**            | exit 0. Control: hiding `dist/bootstrap-vue-next.d.mts` gives 287 errors, so the check really reads the dist.                                                                                                                                                                                                                                                           |
| 14  | `vue-tsc --build --force` in `apps/playground` against the pack dist                                                                   | **PASS**            | exit 0 (control: 17 errors with types hidden)                                                                                                                                                                                                                                                                                                                           |
| 15  | `publint` 0.3.25                                                                                                                       | **PASS**            | "All good!" for both                                                                                                                                                                                                                                                                                                                                                    |
| 16  | `attw --profile esm-only`                                                                                                              | **PASS (better)**   | baseline: **128 `InternalResolutionError` under node16**, because the per-file `.d.mts` use extensionless relative imports like `'./composables'`. Pack: 0. Both builds still report the expected `NoResolution` for the `.css`/`.scss` subpaths and `CJSResolvesToESM` (node16-cjs, ignored by the profile).                                                           |
| 17  | Declaration pass fails the build on type errors                                                                                        | n/a (same as today) | `vp pack` exits 0 with a deliberate TS error in a `.vue` file, so keep the parallel `type-check` script                                                                                                                                                                                                                                                                 |

## Blockers

None hard. Two small issues to fix or accept:

- **B1. `type` modifier dropped inside namespace re-exports.** `src/types/index.ts` re-exports
  the runtime functions `isTableField` and `isTableFieldRaw` with `export type { … }`, so they
  are type-only and not in the JS. In the pack `.d.mts`, the namespace object behind
  `export * as Types` (`declare namespace index_d_exports { export { … } }`) loses the `type`
  modifier. As a result `import { Types } from 'bootstrap-vue-next'; Types.isTableField(x)`
  type-checks but is `undefined` at runtime. Top-level `export { type isTableField }` is
  correct. The cleanest fix is in the source: export those two as values, or stop exporting
  them from `types`. Worth reporting upstream to rolldown-plugin-dts.
- **B2. Dangling `//# sourceMappingURL=….d.mts.map`** in the 52 shared `.d.mts` chunks while
  `dts.sourcemap: false`. No map files are emitted. Editors ignore it. Either accept it, or
  turn declaration maps on (they would point at `src/**/*.ts`, which is not published).

Other notes:

- `minifyInternalExports: false` (workaround 2) is global. If rolldown-plugin-dts gets
  per-chunk naming control later, turn it back on for JS.
- `unplugin-vue-components` has no effect on the lib build: no `__unplugin_components_*`
  imports appear in either output. Drop it from the pack plugins. No `src` file imports a
  `.md`, so the `/\.md$/` include of `@vitejs/plugin-vue` has no pack equivalent to port.
- `vite-plugin-vue-devtools` and `server` only matter for `vp dev`. They stay in the Vite
  config, since `vp dev` keeps using the `plugins` / `build` side.

## Migration steps (if go)

1. Add `unplugin-vue` to the lib's devDependencies (done in the spike, via bun; `minimumReleaseAge`
   is respected).
2. Move the `pack` block above into `vite.config.ts`, without `ComponentsPack`, and keep
   workarounds 1–3 with their comments.
3. Remove `build.lib` / `rollupOptions` and the `unplugin-dts` plugin with its `afterBuild`
   `.d.mts` copy step. Keep `vue()` + `Components()` + `vueDevTools()` in `plugins` for
   `vp dev` / `vp test`. Then drop the `unplugin-dts` devDependency.
4. In `package.json`: `"build-only": "vp pack"`, and keep `run-p type-check build-only`. Update
   `types` and every `exports[*].types` to `./dist/bootstrap-vue-next.d.mts` and
   `./dist/src/…`.
5. Fix B1 in `src/types/index.ts`, and decide on B2.
6. Optional: set tsdown's built-in `publint: true` / `attw: { profile: 'esm-only' }` in `pack`
   so they run on every build, replacing the separate `publint` script.
7. Check the `vp run` cache inputs/outputs for `build-only` still hit after the command
   change, and confirm the Nuxt module (`packages/nuxt`) builds and its type tests pass
   against the new `dist`. The spike did not cover the Nuxt module.
8. Breaking-change log (for the v1→v100 skills): **no consumer-facing import change.** Only the
   on-disk declaration layout changes: `dist/index.d.mts` → `dist/bootstrap-vue-next.d.mts`,
   `dist/<area>/…d.mts` → `dist/src/<area>/…d.mts`, per-file declarations → bundled per entry.
   Consumers that use `moduleResolution: node16/nodenext` gain working types.

## How this was measured

Scripts are in the session scratchpad and are not committed:

- `check-exports.cjs`: expands every `exports` key, including wildcards, against `src/`, and
  checks that each target exists.
- `surface.cjs`: uses the TS checker to dump each export's type per subpath, plus `GlobalComponents`.
- `equiv.cjs`: two copies of the package (`bvn-a` / `bvn-b`, with different versions so TS does
  not dedupe them) in one program, with `[A] extends [B] && [B] extends [A]` per export. It is
  run against a baseline-vs-baseline control.
- `treeshake.mjs`: bundles one-import consumers with Rolldown (minify, externals) against each dist.
- `publint` 0.3.25 and `@arethetypeswrong/cli` (via `bunx`) on `npm pack` tarballs of each build.
