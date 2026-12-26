# Collections performance audit (Set/Map and ES2025 iterator helpers)

Scope: `packages/bootstrap-vue-next/src` (no `*.spec.ts`) at `origin/bootstrap-v6` `99b43d05f`
(2026-12-16). Research only, with no code changes. Five Sonnet subagents fanned out by area. Every
candidate kept below was re-read and checked against the source. Micro-benchmarks ran in Node 26.15 (V8).

## TL;DR

- **Most of the library is already in good shape.** It already uses Sets and Maps where they matter:
  - the orchestrator stores are `shallowReactive(new Map())` per type;
  - `useRegistry` is a `Map<id, …>`;
  - `BFormChips` selection is a `Set<number>`;
  - `BTable` has `fieldByKey` and `objectsMap`;
  - `omit` uses a Set;
  - scrollspy `intersecting` is a Set.
- **The real wins are concentrated in BTable and `useDefaults`.** The biggest one is not a Set/Map
  issue at all. The sort comparator calls `localeCompare(…, undefined, { numeric: true })`, which
  builds a collator on every comparison. Hoisting one `Intl.Collator` makes a 10k-row sort about
  **15× faster** (256 ms → 17 ms per re-sort, and this re-sort runs on every filter keystroke).
- **ES2025 iterator helpers are supported by every target, but they are not a performance tool in
  V8 today.** `arr.values().filter().map().toArray()` measured about **2.3× slower** than
  `arr.filter().map()` at every size from 20 to 100k elements. A plain `for…of` + `push` was
  **3–5× faster** than both. Recommend helpers only for readability or laziness with early exit
  (`take`, `find`, `some`, …). For hot paths, recommend plain loops.
- **No candidate requires a public shape change.** Every Set/Map is internal or derived from a
  public array (`selectedItems`, `expandedItems`, `sortBy`, `filterable`, the accordion model,
  `v-model` arrays). The orchestrator `store` is already a Map and stays one.
  **Nothing goes into `BOOTSTRAP_V6_BREAKING_CHANGES.md`.**

---

## 1. Support floor (iterator helpers and ES2023+ methods)

| Layer                                                                      | Floor                                                                                      | Iterator helpers (ES2025)                                                                                                                                                                                             |
| -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Bootstrap 6.0.0-alpha.2 `.browserslistrc`                                  | Chrome/Edge ≥ 138, Firefox ≥ 147, Safari/iOS ≥ 26 (plus "last 2 major versions, not dead") | ✅ Chrome 122, Firefox 131, Safari 18.4                                                                                                                                                                               |
| Package `engines`                                                          | Node ≥ 24 (root `package.json`)                                                            | ✅ Node 22+ (V8 12.x)                                                                                                                                                                                                 |
| Nuxt / SSR                                                                 | Node ≥ 24                                                                                  | ✅                                                                                                                                                                                                                    |
| Vite lib build (`vite.config.ts`, no `build.target`)                       | Vite 8 default `baseline-widely-available` = chrome111, edge111, firefox114, safari16.4    | ⚠️ below support. This does not matter for the build: Vite/Oxc only lowers _syntax_ and never polyfills built-ins, so the output would call `Iterator.prototype.map` unchanged. The effective floor is Bootstrap 6's. |
| TypeScript `lib` (`tsconfig.app.json` → `@vue/tsconfig/tsconfig.dom.json`) | `["ES2022", "DOM", "DOM.Iterable"]`                                                        | ❌ **Not typed.** You would need to add `"ES2025"` (or at least `"ES2025.Iterator"`, `"ES2023.Array"`) to `tsconfig.app.json` `lib`. TS 6.0.3 ships `lib.es2025.iterator.d.ts`.                                       |

Notes:

- **ES2022 `lib` also hides ES2023 methods.** `findLast`, `findLastIndex`, `toReversed` and
  `toSorted` are untyped today, and the source currently uses none of them. Several "low"
  candidates below would like `findLast`. Bumping `lib` to `ES2023`/`ES2025` is a safe one-line
  change given the floor above. It is internal, but decide it once for the whole package.
  `tsconfig.vitest.json` already uses `ESNEXT`.
