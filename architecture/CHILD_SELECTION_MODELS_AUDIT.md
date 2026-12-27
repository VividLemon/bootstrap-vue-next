# Child-side selection / visibility models — audit

Investigation only. No code changed. Base: `origin/bootstrap-v6` @ `22282fb15` (#241). PR #244 (BTabs id-only, removes `BTab` `active`) is **open, not merged**, so BTabs is described as it is on base and as #244 leaves it.

## Question

PR #244 removed `BTab` `active` / `v-model:active` and `activate()` / `deactivate()`: a child-side model next to the parent's id `v-model`, with sync code between the two (setup-time activation, refused-change revert, first-paint handling). Which other component pairs in `packages/bootstrap-vue-next/src/components` have a **child** that holds its own selection or open state while the **parent** also holds selection state?

## Summary

Only **one** pair besides BTabs / BTab has a real two-way child model next to a parent model: **BAccordion / BAccordionItem** (`v-model`, boolean). It carries the same kind of sync code #244 removed, and three of its edge cases reproduce (below). Everything else is either:

- a child that **reads** the parent's state and has no model (BCarouselSlide, BFormSelectOption, BMenuItem),
- a child whose model is **ignored** when it is inside the group, with no sync (BFormRadio, BFormCheckbox in their groups),
- a one-way **override prop** with no sync (BStepperItem `active` / `current`),
- a child with **open state the parent does not hold** (BSubmenu), or
- a child `active` prop on a parent with **no selection state at all** (BListGroupItem, BNavItem, BButton `pressed` in BButtonGroup, BPagination's internal page items).

| Component pair                        | Child model                                                                         | Sync cost                                                                         | Known bugs                                                                                                                                    | Parent covers it?                                                | Recommendation                                                         |
| ------------------------------------- | ----------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- | ---------------------------------------------------------------------- |
| BTabs / BTab                          | `active`, `v-model:active`, `activate()` / `deactivate()` (base)                    | high (registration flag, setup activation, slot-vnode reading, index↔id watchers) | #2776, #261, #2945; review findings 1–9                                                                                                       | yes, id `v-model`                                                | **removed in #244** (open)                                             |
| BAccordion / BAccordionItem           | boolean `v-model` (open)                                                            | 2 watchers + setup-time ladder, 13 lines (`BAccordionItem.vue:61-74`)             | #2657, #2497 (history); 3 reproduced now: mount rewrites user state, SSR renders 2 open items in an exclusive group, stale id after id change | yes (`v-model` id / ids + `free`) — except a **standalone** item | **keep-but-simplify**: item `v-model` only when there is no BAccordion |
| BCarousel / BCarouselSlide            | none (slide reads `activeIndex`)                                                    | parent-internal: model↔`activeIndex` watchers + revert (`BCarousel.vue:189-197`)  | #1141 (fixed)                                                                                                                                 | n/a; parent model is **index**                                   | keep pair; do the **id switch** (ID_BASED Q1-A, not done)              |
| BFormRadioGroup / BFormRadio          | own `v-model`, ignored inside a group                                               | none (getter/setter switch, `BFormRadio.vue:145-155`)                             | none found; child `v-model` silently ignored in a group                                                                                       | yes                                                              | keep; optional dev warning / docs note                                 |
| BFormCheckboxGroup / BFormCheckbox    | own `v-model` (+ `indeterminate`), ignored inside a group                           | none (`BFormCheckbox.vue:179-196`)                                                | none found; same silent ignore                                                                                                                | yes                                                              | keep; same optional warning                                            |
| BStepper / BStepperItem               | `active`, `current` override props (one-way)                                        | none (`props.x ?? derived`, `BStepperItem.vue:49-50`)                             | none                                                                                                                                          | yes (index `v-model`, the documented exception)                  | keep (documented override demo)                                        |
| BMenu / BSubmenu                      | internal `isOpen`, exposed `show()` / `hide()`                                      | sibling registry (`menuLevelInjectionKey`), no parent model                       | none found                                                                                                                                    | parent holds only its own `visible`, not which submenu           | keep (not the same pattern)                                            |
| BMenu / BMenuItem                     | `active` prop (styling / `aria-current`)                                            | none                                                                              | none                                                                                                                                          | parent has no selection                                          | keep                                                                   |
| BFormSelect / BFormSelectOption       | none (`isSelected` from parent)                                                     | none                                                                              | minor: `isSelected` is `===`, never true for `multiple` (only affects the SSR `selected` attr)                                                | yes                                                              | keep; fix `multiple` separately if wanted                              |
| BListGroup / BListGroupItem           | `active` prop                                                                       | none                                                                              | none                                                                                                                                          | parent has no selection                                          | keep                                                                   |
| BNav / BNavItem                       | `active` prop (+ router classes)                                                    | none                                                                              | none                                                                                                                                          | parent has no selection                                          | keep                                                                   |
| BButtonGroup / BButton                | `v-model:pressed`                                                                   | none (group provides only a boolean)                                              | none                                                                                                                                          | parent has no selection (use BFormRadio/CheckboxGroup `buttons`) | keep                                                                   |
| BPagination                           | none (page items are internal markup)                                               | n/a                                                                               | n/a                                                                                                                                           | page `v-model` (a value, not a child)                            | n/a                                                                    |
| BCombobox (#240) / BDatepicker (#243) | none: single components with `options` / calendar, no child components with a model | n/a                                                                               | n/a                                                                                                                                           | n/a                                                              | n/a                                                                    |

---

## 1. BTabs / BTab (precedent, #244 open)

**Child model on base.** `BTab` `v-model:active` (`components/BTabs/BTab.vue:56-58`), fed into the registered tab (`BTab.vue:84`), applied once in setup (`BTab.vue:102-107`). BTabs also reads `tab.props?.active` straight from the slot vnodes before mount (`BTabs.vue:137`, `:165-170`, `:241-242`) and keeps `index` ↔ `modelValue` in sync with two watchers (`BTabs.vue:362`, `:416`).

**#244 result.** `active`, `v-model:active`, `activate()` / `deactivate()`, `v-model:index` and the positional exposed methods are gone; selection is the BTabs id `v-model` only. Ledger rows are in #244. Issues tied to the removed code: #2776 (open, fixed by #244), #261 (dynamic `active` ignored), #2945 (`v-model:index` not selecting).

Nothing left to decide here once #244 merges.

## 2. BAccordion / BAccordionItem — the one real remaining case

### What the child model does

`BAccordionItem` has a boolean `v-model` (`BAccordionItem.vue:52-54`) bound to `<details :open>` (`:6`) and exposed to the `title` / `icon` slots as `open` (`:11-12`). The native `toggle` event writes it (`:78-82`). It is the **only** state of a standalone item (no BAccordion), which the docs show in `AccordionStandalone.vue` and `accordion.md:81-84`.

### Sync with the parent

The parent holds `v-model` = open id (or ids with `free`) and hands each item `bindItem(id)` → `{ open, setOpen }` (`BAccordion.vue:57-94`). The item mirrors both ways (`BAccordionItem.vue:61-74`):

- setup-time ladder, "so the server renders the same `open`" (`:64-66`): if the item model is `true`, write the parent; else if the parent says open, write the item model;
- `watch(parentItem.open → modelValue)` (`:68-70`);
- `watch(modelValue → parentItem.setOpen)` (`:71-73`).

Plus the native `toggle` handler writes the item model, which then reaches the parent through the second watcher (`:78-82`). So a click flows `toggle` → item model → watcher → parent model → `open` computed → watcher (no-op). Two watchers and an ordering-dependent setup step, exactly the shape #244 removed from BTab.

### Bugs and edge cases

History (`git log` on `BAccordion/`): `b72b8da7e fix(BAccordionItem): fix initial modelValue`, #2716 (id + index models, later removed in #193), #193 (native `<details>` rewrite, which wrote the current sync). Upstream issues:

- **#2657** "BAccordionItem: Initial v-model value is not considered" (closed 2025-04): users bound one boolean per item (`reactive({first: true, second: false, …})`) inside a BAccordion. That is this child model, and it broke once already.
- **#2497** "BAccordion issue when using v-model" (closed 2025-05): the parent model was not cleared when the item closed — an item → parent sync miss.
- **#2011** Nuxt hydration mismatches with accordion (ids; closed 2024-10).

Reproduced on base with a throwaway spec (moved out of the repo to the session notes folder: `child-models-accordion-repro.spec.ts`):

1. **Mounting rewrites user state.** Exclusive accordion, item `a` `v-model` `true`, item `b` `v-model` `true`: after mount `a = false`, `b = true`. The last item to set up wins, and the library writes `false` into the user's ref for `a`. Which one wins depends on setup order.
2. **SSR renders two open items in an exclusive group.** BAccordion `v-model="'a'"` (bound), item `b` with `:model-value="true"`: the server HTML has **both** `a` and `b` `open` (same `name`), while the model becomes `'b'`. The client then closes `a`. During SSR the parent's emitted `update:modelValue` changes the user's ref but not the prop BAccordion already rendered with, so items set up earlier keep the old value. In the browser, `name` exclusivity while parsing will close one of the two (not verified which), so the first paint may not match the model, and hydration sees a different `open` than the vnode (not verified in a browser).
3. **Stale id after an id change.** Item `a` open through the parent model, then its `id` changes to `z`: the item closes, but the parent model stays `'a'` (an id no item has). `setOpen(false)` returns early because the new id was never in the list (`BAccordion.vue:84`).

Could cause, not reproduced: an item with `v-model` `false` in a `free` accordion whose parent array lists it — the ladder (`:65-66`) resolves it to open and writes `true` to the user's ref on mount; any item that is both `v-model`-bound and in the parent's array has two sources of truth when they disagree.

### Does the parent cover it?

Yes, inside BAccordion: `v-model` with ids (`free` for several open). The #2657 pattern (one boolean per item) becomes `v-model` = `['first']` with `free`, or a computed over the ids. The parent model is already id-based (#193), so nothing ties into `ID_BASED_V_MODELS.md`.

No, for a **standalone** item: it has no parent, and its `v-model` is the only way to control it (`AccordionStandalone.vue`). A single-item `<BAccordion free>` would work but is clumsy for a plain `<details>`.

### Migration impact

- Docs: `accordion.md:72-73` ("Each `BAccordionItem` also has a boolean `v-model`…"), `AccordionColor.vue:4` (`:model-value="true"` inside BAccordion → give the item an id and set the parent model), `accordion.data.ts:115-118` (item `modelValue` description: add "standalone only").
- Playground: `apps/playground/src/components/Comps/TCollapse.vue:81` (`<BAccordionItem v-model="collapseState">` inside an accordion).
- Specs: `accordion.spec.ts:158` ("an item with v-model true opens in the parent") inverts.
- Migration page `migration-data/components/baccordion.md` and ledger row 149 currently say `visible` → "`v-model` / `:model-value="true"` or the parent `v-model`": row 149 should point at the parent model only.
- Ledger row to add under "BAccordion / BAccordionItem":

  | Change                                                                | Before (1.x)                                                                    | After                                                                                                                                                   | Migration                                                  | PR  |
  | --------------------------------------------------------------------- | ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- | --- |
  | `BAccordionItem` `v-model` only applies without a parent `BAccordion` | `<BAccordionItem v-model="open">` inside `BAccordion` opened / tracked the item | inside `BAccordion` the item follows the accordion `v-model` only; give the item an `id` and use `v-model` (`free` + array for several) on `BAccordion` | manual: move per-item booleans to the accordion's id model | —   |

### Recommendation: keep-but-simplify

Make it either/or, as BFormRadio / BFormCheckbox already are: inside BAccordion the item's open state is the parent's `bindItem(id).open`, the native `toggle` calls `setOpen`, and the item's own `v-model` is used only when there is no BAccordion. That deletes the setup ladder and both watchers (`BAccordionItem.vue:63-74`), and fixes reproductions 1 and 2 by construction (one source of truth, read synchronously on the server). Reproduction 3 is a separate fix in `BAccordion` (drop or move the id when an item's id changes or the item unmounts), and the same "model names an id no item has" question #244 settled for BTabs (keep it while no item has it?) should be answered the same way here.

Removing the item `v-model` outright would leave standalone items uncontrolled (only `@toggle`), which costs more than it saves. A dev-mode warning when a bound item `v-model` sits inside a BAccordion would catch the 1.x pattern.

## 3. BCarousel / BCarouselSlide

**Child model.** None. `BCarouselSlide` registers its element ref (`BCarouselSlide.vue:41-45`) and computes `isActive` from `indexOf(el) === activeIndex` (`:48`).

**Sync.** All inside the parent: `slideCount` from slot vnodes (`BCarousel.vue:147`) **and** a registration list sorted by DOM position (`:232-240`) — two counts of the same slides, like BTabs before #244. The model ↔ `activeIndex` pair uses two watchers and reverts the model when the engine refuses (`'prevented'` / `'invalid'`, `:189-197`) — the refused-change revert #244 removed from BTabs, here confined to one component.

**Bugs.** #1141 (several carousels bound to one model broke animations; closed 2026-04). #3176 (two-slide direction; closed). Nothing open.

**Parent covers it?** n/a (no child model). The parent model is a **0-based index**: `ID_BASED_V_MODELS.md` decision Q1-A says switch to slide ids in the v6 rewrite, and Q3-B adds `fromId` / `toId` to `BvCarouselEvent`. **Not done**: the G5 rewrite (#183 / #202) kept `modelValue: number` (`carousel.data.ts:101-104`), `to(index)` (`BCarousel.vue:283`), and `BvCarouselEvent` has no `fromId` / `toId` (`utils/classes.ts:100`).

**Recommendation.** Keep the pair. Do the id switch as its own PR (ID_BASED Q1-A), and in it make the slide list come from registration only (drop the slot-vnode count, as #244 did for BTabs; `utils/slotChildren.ts` from #244 was kept for this). Docs: `CarouselModel.vue`, `CarouselEvents.vue`, `CarouselEnds.vue`, `carousel.data.ts`, `carousel.md`, `migration-data/components/bcarousel.md`. Ledger rows (BCarousel): `v-model` index → slide id (`rewrite`: give slides ids or map index → id), `to(index)` → `to(id)`, `BvCarouselEvent` gains `fromId` / `toId` (additive).

## 4. BFormRadioGroup / BFormRadio and BFormCheckboxGroup / BFormCheckbox

**Child model.** Each has its own `v-model` (`BFormRadio.vue:93-95`; `BFormCheckbox.vue:113-115`, plus `v-model:indeterminate` `:116-121`).

**Sync.** None. A computed getter/setter reads and writes the **group** model when a group is injected, the child model otherwise (`BFormRadio.vue:145-155`; `BFormCheckbox.vue:179-196`). Inside a group the child's `v-model` is never read or written. `indeterminate` is per-checkbox display state the group does not hold.

**Bugs.** Nothing in issues tied to the either/or (#2673 radio groups affecting each other was a `name` problem; #1009 checkbox-group external updates was 0.8.x). The only trap: a `v-model` on a BFormRadio inside a BFormRadioGroup is silently ignored. The docs demos put child `v-model` only on standalone checks (`FormGroupChecks.vue:4-5` uses BFormRadio without a group).

**Parent covers it?** Yes, the group's value-keyed `v-model` (not index-based).

**Recommendation.** Keep. This is already the shape BAccordionItem should take. Optional: a dev warning when a child inside a group has a bound `v-model`. No ledger row (no change).

## 5. BStepper / BStepperItem

**Child.** `active` and `current` props, one-way overrides (`BStepperItem.vue:49-50`: `props.active ?? stepperItem?.active.value`). The parent derives both from its index `v-model` and the item's registered position (`BStepper.vue:55-63`).

**Sync.** None: the override never writes back, the parent never reads it.

**Bugs.** None (new in v6).

**Parent covers it?** Yes for the normal case; the overrides exist for non-linear states (a skipped step marked done), shown in `StepperOverrides.vue` and `stepper.data.ts:66-70`. The index model is the documented exception (ID_BASED Q2-A).

**Recommendation.** Keep. No sync point, and it covers states the index cannot express.

## 6. BMenu / BSubmenu, BMenuItem; BNavItemMenu

**BSubmenu.** Internal `isOpen` (`BSubmenu.vue:121`), exposed `show()` / `hide()` (`:351-354`), no `v-model`. Siblings close each other through the level registry (`closeOthers`, `:190-196`; `utils/keys.ts` `menuLevelInjectionKey`). BMenu's `v-model` is only its own visibility; it never holds "which submenu is open". Not the BTab pattern: one owner per piece of state. Keep. (Whether submenus should get a `v-model` at all is a separate feature question.)

**BMenuItem.** `active` prop for `.active` / `aria-current` (`BMenuItem.vue:12`, `:103`); BMenu has no selection. Keep.

**BNavItemMenu.** A wrapper: its `v-model` is passed straight to the inner BMenu (`BNavItemMenu.vue:6`, `:78`). One state, two layers (like the form-options wrappers). Keep.

## 7. Plain `active` props with no parent selection

- **BListGroupItem `active`** (`BListGroupItem.vue:6`, `:31`, `:72`); BListGroup provides only `numbered` (`BListGroup.vue:33-35`).
- **BNavItem `active`** (`BNavItem.vue:25-28`) plus router `exactActiveClass`; BNav provides nothing.
- **BButton `v-model:pressed`** (`BButton.vue:85`, `:145`); BButtonGroup provides only `buttonGroupKey = true` (`BButtonGroup.vue:13`). Grouped toggle selection is BFormRadioGroup / BFormCheckboxGroup `buttons`.
- **BPagination**: page items are internal markup derived from the page `v-model` (`BPagination.vue:118`, `:161`), not child components.

No parent state to conflict with; these are markup flags. Keep. (Adding a list-group or nav "selected id" model would be a new feature, not a cleanup.)

## 8. BFormSelect / BFormSelectOption

`BFormSelectOption` has no model; `isSelected` reads the injected select model (`BFormSelectOption.vue:23-26`). Native `<select v-model>` owns the real selection, so `:selected` only matters for the server HTML. Side finding: it compares with `===`, so with `multiple` (array model) no option is ever `selected` in SSR output. Not part of this cleanup.

## 9. BCombobox (#240) and BDatepicker (#243)

Both open, both single components: BCombobox takes `options` and renders items itself (`v-model` + `v-model:query`), BDatepicker has `v-model` + `v-model:open`. No child component carries a selection model. Nothing to do.

## Remaining index-based `v-model`s (ID_BASED_V_MODELS.md)

| Component  | Model                                | Plan says                                              | Status on `bootstrap-v6` @ `22282fb15`                                                                                                                         |
| ---------- | ------------------------------------ | ------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| BTabs      | `v-model:index` next to id `v-model` | remove `index`                                         | **#244 open** removes it (plus `BTab` `active`). Note: the plan's table still says "`BTab` `active` (per-tab boolean model) stays" — #244 updates that row     |
| BAccordion | `v-model:index`                      | remove                                                 | **Done**, #193                                                                                                                                                 |
| BCarousel  | `v-model` 0-based index, `to(index)` | Q1-A: switch to slide ids; Q3-B: add `fromId` / `toId` | **Not done**: still `number`, `to(index)`, no `fromId` / `toId`. Implementation split step 3 said "with the v6 Carousel rewrite (G5)", which merged without it |
| BStepper   | `v-model` 0-based index              | Q2-A: keep index (documented exception)                | Done as decided                                                                                                                                                |

## Proposed order (for the maintainer)

1. Merge #244 (BTabs).
2. **BAccordionItem**: either/or model (section 2), BAccordion stale-id fix, docs / playground / ledger rows above. Small, self-contained.
3. **BCarousel id model** (ID_BASED Q1-A / Q3-B), with registration-only slide list.
4. Optional: dev warnings for a bound child `v-model` inside BFormRadioGroup / BFormCheckboxGroup / BAccordion.

## Questions for the maintainer

- **Q1 (BAccordionItem).** A: keep-but-simplify, item `v-model` only standalone (recommended). B: remove the item `v-model` entirely (standalone items become uncontrolled + `@toggle`). C: leave as is.
- **Q2 (BAccordion model naming an id no item has).** Keep it (as #244 does for BTabs before any tab registers) or drop it when the item unmounts / changes id?
- **Q3 (dev warnings).** Warn when a child `v-model` is bound inside a group that ignores it (radio, checkbox, accordion item after Q1-A)?
- **Q4 (BCarousel).** Confirm the id switch is still wanted now that the G5 rewrite shipped with the index model.
