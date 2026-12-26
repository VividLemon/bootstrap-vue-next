# Required props audit

Status: investigation only, nothing changed. Base: `origin/bootstrap-v6` @ `22282fb15` (2026-12-14). PR #244 (BTab `value`) is not merged yet; where it matters this report reads branch `origin/claude/btabs-id-only`.

**Question:** by convention every prop in `packages/bootstrap-vue-next` is optional (`?:` in `types/ComponentProps.ts`, and an entry in each component's `withDefaults`). Which props should be required instead, so that a missing prop fails at compile time rather than rendering something broken?

**Short answer:** very few. Only two props are always needed, have no fallback, and break nothing in our own code when made required:

- `BFormDatalist` `id`
- `BFormSelectOption` `value`

One more, `BFormFloatingLabel` `labelFor`, is broken without the prop, but is better fixed the way `BFormField` already fixes it: generate the id and pass it to the control. Everything else either has a working fallback (a generated id, an injected parent, a slot, a `blank` mode) or has a meaningful empty default. Three defaults are placeholders that should go: `BAvatar` `alt="avatar"`, and `aria-label="Group"` on `BButtonGroup` and on `BButtonToolbar`.

Making a prop required does **not** conflict with the global defaults system for these props: nobody sets an id or an option value globally. It does need one type fix that is worth making anyway (§2.3).

---

## 1. Summary

| Component                                        | Prop                | Current default            | When omitted                                                                                                     | Recommendation                                                                                                      | Breaking?                                                                             |
| ------------------------------------------------ | ------------------- | -------------------------- | ---------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| BFormDatalist (+ Base)                           | `id`                | `undefined` → generated id | `<datalist id="BootstrapVueNext__ID__…">`: nothing can reference it, so the datalist silently does nothing       | **Required**                                                                                                        | Type-level only: code that omitted it never worked                                    |
| BFormSelectOption                                | `value`             | `undefined`                | `<option>Apple</option>`; choosing it sets `v-model` to `undefined`, not `"Apple"` (verified)                    | **Required**                                                                                                        | Yes, for slot-option users who relied on text-as-value (it never worked with v-model) |
| BFormFloatingLabel                               | `labelFor`          | `undefined`                | `<label>` with no `for`: the control has no accessible name and clicking the label does nothing                  | **Keep optional, auto-wire** like BFormField (generate the id, pass it through the slot). Fallback option: required | Not breaking (auto-wire); 2 playground call sites if required                         |
| BFormRadio                                       | `value`             | `true`                     | Two radios with no value both render `value="true"`; clicking the first shows the second as checked (verified)   | **Keep optional** (peers agree); add a dev warning inside a group / shared `name`. Required is an option, see Q2    | Required would break 13 docs and playground call sites                                |
| BFormCheckbox                                    | `value`             | `true`                     | Fine on its own. Inside a group without a value: every box toggles together and the model is `[true]` (verified) | **Keep optional**; dev warning inside a group                                                                       | No                                                                                    |
| BPagination                                      | `totalRows`         | `0`                        | Only the 4 disabled arrow buttons, no page numbers                                                               | **Keep optional** (0 = empty dataset; Reka and PrimeVue are the same). Required is low-cost, see Q3                 | Required: 0 of 30 call sites break                                                    |
| BTableLite                                       | `items`             | `() => []`                 | Empty table                                                                                                      | **Keep optional** (empty is a real state)                                                                           | Required: 0 call sites break; BTable unaffected                                       |
| BImg / BCardImg                                  | `src`               | `undefined`                | `<img class="b-img">` with no src, unless `blank`                                                                | **Keep optional** (`blank` mode, Nuxt `tag`)                                                                        | Required: 28 docs/playground errors **plus the Nuxt module**                          |
| BAvatar                                          | `alt`               | `'avatar'`                 | `alt="avatar"` on every avatar image                                                                             | **Optional, drop the placeholder** (→ `''`, or `undefined`; Q5)                                                     | Yes: changed default                                                                  |
| BButtonGroup                                     | `ariaLabel`         | `'Group'`                  | `role="group" aria-label="Group"`, read out as "Group, group"                                                    | **Optional, drop the placeholder** (→ `undefined`)                                                                  | Yes: changed default / markup                                                         |
| BButtonToolbar                                   | `ariaLabel`         | `'Group'`                  | `role="toolbar" aria-label="Group"`                                                                              | **Optional, drop the placeholder** (→ `undefined`)                                                                  | Yes: changed default / markup                                                         |
| ~830 `prop: undefined` entries in `withDefaults` | (non-Boolean props) | `undefined`                | Same as no entry: Vue already defaults to `undefined`                                                            | **Optional, drop the entries** (lint rule change, §2.2)                                                             | No (internal)                                                                         |

Kept optional because a fallback exists (detail in §4): `BNavbarToggle` `target`, `BFormField` `labelFor`, `BPopover` / `BTooltip` `activator` / `reference`, every component `id` that goes through `useId`, `BTab` / `BAccordionItem` / `BCarouselSlide` `value` (defer to the value-key audit), `BBreadcrumb` `items`, `BTab` / `BAccordionItem` `title`, `BChip` `value`, `BProgressBar` `value`, `BFormStrength` `value`, and every `modelValue`.

---

## 2. Why every prop is optional, and whether "required" conflicts with it

### 2.1 History

- **`9e1732428` (2022-06-29, "All props are considered optional. types/components adjusted to be inline").** Before this commit the hand-written `.d.ts` files declared many props without `?` (`id: string`, `title: string`, `items: Array<BreadcrumbItem>`, `interval: string | number`, …). The components gave them runtime defaults, so the types didn't match what the components accepted. The commit made every prop `?:` so the types matched the runtime. It was a fix for wrong types, not a design decision against required props. Nothing in `architecture/`, `CONTRIBUTING`, or `AGENTS.md` states the rule.
- **`8e73b1770` (2024-05-17, #1889, "use defaults system").** Two years later `useDefaults` was ported from Vuetify's `defaults.ts`. By then every prop was already optional. The defaults system never needed that, but its types assume it (§2.3).
- **Lint keeps it going.** `eslint.config.ts` spreads `pluginVue.configs['flat/recommended']`, which turns on `vue/require-default-prop` (warn). That rule requires a default for every optional non-Boolean prop. Required props are exempt, and so are Boolean props. This is why `withDefaults` lists about 830 `prop: undefined` entries.
  - For non-Boolean props these entries do nothing.
  - For optional **Boolean** props, an explicit `undefined` is meaningful: it stops Vue's Boolean casting to `false`. BFormRadio relies on this, e.g. `button: undefined`, so a radio inherits from its group.
- The 1.x ledger rules already anticipate required props. `BOOTSTRAP_V6_BREAKING_CHANGES.md` lists "newly required prop" under "What counts".

### 2.2 Lint consequences of a required prop

- `vue/no-required-prop-with-default` is on, so a required prop must lose its `withDefaults` entry.
- Optionally, turn off `vue/require-default-prop` and delete the non-Boolean `: undefined` entries. This is a non-breaking cleanup: it doesn't change behavior or the emitted types, and it makes the remaining defaults meaningful. Boolean `undefined` entries must stay.

### 2.3 Global defaults: runtime and types

**Runtime (verified in a scratch spec).** `useDefaults` wraps the _validated_ props in a Proxy. When a prop isn't on the vnode, the Proxy returns `componentDefaults[prop] ?? global[prop] ?? propValue` (`composables/useDefaults.ts:107-120`). Vue's required-prop check runs before that, on the raw vnode props. So a required prop supplied only through `createBootstrap({components: {X: {prop}}})` renders the global value but still warns `[Vue warn]: Missing required prop: "a"`.

Required therefore means "can't be supplied globally". That is fine for instance-specific props (ids, option values, data); it would be wrong for presentation props.

**Types (verified by a trial build).** The defaults object is typed `Partial<BvnComponentProps & {global}>`:

- `BootstrapVueOptions.components` (`types/BootstrapVueOptions.ts:170`)
- `BAppProps.defaults` (`types/ComponentProps.ts:102`)
- `defaultsKey` and `useProvideDefaults`

That `Partial` is **shallow**: each component's value is the full props interface. With `BImg.src` required, `packages/nuxt/src/module.ts:103` (`BImg: { tag: 'NuxtImg', ... }`) fails with TS2322. Any user config such as `components: { BFormSelectOption: { disabled: true } }` would fail the same way.

**Fix, needed before the first required prop lands, non-breaking:**

```ts
export type BvnComponentDefaults = {
  [K in keyof BvnComponentProps]?: Partial<BvnComponentProps[K]>
} & { global?: Record<string, any> }
```

Use it in `BootstrapVueOptions.components`, `BAppProps.defaults` / `mergeDefaults`, `defaultsKey` and `useProvideDefaults`.

**Verdict:** no conflict, as long as (a) required is limited to instance-specific props nobody sets globally, and (b) the defaults type becomes per-component `Partial`. Every candidate in §1 is instance-specific.

### 2.4 How other libraries handle it

Clones taken 2026-12-14: Reka UI 2.12.0, Vuetify 4.4.0, PrimeVue 4.5.5.

| Library      | Required props?                                                                                                                                                                                                                       | Examples                                                                                                                                                                                                                                   | Item keys                     | Radio / checkbox `value`                                        | Pagination total                     | Global per-prop defaults                                                               |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------- | --------------------------------------------------------------- | ------------------------------------ | -------------------------------------------------------------------------------------- |
| **Reka UI**  | Yes. Type-based `defineProps`, so required in TS **and** at runtime                                                                                                                                                                   | `TabsTrigger` / `TabsContent` `value`, `AccordionItem` `value`, `SelectItem` / `ListboxItem` `value`, `MenuRadioItem` `value`, `TagsInputItem` `value`, `StepperItem` `step`, `PaginationRoot` `itemsPerPage`, `SplitterGroup` `direction` | required                      | `Radio` `value?` optional                                       | `total?` optional, default `0`       | None. `ConfigProvider` only has dir / locale / scrollBody / nonce / teleportTo / useId |
| **Vuetify**  | Almost never on public components. `required: true` appears on internal sub-parts: `VSliderThumb`, `VSliderTrack`, `VHeatmapCell`, `VTimePickerClock`, `VLayoutItem.position`, `VInfiniteScrollIntersect.side`, `VCommandPaletteItem` | —                                                                                                                                                                                                                                          | optional, index fallback      | optional; `VSelectionControl` falls back to `true`, same as BVN | —                                    | Yes: the system BVN ported                                                             |
| **PrimeVue** | Never at runtime (no `required: true` in any `Base*.vue`). A few TS-only requirements in the `.d.ts`: `Tab` / `TabPanel` `value: string \| number`, `AccordionPanel` `value`                                                          | —                                                                                                                                                                                                                                          | TS-required, runtime-optional | `RadioButton` `value?` optional                                 | `Paginator` `totalRecords?` optional | Global config (theme / PT)                                                             |

**What we can take from them:**

- Reka requires a prop when it is the item's identity in a keyed collection (`value`).
- Nobody requires presentation props, data arrays, totals, or radio / checkbox values.
- The two libraries with a global defaults system (Vuetify, and BVN since #1889) avoid required props on public components.
- PrimeVue's "required in the `.d.ts` only" is not available to us: our `defineProps<T>()` derives runtime props from the same interface, so TS-required is also runtime-required.

---

## 3. Cross-cutting impact of making any prop required

### 3.1 TypeScript

- **Generic components.** Vue compiles a type-based required generic prop to `{ type: null, required: true }`; verified with `value: T` in a scratch SFC. So `:value="null"` passes and only absence warns. Unions that include `null` compile to `type: [String, Number, null]`, so `null` passes the runtime check. A required `value: T` also helps inference on `BFormSelectOption<T>`.
- **Internal wrappers that forward props** (trial results, §6):
  - `BFormDatalistBase.vue:4` forwards a normalized option union whose group branch has no `value`. Required `BFormSelectOption.value` needs a narrowing there; trivial.
  - `BFormRadioGroupBase` (`v-bind="item"`, `RadioOption.value` already required), `BFormSelectBase`, `BFormSelectOptionGroup` and `BTable → BTableLite` all type-checked as they are.
  - `BImg.src` broke `BCard.vue:5,49`, `BCarouselSlide.vue:15` and `BPlaceholderCard.vue:9`, which forward a possibly-undefined src. This is one more reason `src` stays optional.
- **BTable `items`** is unaffected by a required `BTableLite.items`. BTable omits `items` from its props interface and redeclares it with `defineModel('items')`, so it stays optional there (`provider` users keep working). The docs provider demos type-checked.
- **`BvnComponentProps` / `createBootstrap` / `BApp` defaults:** see §2.3. The type must become per-component `Partial` first.
- **Docs data.** `apps/docs/src/data/components/*.data.ts` has **no required column today**: `PropReference` is `{type, description, default}` (`apps/docs/src/types/index.ts:5`). Required props need:
  - a `required?: boolean` field;
  - a marker in `apps/docs/src/components/ComponentReference.vue`;
  - removal of the prop's `default` entry (for example, `pagination.data.ts:139` `totalRows` `default: 0` if Q3 goes that way).

  If docs-from-source (`DOCS_FROM_SOURCE_INVESTIGATION.md`) lands, it can read the `?` from the types directly.

### 3.2 Runtime, SSR, Nuxt

- Vue's missing-required-prop check runs in **development builds only**, on client and server (`renderToString` warns in dev SSR too). Production builds do nothing. Rendering is unchanged: the prop is simply `undefined`, exactly as today. No hydration impact.
- **Nuxt module:** `packages/nuxt` only registers components and passes `components` defaults through (`runtime/createBootstrap.ts`: BOrchestrator, BApp, BLink; `module.ts`: BImg). None of the recommended required props are touched there. `BImg.src` would be (TS2322 in the trial). Baseline `vue-tsc` in `packages/nuxt` is clean.

---

## 4. Candidates in detail

### 4.1 BFormDatalist `id`: **required**

1. **Where.**
   - Types: `types/ComponentProps.ts:416` (`BFormDatalistBaseProps.id?`) and `:428` (`BFormDatalistProps.id?`).
   - Components: `components/BForm/BFormDatalistBase.vue:34` (`id: undefined`, then `useId(() => props.id, 'datalist')`) and `components/BForm/BFormDatalist.vue:44`.
2. **Default and behavior.** `undefined`, so a generated `BootstrapVueNext__ID__v-0__datalist___` (verified). The id is not exposed, and the `<input list>` that should use it has no way to learn it. A datalist without `id` can never be attached to an input, and nothing warns.
3. **Why required.** Correctness: the element's only job is to be referenced by id. Usage: every real call site in docs, demos, playground and specs passes `id` (the only "missing" hits were prose mentions in `.md`).
4. **TypeScript.**
   - Generic wrapper → Base forward type-checked in the trial.
   - No `createBootstrap` user would set a datalist id globally.
   - Docs: mark `id` required in `form.data.ts` (BFormDatalist section).
5. **Runtime.** Dev warning when missing; SSR and Nuxt unaffected.
6. **Migration and ledger row** (BFormDatalist section):

   | Change           | Before (1.x)                                           | After                                                       | Migration                                                                                | PR  |
   | ---------------- | ------------------------------------------------------ | ----------------------------------------------------------- | ---------------------------------------------------------------------------------------- | --- |
   | `id` is required | `<BFormDatalist :options>` (id generated, unreachable) | `<BFormDatalist id="x" :options>` + `<BFormInput list="x">` | manual: give the datalist the id the input's `list` names (code without it never worked) | —   |

7. **Recommendation:** required. Drop `useId` from BFormDatalistBase.

### 4.2 BFormSelectOption `value`: **required**

1. **Where.** `types/ComponentProps.ts:679` (`BFormSelectOptionProps<T>.value?: T`); `components/BFormSelect/BFormSelectOption.vue:15` (`value: undefined`). Selection test at `:25` (`modelValue === props.value`).
2. **Default and behavior.** `undefined` renders `<option>Apple</option>`. Natively the option's value would be its text. With Vue's select `v-model`, the value is read from `el._value`, so choosing the option sets the model to **`undefined`** (verified). The option can also never show as selected.
3. **Why required.** Correctness: an option exists to carry a value. Reka (`SelectItem`, `ListboxItem`) requires it. Usage: every real call site passes `value` (15 of 15). Placeholder options already write `:value="null"`, which still satisfies a required prop (runtime `type: null`).
4. **TypeScript.**
   - Generic `T` is now inferred from the required value.
   - One internal narrowing is needed in `BFormDatalistBase.vue:4` (trial error TS2345).
   - `BFormSelectBase` / `BFormSelectOptionGroup` forward normalized options, which always carry `value`.
   - Docs: `formSelect.data.ts` (BFormSelectOption `value`) marked required, `default` removed.
5. **Runtime.** Dev warning; SSR and Nuxt unaffected.
6. **Ledger row** (BFormSelect section):

   | Change                                  | Before (1.x)                                                          | After                                                                                          | Migration                                   | PR  |
   | --------------------------------------- | --------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- | ------------------------------------------- | --- |
   | `BFormSelectOption` `value` is required | `<BFormSelectOption>Text</BFormSelectOption>` (model got `undefined`) | `<BFormSelectOption value="text">Text</BFormSelectOption>` (`:value="null"` for a placeholder) | manual: add the value the option stands for | —   |

7. **Recommendation:** required.

### 4.3 BFormFloatingLabel `labelFor`: **keep optional, auto-wire (or required)**

1. **Where.** `types/ComponentProps.ts:306`; `components/BForm/BFormFloatingLabel.vue:19` (`labelFor: undefined`), rendered as `<label :for="props.labelFor">`.
2. **Default and behavior.** `undefined` renders `<label>Email</label><input id="e">` (verified): nothing associates the label with the input. The input has no accessible name and clicking the label doesn't focus it.
3. **Required or not.** This is an a11y failure, so it is a real candidate. But BFormField already solves the same problem without a required prop: `BFormField.vue:61-63` generates the control id (`useId(() => props.labelFor, 'field-control')`) and hands it to the control through the default slot's `props`. BFormFloatingLabel can do the same, and that is not breaking. Usage: 6 call sites pass it, and 2 playground ones (`TFormFloatingLabel.vue:11,19`) don't and are broken today.
4. **TypeScript.**
   - Auto-wire: adds a slot prop and no type break.
   - Required: 2 playground errors in the trial.
   - Docs: `form.data.ts` BFormFloatingLabel.
5. **Runtime.** Auto-wire: none. Required: dev warning.
6. **Ledger row, only if required** (Forms section):

   | Change                                      | Before (1.x)                                          | After                                                                              | Migration                                  | PR  |
   | ------------------------------------------- | ----------------------------------------------------- | ---------------------------------------------------------------------------------- | ------------------------------------------ | --- |
   | `BFormFloatingLabel` `labelFor` is required | `<BFormFloatingLabel label="Email"><BFormInput/></…>` | `<BFormFloatingLabel label="Email" label-for="email"><BFormInput id="email"/></…>` | manual: give the control an id and pass it | —   |

   Auto-wiring needs no row, since it's additive. Add a "changed markup" row only if the generated `for` / `id` counts as markup users target.

7. **Recommendation:** keep optional and auto-wire like BFormField (Q1).

### 4.4 BFormRadio `value`: **keep optional, add a dev warning (required is the alternative)**

1. **Where.** `types/ComponentProps.ts:499`; `components/BFormRadio/BFormRadio.vue:87` (`value: true`).
2. **Default and behavior.** `true`.
   - A standalone radio bound with `v-model` sets the model to `true`.
   - Two radios without values render `value="true"` / `value="true"`. After clicking the first, the **second** shows as checked (verified: `checked [false, true]`). Vue checks every radio whose value equals the model, and the browser keeps the last one checked.
   - Simply dropping the default is not an option: with `undefined`, Vue reads `el._value === undefined`, and `localValue`'s setter ignores `undefined` (`BFormRadio.vue:147-149`), so clicks would do nothing.
3. **Should it be required?** Weighing it up:
   - For: radios exist to pick one of several values, so the `true` default only makes sense for a lone radio, which is rare.
   - Against: Reka (`Radio.value?`), Vuetify (falls back to `true`, like us) and PrimeVue (`RadioButton.value?`) all keep it optional.
   - Usage: 13 call sites omit it, all in visual demos or the playground (`RadioSizing.vue`, `RadioNoLabels.vue`, `InputGroupCustomCheckbox.vue:13`, `TFormRadio.vue` ×7, `migration-data/bformradio.md`). Groups built from `options` always pass values.
4. **TypeScript.** Required: 6 docs + 7 playground errors in the trial; no internal errors (`RadioOption.value` is already required). Docs: `formRadio.data.ts`.
5. **Runtime.** Required: dev warning. A dev warning in the component ("radio without `value` inside a group / sharing a name") catches the actual misuse without breaking the standalone case.
6. **Ledger row, only if required** (BFormRadio section):

   | Change                           | Before (1.x)                             | After                                              | Migration                                                                         | PR  |
   | -------------------------------- | ---------------------------------------- | -------------------------------------------------- | --------------------------------------------------------------------------------- | --- |
   | `value` is required (was `true`) | `<BFormRadio v-model="x">A</BFormRadio>` | `<BFormRadio v-model="x" value="a">A</BFormRadio>` | manual: give each radio the value it selects (`:value="true"` keeps 1.x behavior) | —   |

7. **Recommendation:** keep optional with the `true` default, and add a dev-only warning for value-less radios that share a group or name (Q2).

### 4.5 BFormCheckbox `value`: **keep optional, add a dev warning inside a group**

`types/ComponentProps.ts:349`; `components/BFormCheckbox/BFormCheckbox.vue:105` (`value: true`).

- The default is meaningful for a standalone checkbox (`true` / `uncheckedValue`). 71 call sites rely on it.
- Inside a `BFormCheckboxGroup` without values, both boxes toggle together and the model becomes `[true]` (verified).
- Recommendation: keep it; warn in dev when a grouped checkbox has no `value`. Not breaking.

### 4.6 BPagination `totalRows`: **keep optional (borderline)**

`types/ComponentProps.ts:960`; `components/BPagination/BPagination.vue:82` (`totalRows: DEFAULT_TOTAL_ROWS`, `= 0` at `:539`).

- Without it, the component renders only the four disabled first / prev / next / last buttons and no page numbers (verified). That is the correct rendering of an empty dataset.
- Reka (`total?`, default 0) and PrimeVue (`totalRecords?`) agree.
- All 30 call sites pass it, and making it required broke nothing in the trial. So required is cheap, but buys little: the omission is obvious on first render.
- Ledger row, if required (Q3):

  | Change                  | Before (1.x)                 | After                                        | Migration | PR  |
  | ----------------------- | ---------------------------- | -------------------------------------------- | --------- | --- |
  | `totalRows` is required | `totalRows` defaulted to `0` | must be passed (`:total-rows="0"` for empty) | manual    | —   |

  Plus docs `pagination.data.ts:137-141`.

### 4.7 BTableLite `items`: **keep optional**

`types/ComponentProps.ts:1385`; `components/BTable/BTableLite.vue:240` (`items: () => []`).

- An empty table is a legitimate state, and the empty slot exists for it.
- Making it required broke nothing in the trial and does not affect BTable (whose `items` comes from `defineModel`).
- No a11y or correctness gain. Keep.

### 4.8 BImg / BCardImg `src`: **keep optional**

`types/ComponentProps.ts:1331` (`BImgProps.src?`, inherited by `BCardImgProps` at `:1263`); `components/BImg/BImg.vue:33`.

- Without `src` and without `blank`, it renders `<img class="b-img" loading="eager">`, a broken image (verified).
- But `blank` is a supported no-src mode, and `tag` can swap in `NuxtImg`.
- Making it required gave 28 docs and playground errors (all `blank` demos), 4 internal forwarding errors (BCard ×2, BCarouselSlide, BPlaceholderCard), and the Nuxt module error (§2.3).
- Better: a dev warning when neither `src` nor `blank` is set.

### 4.9 Placeholder defaults to drop

- **BAvatar `alt` = `'avatar'`** (`types/ComponentProps.ts:1141`, `components/BAvatar/BAvatar.vue:30`). Every avatar image gets `alt="avatar"`. Screen readers announce "avatar", which describes the element, not the person. 78 of 89 call sites rely on the default.
  - Option A: default `''`. The image becomes decorative, which is right when a name sits beside it.
  - Option B: `undefined`, so no `alt` attribute. That is an a11y lint failure, so not recommended.

  Ledger row (BAvatar):

  | Change        | Before (1.x)   | After                 | Migration                                                    | PR  |
  | ------------- | -------------- | --------------------- | ------------------------------------------------------------ | --- |
  | `alt` default | `alt="avatar"` | `alt=""` (decorative) | behavior: pass `alt="Jane Doe"` when the avatar stands alone | —   |

- **BButtonGroup / BButtonToolbar `ariaLabel` = `'Group'`** (`types/ComponentProps.ts:1191,1200`; `components/BButton/BButtonGroup.vue:16`, `BButtonToolbar.vue:29`).
  - The defaults render `role="group" aria-label="Group"` and `role="toolbar" aria-label="Group"`, announced as "Group group" / "Group toolbar". They are English-only and say nothing.
  - An unnamed `role="group"` is valid; a toolbar should be named by the user.
  - Change both defaults to `undefined`. 31 of 39 group call sites rely on the default.

  Ledger rows (BButton section):

  | Change                                       | Before (1.x)         | After           | Migration                                          | PR  |
  | -------------------------------------------- | -------------------- | --------------- | -------------------------------------------------- | --- |
  | `BButtonGroup` `ariaLabel` default removed   | `aria-label="Group"` | no `aria-label` | behavior: pass `aria-label` describing the group   | —   |
  | `BButtonToolbar` `ariaLabel` default removed | `aria-label="Group"` | no `aria-label` | behavior: pass `aria-label` describing the toolbar | —   |

- **Not placeholders, keep:**
  - `BPagination` `ariaLabel='Pagination'` (names the `<nav>` landmark).
  - `BCloseButton` `ariaLabel='Close'`, `BNavbarToggle` `label='Toggle navigation'`, `BChip` `dismissLabel='Remove'`.
  - These are real labels and can be translated through global defaults.

- **`prop: undefined` entries (about 830).** For non-Boolean props they exist only to satisfy `vue/require-default-prop` (§2.2). Optional cleanup: turn the rule off, then remove the non-Boolean entries. Keep Boolean `undefined` entries. Nothing user-facing changes, so no ledger row.

### 4.10 Checked and kept optional

| Prop                                                                                                            | Where                                | Fallback                                                                                                                                                                                |
| --------------------------------------------------------------------------------------------------------------- | ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `BNavbarToggle` `target`                                                                                        | `types :856`, `BNavbarToggle.vue:27` | Falls back to the parent `BNavbar`'s drawer id (`:37`)                                                                                                                                  |
| `BFormField` `labelFor`                                                                                         | `types :1712`, `BFormField.vue:52`   | Generated control id passed through the slot (`:61-63`)                                                                                                                                 |
| `BPopover` / `BTooltip` `activator` / `reference`                                                               | `types :1588-1598`                   | `activator` slot **or** prop (XOR, so can't be required). Missing both silently does nothing; a dev warning is the right tool                                                           |
| Every `id` that goes through `useId` (accordion, collapse, dialog, drawer, tabs, toast, menu, form controls, …) | —                                    | Generated; ARIA pairing works                                                                                                                                                           |
| `BTab` / `BAccordionItem` / `BCarouselSlide` `value`                                                            | —                                    | `value ?? id` per `VALUE_KEYED_V_MODELS_AUDIT.md` (branch `claude/elastic-hofstadter-9ee72b`, Q4) and the `claude/btabs-id-only` implementation. Reka requires it; we don't, on purpose |
| `BBreadcrumb` `items`                                                                                           | `types :1166`                        | Default slot alternative                                                                                                                                                                |
| `BTab` / `BAccordionItem` `title`, `BMenu` `text`, `BDialog` / `BDrawer` `title`                                | —                                    | `title` / `button-content` / header slots alternative. An empty title gives an unnamed control; a dev warning could catch it, but not a required prop                                   |
| `BCarouselSlide` `imgSrc` / `imgAlt`                                                                            | `types :1309-1310`                   | Slides can be content-only. `imgAlt` only matters when `imgSrc` is set (a conditional requirement TS props can't express); 38 of 63 slides omit it. Possible dev warning                |
| `BChip` `value`                                                                                                 | `types :726`                         | Slot text; `remove` emits `value ?? ''`                                                                                                                                                 |
| `BProgressBar` `value` (`0`), `BFormStrength` `value` (`''`)                                                    | —                                    | Meaningful empty values                                                                                                                                                                 |
| Every `modelValue`                                                                                              | —                                    | Each has a meaningful empty value (`false`, `0`, `[]`, `null`). None can't render without one                                                                                           |

---

## 5. If the decision is "make X required": implementation checklist

1. Change the per-component defaults type (§2.3) in the same or an earlier PR.
2. In `types/ComponentProps.ts`, change `prop?:` to `prop:`, with a JSDoc line saying why.
3. Remove the prop from the component's `withDefaults` (`vue/no-required-prop-with-default`), and drop any `useId` fallback that existed only for the missing case.
4. Fix internal forwards (BFormDatalistBase narrowing for `BFormSelectOption.value`).
5. Fix docs and playground call sites.
6. Docs data: add `required?: boolean` to `PropReference`, render it in `ComponentReference.vue`, mark the prop, and remove its `default`.
7. Add the old → new row to `architecture/BOOTSTRAP_V6_BREAKING_CHANGES.md` under the component.
8. Run `bun run --filter bootstrap-vue-next test:lint`, `test:unit:ci` and `build`; `bun run --filter docs type-check` (after a package build, since docs resolve `bootstrap-vue-next` through `dist`); playground `vue-tsc --build`; and `vue-tsc --noEmit` in `packages/nuxt`.

---

## 6. Method and evidence

- **Usage counts.** A scratch script matched each component's opening tag (multi-line) across `apps/` and `packages/bootstrap-vue-next/src` (`.vue`, `.ts`) and checked whether the prop or a `v-bind` was present.
- **Behavior.** Throwaway specs (`src/__scratch/*.spec.ts`, deleted) mounted each case: datalist, floating label, BImg, BTableLite, BAccordionItem, BFormSelectOption inside BFormSelect, two radios, two grouped checkboxes, BPagination. They also confirmed:
  - Vue's compiled runtime props for a type-based required generic (`b: {type: null, required: true}`) and nullable union (`c: {type: ["String","Number",null], required: true}`);
  - the missing-prop warning firing even though a `createBootstrap` default supplied the value.
- **Type impact.** A trial made these props required: `BFormDatalist(+Base).id`, `BFormRadio.value`, `BFormSelectOption.value`, `BPagination.totalRows`, `BFormFloatingLabel.labelFor`, `BTableLite.items`, `BImg.src`. It removed their `withDefaults` entries, ran package `vue-tsc`, rebuilt `dist`, and ran docs, playground and Nuxt `vue-tsc`. Then it was reverted and rebuilt from clean source. Errors per prop:

  | Prop                                                            | Package (internal) | Docs | Playground | Nuxt |
  | --------------------------------------------------------------- | ------------------ | ---- | ---------- | ---- |
  | `BImg.src`                                                      | 4                  | 15   | 13         | 1    |
  | `BFormRadio.value`                                              | 0                  | 6    | 7          | 0    |
  | `BFormFloatingLabel.labelFor`                                   | 0                  | 0    | 2          | 0    |
  | `BFormSelectOption.value`                                       | 1                  | 0    | 0          | 0    |
  | `BFormDatalist.id`, `BPagination.totalRows`, `BTableLite.items` | 0                  | 0    | 0          | 0    |

  Nuxt baseline after the revert: 0 errors.

---

## 7. Open questions for the maintainer

1. **BFormFloatingLabel:** auto-wire the label to the control like BFormField (recommended, not breaking), or make `labelFor` required?
2. **BFormRadio `value`:** keep the `true` default and add a dev warning (recommended, matches Reka, Vuetify and PrimeVue), or make it required (13 demo and playground call sites to update)?
3. **BPagination `totalRows`:** keep optional (recommended, matches peers), or required (no call sites break)?
4. **Dev-only warnings** as the alternative to required props: radio or checkbox without `value` in a group, BImg with neither `src` nor `blank`, popover or tooltip with no activator, carousel slide image without `imgAlt`. Worth one small PR?
5. **BAvatar `alt` default:** `''` (decorative, recommended) or `undefined`?
6. **Lint cleanup:** turn off `vue/require-default-prop` and delete the ~830 non-Boolean `prop: undefined` entries, as a separate non-breaking PR?
7. **Per-component `Partial` for the defaults type (§2.3):** do it now regardless? It's needed before any required prop, and it also fixes user configs that set one prop of a component whose interface later gains a required one.