- **Vue reactivity interop works.** Vue 3.5's reactive-array `values()` returns the native
  `ArrayIterator` with a patched `next`. Reactive `Map`/`Set` iterators are
  `Object.create(innerIterator)` with an own `next` (`@vue/reactivity` `createIterableMethod`).
  Both keep `Iterator.prototype` in the chain, so `.map()` and similar helpers exist and read the
  wrapped `next`. No polyfill is needed. `Iterator.from` is only needed for hand-made iterables.
- **Set methods (ES2025)** (`isSubsetOf`, `union`, `difference`, …) are within the same floor and
  are typed by `lib.es2025.collection`.

### Benchmark: iterator helpers vs array chains (Node 26.15)

| n       | `filter().map()` | `values().filter().map().toArray()` | `for…of` + `push` |
| ------- | ---------------- | ----------------------------------- | ----------------- |
| 20      | ≈0.4 µs          | ≈1 µs (0.4×)                        | ≈0.6 µs           |
| 1 000   | 9 µs             | 22 µs (0.4×)                        | 2 µs (5×)         |
| 100 000 | 1.04 ms          | 2.36 ms (0.4×)                      | 0.32 ms (3.3×)    |

**Verdict:** helpers save memory but cost time in V8's current implementation, which is generator-like
and not yet inlined. None of the chains found in this audit runs on a collection large enough for the
saved allocation to matter. Every "B" candidate below is therefore expressed as an **array-method or
loop alternative** (`find`, `some`, a single `reduce`, `for…of`), and iterator helpers are listed only
where laziness wins.

---

## 2. Candidates by area (ranked by impact)

Legend:

- **Impact:** H = measurable on realistic inputs; M = scales badly but inputs are usually small;
  L = hygiene.
- **API:** "internal" means no public type or model changes.

### 2.1 BTable / BTableLite (the only real hot paths)

#### H1. Sort comparator builds a collator per comparison

`composables/useTableHelpers.ts:282-284`

```ts
// before
: getStringValue(a, key).localeCompare(getStringValue(b, key), undefined, { numeric: true })
// after: once per computedItems run (or module level, since the locale is `undefined`)
const collator = new Intl.Collator(undefined, { numeric: true })
: collator.compare(getStringValue(a, key), getStringValue(b, key))
```

- **Why it is faster:** `localeCompare` with an options bag must resolve a collator on each call. It
  runs 2 × N log N times per sort.
- **Benchmark:**

  | Rows | Before  | After   | Speedup |
  | ---- | ------- | ------- | ------- |
  | 1k   | 21.2 ms | 1.7 ms  | 12.5×   |
  | 10k  | 256 ms  | 16.8 ms | 15.3×   |

- **When it runs:** `computedItems` recomputes on every `filter` keystroke, every `sortBy` change and
  every `items` change. A sorted, filtered 10k-row table therefore loses about 0.25 s per keystroke
  today.
- **Semantics:** identical, because ECMA-402 defines `localeCompare(b, l, o)` as
  `new Intl.Collator(l, o).compare(this, b)`.
- **API:** internal.

#### H2. Sort: resolve per sort key once, decorate-sort-undecorate (DSU)

`composables/useTableHelpers.ts:147-163, 254-289`

`getStringValue` scans `computedFields.value.find(...)` on each call. The comparator also re-runs
`fieldByKey.get`, `getFieldSort(field)` (spread allocation, `types/TableTypes.ts:141`) and creates
the `getItemVal` closure per comparison per key.

```ts
// before (per comparison)
const field = fieldByKey.value.get(key)
const comparer = getFieldSort(field).compare || sortCompareValue
// after (once per sort)
const plan = sortByItems.map(({ key, order }) => {
  const field = fieldByKey.value.get(key)
  return { key, order, field, comparer: getFieldSort(field).compare || sortCompareValue }
})
// and, for the built-in string path, precompute each item's string once per key:
const strs = plan.map((p) =>
  p.comparer ? null : mappedItems.map((it) => getStringValue(it, p.key)),
)
```

