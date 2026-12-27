# Value-keyed v-models — library-wide audit

Investigation only, no code changed. Base: `origin/bootstrap-v6` @ `22282fb15` (#241). Open PRs read as they stand: #244 (`claude/btabs-id-only`, BTabs id-only), #240 (BCombobox), #243 (BDatepicker). Related: `architecture/ID_BASED_V_MODELS.md` (decisions 2026-11-09), #193 (BAccordion ids-only, merged), and the child-side audit `architecture/CHILD_SELECTION_MODELS_AUDIT.md` (worktree `dazzling-jang-db0329`, uncommitted, not on any branch).

## Question

During the #244 review the maintainer agreed that a dedicated `value` prop on the child is a better selection key than the DOM `id`. Proposal for BTabs:

- `BTab` gets `value` (`string | number`, or generic);
- the BTabs `v-model` holds the active tab's `value`;
- a tab without `value` falls back to its id (explicit or generated), so `<BTab id="x">` + `v-model="'x'"` keeps working;
- `activate-tab` payload → `{ newValue, prevValue, event }`;
- the URL hash stays id-based.

Which other parent / child pairs should follow, and with which rules?

## Summary

Only **three** pairs have a parent model that selects child components: **BTabs / BTab**, **BAccordion / BAccordionItem** and **BCarousel / BCarouselSlide**. They should all use the same rule (below). Everything else either already uses `value` (radio, checkbox, select, combobox: the precedent), holds a plain value that is not a child (pagination, stepper), or has no parent selection model at all (list group, nav, button group, menu).

| Component pair                     | Keyed by today                                                              | Recommended key          | Fallback                           | Breaking vs 1.x?                                                                  | Notes                                                                                           |
| ---------------------------------- | --------------------------------------------------------------------------- | ------------------------ | ---------------------------------- | --------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| BTabs / BTab                       | tab **id** (#244); id + index on base                                       | `BTab` `value`           | tab id (explicit or generated)     | only the `activate-tab` payload (`newTabId`/`prevTabId` → `newValue`/`prevValue`) | fold into #244 before it merges, so users see one change                                        |
| BAccordion / BAccordionItem        | item **id** (#193)                                                          | `BAccordionItem` `value` | item id                            | no (additive; type widens `string` → `string \| number`)                          | item's own boolean `v-model` is a separate question (child audit Q1)                            |
| BCarousel / BCarouselSlide         | slide **index** (ID_BASED Q1-A "switch to ids" not done)                    | `BCarouselSlide` `value` | slide id (Q-C1 alternative: index) | yes, already decided (index → key)                                                | do it in the Q1-A PR; `to(value)`; `BvCarouselEvent` gains `fromValue`/`toValue` (not `fromId`) |
| BFormRadioGroup / BFormRadio       | **value** (`value` prop, options `value` field)                             | keep                     | `value` default `true`             | no                                                                                | precedent                                                                                       |
| BFormCheckboxGroup / BFormCheckbox | **value**                                                                   | keep                     | `value` default `true`             | no                                                                                | precedent                                                                                       |
| BFormSelect / BFormSelectOption    | **value** (generic `T`)                                                     | keep                     | —                                  | no                                                                                | precedent; option is `generic="T"`                                                              |
| BCombobox (#240) / options         | **value** (`options` + `fields.value`)                                      | keep                     | option text/primitive              | no                                                                                | single component, no child components                                                           |
| BStepper / BStepperItem            | **index** (documented exception, ID_BASED Q2-A)                             | keep index               | —                                  | no                                                                                | ordered progress; Reka's Stepper is also numeric (`step: number`)                               |
| BPagination                        | page **number** (a value, not a child)                                      | keep                     | —                                  | no                                                                                | page items are internal markup                                                                  |
| BListGroup / BListGroupItem        | no parent model (`active` prop per item)                                    | n/a                      | —                                  | no                                                                                | a "selected item" model would be a new feature; if ever added, use `value`                      |
| BNav / BNavItem                    | no parent model (`active` prop + router)                                    | n/a                      | —                                  | no                                                                                | same                                                                                            |
| BButtonGroup / BButton (`pressed`) | no parent model (`buttonGroupKey = true`)                                   | n/a                      | —                                  | no                                                                                | grouped toggles = BFormRadio/CheckboxGroup `buttons`                                            |
| BMenu / BMenuItem, BSubmenu        | no selection model (`selected` boolean per item; BMenu model is visibility) | n/a                      | —                                  | no                                                                                | a radio-menu model would be a new feature                                                       |
| BDatepicker (#243)                 | date value                                                                  | keep                     | —                                  | no                                                                                | no child components                                                                             |

**Proposed library-wide rule** (replaces rule 1 of `ID_BASED_V_MODELS.md`):

> A parent whose `v-model` selects child **components** keys them by the child's `value` prop. A child without `value` is keyed by its `id` (explicit, else generated). The key type is `string | number`, compared with `===`. DOM ids (ARIA pairs, the URL hash) never depend on `value`. Positional state is the one documented exception (BStepper). Event payloads carry the key as `…Value` fields.

**`ID_BASED_V_MODELS.md`:** don't throw it away; amend it into a value-keyed plan (new rules section, a "superseded by" note on rule 1/3, the Q1/Q3 decisions restated with `value`). Most of its reasoning (one model, no index sync, payloads id-first) still holds; only the key changes. Optionally rename to `KEYED_V_MODELS.md`. See Q7.

---

## 1. What each model is keyed by today

### BTabs / BTab — id (#244), id + index on base

- Base: `BTabsProps.modelValue?: string` + `index?: number` (`types/ComponentProps.ts`, BTabsProps), `tabs.data.ts:24` ("zero-based index") and `:95-98` ("ID of the active tab"); payload `{ newTabId, prevTabId, newTabIndex, prevTabIndex, event }` (`tabs.data.ts:182-189`, `types/ComponentEmits.ts:167`).
- #244 (`claude/btabs-id-only`): `modelValue` is the tab id only (`BTabs.vue:95-98`); `activeId` computed looks the tab up by `tab.id === modelValue` (`BTabs.vue:112-120`); `requestActivate(id)` emits `{ newTabId, prevTabId, event }` (`BTabs.vue:181-194`); hash lookup by pane id (`BTabs.vue:241-252`). `BTab` registers `{ internalId, id: computedId, buttonId, … }` (`BTab.vue:60-76`) where `computedId = props.id ?? internalId` (`BTab.vue:48-49`); `isActive = activeId === computedId` (`BTab.vue:82`). `TabType` has no key field besides `id` (`types/Tab.ts`).

### BAccordion / BAccordionItem — id (#193)

- `AccordionModelValue<Free> = Free extends true ? readonly string[] : string` (`types/ComponentProps.ts:229-231`), generic `Free` on `BAccordion.vue:7`.
- `openIds` / `setOpenIds` / `bindItem(id)` (`BAccordion.vue:57-94`); item binds with `computedId = useId(() => props.id, 'accordion_item')` (`BAccordionItem.vue:58-61`).
- The item also has its own boolean `v-model` synced both ways (`BAccordionItem.vue:52-74`) — the subject of the child audit, orthogonal to the key.

### BCarousel / BCarouselSlide — index

- `defineModel` `number`, default `0` (`BCarousel.vue:137`); `activeIndex` mirrors it with two watchers and a revert (`BCarousel.vue:150`, `:189-197`); `slideCount` from slot vnodes (`:147`); indicators are positional (`:30-37`); exposed `to(index)` (`:280-285`); `BvCarouselEvent { from, to, direction }` are indexes (`utils/classes.ts:100-119`); `carousel.data.ts:101-105`.
- `BCarouselSlide` has `id` (`BCarouselSlide.vue:30-40`) and computes `isActive` from its registered position (`:47`).
- `ID_BASED_V_MODELS.md` decided (Q1-A) to switch to slide ids and add `fromId` / `toId` (Q3-B). The G5 rewrite shipped without it (child audit §3).

### Value precedent — radio, checkbox, select, combobox

- `BFormRadio` `value?: RadioValue` (`types/ComponentProps.ts:480-499`), rendered as `<input :value>` (`BFormRadio.vue:24`); `RadioValue = boolean | string | readonly unknown[] | Readonly<Record<string, unknown>> | number | null` (`types/RadioTypes.ts:1`).
- `BFormCheckbox` `value` + `uncheckedValue` (`types/ComponentProps.ts:321-349`, `BFormCheckbox.vue:32-33`); `CheckboxValue` includes arrays, sets, objects (`types/CheckboxTypes.ts`).
- Groups: generic `Options`, model `OptionsValues<Options>` (`BFormRadioGroup.vue:24`, `:78`; `BFormCheckboxGroup.vue:24`, `:82`), option shape `{ text, value, disabled }` (`RadioTypes.ts`).
- `BFormSelectOption` is `generic="T"` with `value?: T` (`BFormSelectOption.vue:7`, `types/ComponentProps.ts:677-679`), selected via `===` (`BFormSelectOption.vue:25`).
- BCombobox (#240): `modelValue?: unknown`, `options?: Options`, `fields?: GroupedOptionFields` (its `ComponentProps.ts:170-212`).

Naming is consistent: the **child prop is `value`, the parent model is `modelValue`**. Adding `value` to BTab / BAccordionItem / BCarouselSlide matches it. Difference: form values accept objects (compared loosely), while a selection key should be `string | number` (Q2).

### Not child selection

- `BStepper` `modelValue` number (`BStepper.vue:32`, `stepper.data.ts:27-31`), the decided exception.
- `BPagination` page number (`BPagination.vue:97`, `:118`).
- `BListGroupItem` `active` (`BListGroupItem.vue:6`, `:31`, `:72`), `BNavItem` `active` (`BNavItem.vue:25-28`), `BButton` `v-model:pressed` (`BButton.vue:85`), `BMenuItem` `selected?: boolean` (`types/ComponentProps.ts:263-274`); `BMenu` `modelValue` is its visibility (`BMenu.vue:131`), `BNavItemMenu` forwards it (`BNavItemMenu.vue:78`).

## 2. Is `value` the right key?

**Yes, for the three child-selecting parents.** Reasons beyond the three in the brief (document-unique ids, non-string keys, generated ids leaking):

- **Generated ids are positional in disguise.** `useId` wraps Vue's `useId()` (`composables/useId.ts`), which is derived from the component's position in the tree. Inserting a component earlier shifts every later id (`…v-0…` → `…v-1…`), so a generated id stored in a URL query, localStorage or a Pinia store breaks silently. That is the index problem `ID_BASED_V_MODELS.md` set out to remove.
- **It separates identity from DOM wiring.** The id has two jobs today (key and `aria-controls` / hash target). With `value`, users who want a nice key no longer have to own the DOM id (and its document-uniqueness).
- **It is what every comparable library does** (section 8): Reka/Radix `value`, Vuetify `value`, PrimeVue v4 `value`; Element Plus / Naive UI call it `name`; only Headless UI stays index-based.
- **It matches our own form components** (`value` on BFormRadio / BFormCheckbox / BFormSelectOption).

**Not for:** BStepper (ordered progress; an id/value adds registration code for nothing — same reasoning as ID_BASED Q2-A; Reka's Stepper keys items by `step: number` too) and BPagination (the page number _is_ the value).

**Name alternatives considered:** `name` (Element Plus `el-tab-pane name`, Naive `n-tab-pane name`, Quasar) collides with the native `name` attribute that BAccordion already uses for `<details name>` exclusivity (`BAccordion.vue:38-39`), so it is the wrong word here. `key` is reserved by Vue. `value` it is.

## 3. Fallback, collisions, types, docs data

### Fallback

**Recommended: `key = props.value ?? computedId`** (explicit id, else generated). Consequences:

- `<BTab id="x">` + `v-model="'x'"` keeps working, and so does every 1.x accordion that used ids: no ledger row for the model itself on BTabs / BAccordion.
- A tab with neither `value` nor `id` still emits its generated id, as #244 does today. Recommend documenting "set `value` (or `id`) on every child you bind", rather than forbidding it.
- Alternatives, rejected for tabs / accordion:
  - **Required `value`** (Reka, PrimeVue): forces every `<BTab>` to change; poor for static tabs nobody binds.
  - **Index fallback** (Vuetify `group.ts` `register()` sets `value = index`, `useIndexAsValue`; Element Plus pane `name` defaults to its ordinal `'0'`): reintroduces positional keys, against the ID_BASED decision; Vuetify itself had to add an `onUpdated` patch (#19655) to keep those indexes current.
- For **BCarousel** the index fallback is tempting (carousels are driven by counters and thumbnail strips, and the model is an index in 1.x). See Q-C1: consistency says id; ergonomics say index.

### Collisions

- **`value` of one child = `id` of another** (`<BTab value="b">` and `<BTab id="b">` with no value): both have key `'b'`. Rule: keys must be unique within the parent; **first registered wins**, dev-mode `console.warn` on duplicates. Do not try "values first, then ids" matching: it makes the lookup order-sensitive and hides the bug.
- **`value` equal to its own `id`**: harmless.
- **Key changes at runtime** (a tab's `value` or `id` changes while active): #244's `activeId` looks the tab up by `modelValue` (`BTabs.vue:112-120`), so the active tab would fall back to the first enabled tab. With value keys this is more likely (computed values). Recommend tracking the active child by `internalId` and re-emitting the model when its key changes, which also fixes the BAccordion "stale id after id change" repro (child audit §2, repro 3; `BAccordion.vue:84`).
- **Model names a key no child has**: keep #244's rule (kept while there are no children and before mount, otherwise fall back to the first enabled child) and apply the same to BAccordion (child audit Q2).

### Types and generics

- **Recommend `type ChildValue = string | number`** (name TBD, e.g. `SelectionKey`), `===` comparison. Covers strings, numeric ids, TS string/numeric enums. Same as Reka (`StringOrNumber` on `TabsRoot<T>` / `TabsTrigger value`). Naive UI uses `string | number` for `n-tab-pane name` and `n-collapse-item name`.
- **Not objects:** form controls accept objects because they submit values; a selection key benefits from being serializable (URL, storage) and cheap to compare. Vuetify allows any value and needs `deepEqual` (`group.ts` `getIds`).
- **Not `symbol`:** vue-router route names can be symbols, but they are rare and `string | number` keeps the model serializable. Open question Q2.
- **Generics:** a parent generic (`BTabs<T extends string | number>`, `modelValue?: T`) cannot see the children's `value` types through the slot, and with the id fallback the model may hold a generated string even when `T = number`. So a generic would only be a user-asserted type. Recommend **non-generic `string | number`** on BTabs / BCarousel; BAccordion keeps its `Free` generic and its model type becomes `Free extends true ? readonly ChildValue[] : ChildValue` (`types/ComponentProps.ts:229-231`). Reka chose the generic `TabsRoot<T>` anyway; Q3.
- `TabType` (`types/Tab.ts`, exported) gains `value` (or a `key`) field next to `id`; it already has a ledger section ("TabType (exported type)").

### Docs data (`apps/docs/src/data/components/*.data.ts`)

- `tabs.data.ts`: BTab `value` prop (new); BTabs `modelValue` type `string | number`, description "the active tab's `value`, else its `id`"; `activate-tab` payload type. (On base the file still documents `index`; #244 already rewrites it.)
- `accordion.data.ts`: BAccordionItem `value` (new); BAccordion `modelValue` (`:48-52`) "open item `value`s (else ids)".
- `carousel.data.ts`: BCarouselSlide `value` (new); BCarousel `modelValue` (`:101-105`) type and description, `to()` argument, `slide` / `slid` payload fields.
- `stepper.data.ts`, radio/checkbox/select data: no change.

## 4. URL hash, SSR / hydration, ARIA

- **Hash stays id-based.** BTabs matches the fragment against the pane `id` (`BTabs.vue:241-252`), then activates the found tab and emits its _key_ (value). Accordion: the browser itself opens `<details>` on fragment navigation / find-in-page (comment at `BAccordionItem.vue:76-77`); `toggle` → `setOpen` → model gets the item's key. Carousel has no hash support. Nothing needs to change; document that `hash` needs a meaningful `id`, independently of `value`.
- **SSR / hydration.** Vue's `useId` is deterministic between server and client when the trees match, so generated ids don't cause hydration mismatches by themselves. What `value` fixes is _stability over time_ (insertions shift generated ids) and the server-side model: with an explicit `value` in the user's initial model the server can render the right pane / open item with no emitted update. Keep #244's behavior that the model is synced only on the client (`onMounted` / watcher, `BTabs.vue:122-128`, `:233-236`).
- **ARIA.** `aria-labelledby` / `aria-controls` / pane `id` keep using `computedId` / `buttonId` (`BTab.vue:4-9`, `:48-50`). **Do not derive DOM ids from `value`** (Reka does: `makeTriggerId(baseId, value)` = `` `${baseId}-trigger-${value}` `` in `reka-ui/dist/Tabs/utils.js`). That works for Reka because every root has a unique `baseId`, but values may contain spaces or be numbers, and our users already rely on `id` being the pane id. Accordion has no ARIA id pairs (native `<details>`). Carousel indicators are positional and have no `aria-controls` today (`BCarousel.vue:29-37`).

## 5. Event payload shape

Current state:

| Component  | Event                            | Shape                                                                                                   |
| ---------- | -------------------------------- | ------------------------------------------------------------------------------------------------------- |
| BTabs      | `activate-tab` (cancelable)      | base `{ newTabId, prevTabId, newTabIndex, prevTabIndex, event }`; #244 `{ newTabId, prevTabId, event }` |
| BCarousel  | `slide` (cancelable) / `slid`    | `BvCarouselEvent` instance: `from`, `to` (indexes), `direction`                                         |
| BAccordion | none (`toggle` on items, native) | `ToggleEvent`                                                                                           |

Recommendation:

- **BTabs:** `{ newValue, prevValue, event }`. `prevValue` may be `undefined` (no tab was active), so type it `ChildValue | undefined` (#244 casts `activeId.value as string`, `BTabs.vue:188`).
- **BCarousel:** keep the `BvCarouselEvent` class (`from` / `to` / `direction`, read-only indexes per ID_BASED Q3-B) and add **`fromValue` / `toValue`** instead of the decided `fromId` / `toId`. Additive.
- **BAccordion:** nothing new. A cancelable `activate`-style event is a feature request, not part of this.
- `new`/`prev` vs `from`/`to`: the two components already differ, and renaming carousel's `from`/`to` would be a needless break. Element Plus (`before-leave(activeName, oldActiveName)`) and Naive UI (`onBeforeLeave(name, oldName)`) use new/old. Q5 asks whether to align them.

## 6. Migration impact and ledger rows

If the BTabs part is **folded into #244 before it merges**, users go from 1.x straight to the value model: 1.x `v-model` was already the tab id, so the only BTabs break is the payload (which #244 already changes).

Rows to add / edit (old = 1.x):

**BTab**

| Change                                      | Before (1.x) | After                                                                              | Migration | PR   |
| ------------------------------------------- | ------------ | ---------------------------------------------------------------------------------- | --------- | ---- |
| _(additive, not a ledger row)_ `value` prop | —            | `value?: string \| number`, the key the BTabs `v-model` holds (falls back to `id`) | —         | #244 |

**BTabs** (edit #244's rows)

| Change                              | Before (1.x)                                                | After                                                   | Migration                                                                   | PR   |
| ----------------------------------- | ----------------------------------------------------------- | ------------------------------------------------------- | --------------------------------------------------------------------------- | ---- |
| `activate-tab` payload              | `{ newTabId, prevTabId, newTabIndex, prevTabIndex, event }` | `{ newValue, prevValue, event }` (tab `value`, else id) | rename: `newTabId` → `newValue`, `prevTabId` → `prevValue`; indexes removed | #244 |
| `v-model` holds the tab's key       | tab id (`string`)                                           | tab `value`, else its id (`string \| number`)           | behavior: unchanged for tabs without `value`                                | #244 |
| `TabType.id` no longer the only key | `TabType` `{ id, … }`                                       | `TabType` `{ id, value, … }` (verify final field name)  | behavior                                                                    | #244 |

**BAccordion / BAccordionItem**

| Change                             | Before (1.x)                    | After                                                           | Migration                                                          | PR  |
| ---------------------------------- | ------------------------------- | --------------------------------------------------------------- | ------------------------------------------------------------------ | --- |
| `v-model` holds item keys          | item ids (`string \| string[]`) | item `value`s, else ids (`ChildValue \| readonly ChildValue[]`) | behavior: unchanged for items without `value`                      | —   |
| `AccordionModelValue` type widened | `string` / `readonly string[]`  | `string \| number` / array of it                                | behavior (type-only; code that assumes `string` may need a narrow) | —   |

**BCarousel / BCarouselSlide** (replaces the planned Q1-A rows)

| Change                      | Before (1.x)            | After                                                      | Migration                                                  | PR  |
| --------------------------- | ----------------------- | ---------------------------------------------------------- | ---------------------------------------------------------- | --- |
| `v-model` index → slide key | `v-model="2"` (0-based) | slide `value`, else its id                                 | rewrite: give slides `value`s (`:value="i"` keeps numbers) | —   |
| `to(index)` → `to(value)`   | `to(2)`                 | `to('intro')` / `to(2)` when slides have `:value="i"`      | rewrite                                                    | —   |
| `BvCarouselEvent` keys      | `from`, `to` (indexes)  | `from`, `to` (indexes, unchanged) + `fromValue`, `toValue` | — (additive; listed so the skill knows the new fields)     | —   |

Code to touch per pair: BTabs — #244's `BTabs.vue` / `BTab.vue` / `types/Tab.ts` / `ComponentEmits.ts` / `ComponentProps.ts`, specs, `tabs.data.ts`, `tabs.md`, demos, `btabs.md` migration page. BAccordion — `BAccordion.vue`, `BAccordionItem.vue`, `ComponentProps.ts:229-254`, `accordion.spec.ts`, `accordion.data.ts`, `accordion.md`. BCarousel — `BCarousel.vue`, `BCarouselSlide.vue`, `utils/classes.ts:100-119`, `carousel.data.ts`, `CarouselModel.vue` / `CarouselEvents.vue` / `CarouselEnds.vue` demos, `bcarousel.md` migration page.

A neat side effect for the carousel: `:value="i"` on `v-for` slides gives users the old index model back explicitly, without the library being positional.

## 7. Recommendation per component

- **BTabs / BTab — adopt, inside #244 before merge.** `BTab` `value`, key = `value ?? id`, payload `{ newValue, prevValue, event }`, hash by id, ARIA by id, track the active tab by `internalId` so key changes follow, dev warning on duplicate keys.
- **BAccordion / BAccordionItem — adopt, in the child-model follow-up PR** (child audit Q1/Q2), since that PR already rewrites `bindItem` / the item sync. `bindItem(key)` instead of `bindItem(id)`; `name` exclusivity unaffected.
- **BCarousel / BCarouselSlide — adopt in the ID_BASED Q1-A PR**, with `value` instead of id (Q-C1 for the fallback). `to(value)`, `fromValue` / `toValue`.
- **BFormRadio / BFormCheckbox / BFormSelectOption / BCombobox — keep** (precedent; already `value`).
- **BStepper — keep index** (documented exception).
- **BPagination — keep.**
- **BListGroup, BNav, BButtonGroup, BMenu — no change**; if one ever gets a selection model (Vuetify `v-list` `selected`, `v-btn-toggle`), it must use the same rule.

## 8. Other libraries

| Library                              | Tabs                                                                                                                                     | Accordion / collapse                                                            | Carousel / window                                    | Fallback without a key                                                  | Change event                                                                               |
| ------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- | ---------------------------------------------------- | ----------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| Reka UI 2.10 (= Radix Vue successor) | `TabsRoot<T extends StringOrNumber>` `modelValue` / `defaultValue`; `TabsTrigger` / `TabsContent` **`value: StringOrNumber` (required)** | `AccordionItem` **`value`** (required, string), root `type: single \| multiple` | none (Stepper: `step: number`)                       | none (required)                                                         | `update:modelValue(value)`; DOM ids derived from value (`makeTriggerId`)                   |
| Vuetify 3                            | `v-tabs` `v-model`, `v-tab` **`value`**                                                                                                  | `v-expansion-panel` **`value`**                                                 | `v-window-item` / `v-carousel-item` **`value`**      | **index** (`group.ts` `register()`: `value = index`, `useIndexAsValue`) | `update:modelValue`                                                                        |
| PrimeVue 4                           | `Tabs` **`value`** (`v-model:value`), `Tab` / `TabPanel` `value`                                                                         | `Accordion` **`value`** / `update:value`, `AccordionPanel` `value`              | Carousel: `page` (index)                             | not verified (API tables truncated)                                     | `update:value`                                                                             |
| Element Plus                         | `el-tabs` `v-model`, `el-tab-pane` **`name`** (`string \| number`)                                                                       | `el-collapse` `v-model`, item `name`                                            | `el-carousel` index, item `name` for `setActiveItem` | pane `name` defaults to its ordinal `'0'`                               | `tab-change`; `before-leave(activeName, oldActiveName)` cancel by `false`/rejected promise |
| Naive UI                             | `n-tabs` `value`, `n-tab-pane` **`name`** (`string \| number`)                                                                           | `n-collapse` `expanded-names`, item `name` (`string \| number`)                 | `n-carousel` index                                   | collapse item: random id (`createId()`)                                 | `on-update:value`; `onBeforeLeave(name, oldName)`                                          |
| Headless UI (Vue v1)                 | `TabGroup` **`selectedIndex` / `defaultIndex`**                                                                                          | `Disclosure` (no group)                                                         | —                                                    | index only                                                              | `change(index)`                                                                            |

Element Plus also renamed radio/checkbox `label`-as-value to **`value`** in 2.6.0 (`label` "deprecated", removed in 3.0.0): the ecosystem converged on `value` for the child key.

Sources: reka-ui 2.10.3 type declarations and `dist/Tabs/utils.js` in this repo's `node_modules`; Vuetify `packages/vuetify/src/composables/group.ts` (GitHub `vuetifyjs/vuetify`, default branch); Naive UI `src/tabs/src/TabPane.ts`, `src/collapse/src/CollapseItem.tsx`, `src/tabs/src/interface.ts` (GitHub `tusen-ai/naive-ui`); https://primevue.dev/tabs/, https://primevue.dev/accordion/; https://element-plus.org/en-US/component/tabs.html, https://element-plus.org/en-US/component/radio.html; https://headlessui.com/v1/vue/tabs. Vuetify per-component `value` usage on VTab / VExpansionPanel / VWindowItem is from memory of the API, consistent with `group.ts`, not re-read.

## Questions for the maintainer

- **Q1. Scope and order.** A: value keys for BTabs (in #244), BAccordion (with the child-model PR), BCarousel (with Q1-A) (recommended). B: BTabs only now, the others later. C: also add selection models to BListGroup / BNav (new features).
- **Q2. Key type.** A: `string | number`, `===` (recommended). B: also `symbol` (route names). C: `unknown` with loose equality, like form values.
- **Q3. Generics.** A: non-generic `string | number` (recommended; children's types can't be checked through the slot, and the id fallback is a string). B: generic parent `T extends string | number` like Reka's `TabsRoot<T>`, user-asserted.
- **Q4. Fallback.** A: `value ?? id` everywhere (recommended). B: `value` required on bound children (Reka / PrimeVue). C: index fallback (Vuetify / Element Plus).
- **Q-C1. BCarousel fallback.** A: slide id, same as the others (recommended for consistency; `:value="i"` gives numbers back). B: index, since carousels are positional and the 1.x model is an index.
- **Q5. Payload naming.** A: BTabs `{ newValue, prevValue, event }`, BvCarouselEvent adds `fromValue` / `toValue` and keeps `from` / `to` (recommended). B: unify on one pair (`newValue` / `prevValue` on the carousel too, or `fromValue` / `toValue` on tabs).
- **Q6. Duplicate keys.** A: first registered wins + dev warning (recommended). B: throw / no warning.
- **Q7. `ID_BASED_V_MODELS.md`.** A: amend it in place into the value-keyed plan (new rules, superseded notes, decisions restated) (recommended). B: new `KEYED_V_MODELS.md`, old file marked superseded. C: leave it and put the rule only in this audit.