- **Why it is faster:**
  - The `find` → `fieldByKey.get` swap alone is ~1.0× in the benchmark, because F is small and the
    collator dominates.
  - The real gain is DSU. `getStringValue`, including `formatter`/`JSON.stringify` and the
    `byFormatted` path, then runs N times instead of 2N log N times.
  - Benchmark with H1 applied: 1.7 → 1.0 ms at 1k rows. More when formatters are expensive.
- **API:** `getStringValue` is returned from `useTableMapper`. Keep the signature and use `fieldByKey`
  inside it. That `computed` is declared below (`:165`), so move it up.

#### H3. Row selection / expansion membership via `includes`, per row and per cell

`composables/useTableLiteHelpers.ts:151-155` (`useItemTracker.has`)

Callers:

- `BTable.vue:379`: `getRowAttrs`, per row per render;
- `BTable.vue:46`: `:row-selected`, per cell when a `cell()` slot is used;
- `BTableLite.vue:116`: `:expansion-showing`, **per cell, always evaluated**, because slot props
  are computed even with no slot;
- `BTableLite.vue:125`: per row.

```ts
// before
const has = (item) => selectedItems.value.includes(get(item))
// after
const selectedSet = computed(() => new Set(selectedItems.value))
const has = (item) => selectedSet.value.has(get(item))
```

- **Why it is faster:** it goes from O(rows × calls/row × selected) to O(rows × calls/row) plus
  O(selected) once per change.
- **Benchmark** (Set build included):

  | Case                                | Speedup |
  | ----------------------------------- | ------- |
  | 100 rows × 1 call × 1000 selected   | 3.4×    |
  | 100 rows × 10 cells × 1000 selected | 28×     |
  | 1000 rows × 1000 selected           | 11×     |

  Absolute costs are sub-millisecond, but `expandedItems.has` runs per cell on every render.

- **Semantics:** `Set.has` and `includes` both use SameValueZero, so behaviour is identical.
- **Reactivity:** `selectedItems` is replaced on every change, never mutated (see `add`, `remove`,
  `set`), so a `computed` Set is correct.
- **API:** `selectedItems`/`expandedItems` stay array `v-model`s. Internal; one change fixes both
  trackers.

#### M1. Filter: per-entry allocations and scans, per item, per keystroke

`composables/useTableHelpers.ts:197-229`

Per entry of every item, the filter currently:

- allocates `Object.entries(item)`;
- runs `filterableValue.includes(key)`;
- runs `computedFields.value.find(...)` inside `realVal`;
- recomputes `filterResolved.value?.toLowerCase()`.

```ts
// after (hoisted before the reduce)
const filterableSet = filterableValue?.length ? new Set(filterableValue) : undefined
const needle = filterResolved.value?.toLowerCase() ?? ''
for (const key in item) { const val = item[key]; if (… || (filterableSet && !filterableSet.has(key))) continue
  const filterField = fieldByKey.value.get(key); …; if (str.toLowerCase().includes(needle)) return true }
```

- **Benchmark:** 10k items × 10 keys: 3.1 → 1.8 ms (1.7×).
- **API:** internal. `filterable` stays an array prop.

**Behaviour finding (not perf-only):** with a custom `filterFunction`, the call at `:209-211`
sits _inside_ `Object.entries(item).some(...)`. A non-matching item therefore calls the user's
function **once per non-null, non-`_` key**, so 10 calls instead of 1. Hoisting it to one call per
item is ~K× faster. It changes call counts for impure functions, and it changes behaviour for items
whose keys are all null or `_`-prefixed: today the function is never called for those, and the item
is dropped. **This needs a maintainer decision (see Q2).**

#### M2. `mapItem` allocates `Object.keys(item)` per item per recompute

`composables/useTableHelpers.ts:179-183`

```ts
// before
Object.keys(item).some((key) => key.includes('.'))
// after
let dotted = false
for (const key in item)
  if (key.includes('.')) {
    dotted = true
    break
  }
```

This runs on every `computedItems` run, for every item, before filtering. Internal.

#### M3. Per-cell template work in `BTableLite` (O(rows × fields) per render)

`components/BTable/BTableLite.vue:96-123`

- **`formatItem(item, field)` is evaluated twice per cell** (`:109` slot prop and `:119` fallback),
  and `getByFieldKey` once more. A user `formatter` therefore runs twice per cell per render.
  Compute it once: either pass the value through, or evaluate the slot prop only when a cell slot
  exists.
- `` `cell(${field.key})` `` is concatenated and looked up in `slots` up to 3× per cell. A
  `computed` `Map<fieldKey, slotName>` (O(F) per slots/fields change) removes it.
- `getFieldRowClasses(field)` (`:336`) and the `field.isRowHeader` spread allocate per cell but
  depend only on `field`. Precompute them per field in a `computed` Map.
- **API:** internal. This is not strictly Set/Map, but it is the same "index once, look up per
  cell" fix, and it lands in the same PR as H3.

#### L-items (BTable)

- `useTableHelpers.ts:376-390`, selection-diff watcher: `Array.from(old).filter(…).forEach(…)`
  becomes `for (const i of old) if (!nextSelection.has(i)) …`. That is four fewer arrays per
  selection change, O(S).
- `useTableHelpers.ts:455`, range select: `...range.map(get).filter(!selected.has)` becomes one loop.
  Per click.
- `useTableHelpers.ts:701`: `[...sortBy].reverse().find(...)` becomes `findLast` (needs the ES2023
  `lib`). Per click.
- `BTable.vue:426-438`: hoist `[...bTableLiteProps, ...bTableSimpleProps]` to module level. Per
  prop change.
- `useTableHelpers.ts:104` and `BTable.vue:465`: `sortBy.find` per field. With F × S tiny, skip it.

### 2.2 Defaults / per-instance infrastructure (`useDefaults`, all 108 components)

#### H4. `useDefaults` proxy calls `toKebabCase` (2 regex replaces) on prop reads

`composables/useDefaults.ts:45-49, 88-90, 103-114`

The `Proxy` `get` trap runs on **every prop read of every component**, in templates and computeds,
on every render. When the camelCase key is absent from `vnode.props` (the usual case, because the
prop was not passed), it calls `toKebabCase(prop)`.

```ts
// after
const kebabCache = new Map<string, string>()
const kebab = (s: string) => {
  let v = kebabCache.get(s)
  if (v === undefined) kebabCache.set(s, (v = toKebabCase(s)))
  return v
}
```

- **Benchmark:** 100k reads drop from 16.2 ms to 0.48 ms (34× for the lookup step). The key space
  is bounded (prop names only), so an unbounded module-level Map is safe, including under SSR
  because it holds no request data.
- `:107`: `class`/`style` reads build `[defaults, value].filter(...)` per read. Return `propValue`
  directly when `componentDefaults.value?.[prop] == null`.
- `:118-129`: `Object.entries(cd).filter(...)` then `Object.fromEntries(...)` per instance becomes a
  single `for…in`. This is minor, and the effect already short-circuits when `componentDefaults` is
  undefined.
- **API:** internal.

### 2.3 Forms

#### M4. `useFormSelect.normalizeOption` allocates a Set per option

`composables/useFormSelect.ts:65-70`

```ts
// before
const fieldsToOmit = new Set(['label', 'options']); … fieldsToOmit.forEach((f) => delete simpleOption[f])
// after
delete simpleOption.label; delete simpleOption.options
if (labelField) delete simpleOption[labelField]; if (optionsField) delete simpleOption[optionsField]
```

Or build the omit Set once per `propsValue`. This runs per option on every `options` change, so it
matters for country or timezone lists of 200 to 1000 entries. Internal.

#### M5. `BFormChips.tryAdd`: `list.includes(value)` per added value

`components/BFormChips/BFormChips.vue:209, 218-224`

A paste of N values into M chips costs O(N × M). Build `const seen = new Set(list)` in `addAll` and
`seen.add(value)` only after a successful (non-prevented) push. Values are strings, so the semantics
are exact. Internal; impact only on large pastes.

#### L-items (forms)

- `BFormChips.vue:241`: `shift = i - [...removed].filter(r => r < i).length` allocates per selected
  index. Use a counting loop.
- `BFormChips.vue:245`: `[...next].some(...)` becomes a `for…of`, or `!next.isSubsetOf(selected)`
  (ES2025 Set method, typed via `lib`).
- `BFormSelect.vue:101-108`: `hasComplexOptions` is an extra O(n) pre-scan, and the two branches
  nearly duplicate each other. Fold them into one branch, but check that the simple branch's lack of
  nested-option handling stays equivalent.
- `BFormRating.vue:212-228`: `iconColors` recomputes an identical `{class, style}` N times. Compute
  it once and repeat it, after checking that nothing mutates the per-item objects.
- **Rejected:** a Set for native checkbox-group `v-model` membership. Vue uses
  `looseIndexOf`/`looseEqual` (`1` == `'1'`, objects compared by shape), and a Set would change
  matching semantics.

### 2.4 Navigation and selection containers

#### M6. BCarousel: `indexOf` per slide on every active-index change

`components/BCarousel/BCarousel.vue:263`, `BCarouselSlide.vue:47-49`

Each slide's `isActive` computed calls `items.value.indexOf(el)`. That is O(N²) per `activeIndex`
change, including auto-cycle ticks. The alternative is
`const indexByItem = computed(() => { const m = new Map(); items.value.forEach((el, i) => m.set(el, i)); return m })`.

- **Benchmark:** 0.5× at 20 slides (the Map is slower) and 1.3× at 200. **Only worth doing for
  large galleries; drop it otherwise.**
- **Better:** compute the active slide _ref_ once in the parent
  (`activeItem = computed(() => items.value[activeIndex.value])`), and have the slide compare
  `el === parent.activeItem.value`. That is O(1) per slide with no Map.
- **API:** internal. Registry order (DOM order) is unchanged.

#### M7. BCarousel `sortItems` on every `onUpdated`

`components/BCarousel/BCarousel.vue:236-240`

It copies, sorts with `compareDocumentPosition`, then compares, on every update, and an update
happens on every slide change. Check adjacent pairs first: that is N−1 DOM calls and no allocation
in the common already-sorted case. Order semantics are unchanged.

#### M8. Scrollspy sort calls `getBoundingClientRect` inside the comparator

`composables/useScrollspy/index.ts:531`

This is 2 × N log N layout reads per `refresh()`, and `refresh()` runs on mutations when
`watchChanges` is on. Read each `top` once (DSU). `:601`: `sectionEls.includes(lastActive)` becomes
`linkBySection.has(lastActive)`, because that Map already exists in the same refresh.

#### L-items (nav)

- `BAccordion.vue:82-84`: `openIds.value.includes(id.value)` per item. Each item's `open` computed
  re-runs on every model change, so that is O(N × M). A derived `computed(() => new Set(openIds.value))`
  is correct and internal, and the model stays an array. It only matters for 50+ item `free`
  accordions.
- `BTabs.vue:105-125`: `registered()` maps all tabs up to 3× per `activeTab` evaluation. Call it once
  and pass the list in. That is O(N²) at mount through incremental registration. A
  `Map<internalId, …>` registry is possible, since it keeps insertion order, but the copy-on-write
  `shallowRef` is fine for typical tab counts. `tabsInjectionKey` signatures must stay.
- `BPagination.vue:333-350`: `getButtons` is spread → sort → map → filter → map, per Home/End or
  focus. The sort is redundant (refs are in render order) and the last `map` is a cast. Use one loop.
  `:446-451` and `:533` drop the `.filter(x => x !== null)`. All of these lists hold 11 or fewer items.
- `useCarouselEngine.ts:472`: `getItems().map(...)` then `Math.max(...ratios)` then `findIndex`, per
  IntersectionObserver callback. Use a single pass over the NodeList.

### 2.5 Overlays / orchestration / menus

Everything here is already O(1) by id, or the collections are tiny. All items are low impact and
internal.

- `useDialog/index.ts:158-162`, `findMounted`: `.filter(...)[length-1]` becomes `findLast`, or a
  backward loop until `lib` is bumped.
- `BApp/BOrchestrator.vue:117-121`, `toastTarget`: `.map().filter().at(-1)` becomes a backward loop.
- `BMenu.vue:320-325`, `onPortaledTab`: it builds the full tab-stop list, calling `getClientRects()`
  per element, a forced layout, but uses only `[0]` and `.at(-1)`. Scan from the front and from the
  back, stopping early. Runs per Tab key in teleported menus; medium for large menus.
- `useMenuKeyboard.ts:71` + `:49`: `items.includes(target)` and then `indexOf(target)` scan the list
  twice per arrow key. Compute the index once.
- `useComponentToggle/index.ts:59`: dedupe through `filter` + `indexOf`. Use `[...new Set(list)]`
  minus `''`; order is preserved. `:65-68` and `:126`: `.map().filter()` becomes a loop. With 1–5
  ids, this is hygiene only.
- **Leave alone:**
  - orchestrator `store` (`orchestratorShared/index.ts:375-378`): already a Map; public; insertion
    order equals render order;
  - `useDialogStack` (ordered stack, copy-on-write for `shallowRef`);
  - `useShowHide` `triggerRegistry` (1–5 triggers);
  - `useRegistry` instance arrays (order means last mounted wins).

### 2.6 Utils / plugins

There is no `src/directives/` directory on this branch. `omit` already uses a Set, `getResponsiveClasses`
is a single pass, and `createBootstrap`/`useProvideDefaults` run once per app.

- `useBLinkHelper.ts:20-40`: a 19-element literal array is re-created on every `computedLinkProps`
  evaluation. Hoist it to a module constant. Low, but it covers 7 link-capable components.
- `utils/object.ts:40-46`, `pick`: `[...keysToPluck].reduce` copies the input; iterate directly.
  `omit`'s `keysToPluck.map(normalizeKey)` before `new Set` becomes a loop.
- `utils/getSlotElements.ts:3-13`: `reduce`+`concat`, then `filter`, and the only caller
  (`BCarousel.vue:147`) uses `.length`. Make it a counter.
- `utils/filterEvent.ts:31`: `TABLE_TAG_NAMES.indexOf(tagName)` with 3 elements, per table click.
  Fine; optional module-level `Set`.

---

## 3. Cross-cutting trade-offs

- **Reactivity.**
  - Every proposed Set/Map is a `computed` derived from an array that the code _replaces_ (not
    mutates) on change, so no `reactive(new Set())` deep tracking is introduced.
  - Where a registry would become a Map, use `shallowRef(new Map())` + replace, or
    `shallowReactive(new Map())` as the orchestrator does.
  - Avoid `reactive(new Set())` for element or ref values, because it wraps the values it returns.
- **Serialization / SSR.**
  - No Map/Set reaches a prop, emit or `v-model`.
  - The `useDefaults` kebab cache is module-level but holds only static prop names, so it is
    SSR-safe.
  - `Intl.Collator(undefined, …)` uses the host default locale, the same as today's `localeCompare`.
    SSR and client can differ in both, so this introduces no new hydration risk.
- **Order.**
  - Map/Set preserve insertion order.
  - Registries keep their existing order rules: tabs use registration order, carousel and scrollspy
    use DOM order, and dialogs use stack order (LIFO).
  - DSU sort is stable, the same as `Array.prototype.sort`.
- **Readability.** The table changes add a small "plan" step before sort and filter. Everything else
  is a one-line swap.

## 4. Breaking changes

None of the recommended changes alters a public type, model or emit. Nothing needs to be added to
`architecture/BOOTSTRAP_V6_BREAKING_CHANGES.md`.

Two items are _behavioural_ and need a decision first:

- the `filterFunction` call count (M1);
- moving `formatItem` evaluation (M3), which changes how many times a user `formatter` is called,
  from 2 to 1 per cell.

If either ships, add it to the breaking-changes file as a behaviour note (old → new call counts).

## 5. Benchmark

Script: `bench.mjs` in the session scratchpad (Node, no Vue), not committed. It covers:

- sort (H1 and H2);
- filter (M1);
- selection `has` (H3);
- the `useDefaults` kebab cache (H4);
- carousel `indexOf` (M6);
- iterator helpers vs chains.

The numbers are quoted inline above.
