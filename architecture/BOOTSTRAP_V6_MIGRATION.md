# Bootstrap v6 Migration Plan

## Overview

This document records the maintainer decisions for migrating BootstrapVueNext from Bootstrap 5 to Bootstrap 6 (`6.0.0-alpha.1`).
It is the single source of truth for the migration: implementation work follows it, and the deferred-component section keeps decided-but-not-yet-applied changes from being lost.

- Branch: `bootstrap-v6`
- Breaking changes are allowed and expected. Do not add backwards-compatible aliases, mappings or deprecated shims unless a section below says so.
- Verify every class and CSS variable against `packages/bootstrap-vue-next/node_modules/bootstrap/dist/css/bootstrap.css` before using it.
- **Every breaking change is recorded in [`BOOTSTRAP_V6_BREAKING_CHANGES.md`](./BOOTSTRAP_V6_BREAKING_CHANGES.md)**, one old → new row per change, by the PR that makes it. That ledger is the source for the user-facing migration notes and for the bootstrap-vue-next v1 → next migration skills, so a change missing from it will be missing for users.
- Breaking-change notes for users go into the v100 migration guide, `apps/docs/src/docs/migration-guide/v100/`, in the same PR as the ledger row. The v1 guide next to it only covers BootstrapVue → BootstrapVueNext v1. The rules for versions, prefixes and skills are in [`MIGRATION_GUIDES.md`](./MIGRATION_GUIDES.md).

## Status

| Phase                                                                                                              | State                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| ------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Color API (`theme` / `bg` / `fg` / `border`, `ThemeProp`)                                                          | Done (`641959ec`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| Phase 0: workspace on Bootstrap 6, library SCSS on v6 Sass                                                         | Done (`80574a2c`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| Bootstrap 6.0.0-alpha.2                                                                                            | Done in [#230](https://github.com/VividLemon/bootstrap-vue-next/pull/230), see [Bootstrap 6.0.0-alpha.2](#bootstrap-600-alpha2)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Phase 2a: foundations (CSS layer, breakpoints + responsive objects + grid, transition core, color + hover objects) | Done, merged as [#164](https://github.com/VividLemon/bootstrap-vue-next/pull/164) (`79b78d79`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| Phase 2b: component batches                                                                                        | Done: wave 1 ([#165](https://github.com/VividLemon/bootstrap-vue-next/pull/165)–[#168](https://github.com/VividLemon/bootstrap-vue-next/pull/168)); wave 2: Floating UI ([#184](https://github.com/VividLemon/bootstrap-vue-next/pull/184)), Buttons ([#186](https://github.com/VividLemon/bootstrap-vue-next/pull/186)), Breadcrumb and Card ([#187](https://github.com/VividLemon/bootstrap-vue-next/pull/187)) — see [Implementation progress](#implementation-progress)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| Phase 3: migration docs                                                                                            | Not started                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| Deferred components                                                                                                | Done: each deferred component is migrated in its G1–G5 pass below (plans in [#169](https://github.com/VividLemon/bootstrap-vue-next/pull/169), `BOOTSTRAP_V6_NEW_COMPONENTS.md`); BGrid ([#189](https://github.com/VividLemon/bootstrap-vue-next/pull/189)), `size="2xl"` on BDialog ([#221](https://github.com/VividLemon/bootstrap-vue-next/pull/221)). See [Deferred components](#deferred-components)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| Show/hide state machine (S1)                                                                                       | Done, merged as [#182](https://github.com/VividLemon/bootstrap-vue-next/pull/182) — `showHideMachine.ts` behind `useShowHide`, read-only `state`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| G1 Overlays                                                                                                        | Done: Dialog core ([#183](https://github.com/VividLemon/bootstrap-vue-next/pull/183)), orchestrator / `useDialog` ([#209](https://github.com/VividLemon/bootstrap-vue-next/pull/209), controller follow-up [#214](https://github.com/VividLemon/bootstrap-vue-next/pull/214)), Drawer replaces BOffcanvas ([#228](https://github.com/VividLemon/bootstrap-vue-next/pull/228)), cleanup ([#232](https://github.com/VividLemon/bootstrap-vue-next/pull/232)), BOverlay on the native path ([#233](https://github.com/VividLemon/bootstrap-vue-next/pull/233)), alpha.2 alignment ([#237](https://github.com/VividLemon/bootstrap-vue-next/pull/237)) — see `BOOTSTRAP_V6_OVERLAYS.md`                                                                                                                                                                                                                                                                                                 |
| G2 Menus                                                                                                           | Done: Menu core ([#212](https://github.com/VividLemon/bootstrap-vue-next/pull/212)), Submenus ([#222](https://github.com/VividLemon/bootstrap-vue-next/pull/222)), `BNavItemMenu` ([#227](https://github.com/VividLemon/bootstrap-vue-next/pull/227)), `BCombobox` replacing `BAutocomplete` and `BFormChips` ([#240](https://github.com/VividLemon/bootstrap-vue-next/pull/240)), Nav overflow: `BNavOverflow` ([#247](https://github.com/VividLemon/bootstrap-vue-next/pull/247)), cleanup ([#245](https://github.com/VividLemon/bootstrap-vue-next/pull/245), after [#232](https://github.com/VividLemon/bootstrap-vue-next/pull/232)); alpha.2 menu port ([#235](https://github.com/VividLemon/bootstrap-vue-next/pull/235)) — see `BOOTSTRAP_V6_MENUS.md`                                                                                                                                                                                                                      |
| G3 Navbar                                                                                                          | Done: navbar core ([#226](https://github.com/VividLemon/bootstrap-vue-next/pull/226)), menus in a navbar ([#234](https://github.com/VividLemon/bootstrap-vue-next/pull/234)), navbar + drawer integration and `BNavbarDrawer` ([#238](https://github.com/VividLemon/bootstrap-vue-next/pull/238)) — see `BOOTSTRAP_V6_NAVBAR.md`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| G4 Form inputs                                                                                                     | Done: Range ([#191](https://github.com/VividLemon/bootstrap-vue-next/pull/191)), Password strength ([#192](https://github.com/VividLemon/bootstrap-vue-next/pull/192)), Form adorn ([#194](https://github.com/VividLemon/bootstrap-vue-next/pull/194)), Field ([#198](https://github.com/VividLemon/bootstrap-vue-next/pull/198)), OTP ([#200](https://github.com/VividLemon/bootstrap-vue-next/pull/200), alpha.2 [#236](https://github.com/VividLemon/bootstrap-vue-next/pull/236)), Chips ([#201](https://github.com/VividLemon/bootstrap-vue-next/pull/201), folded into `BCombobox` by [#240](https://github.com/VividLemon/bootstrap-vue-next/pull/240)), `BDatepicker` on `BMenu` + vanilla-calendar-pro ([#243](https://github.com/VividLemon/bootstrap-vue-next/pull/243)). Step 8: `reka-ui` removed in [#240](https://github.com/VividLemon/bootstrap-vue-next/pull/240), `@internationalized/date` in [#243](https://github.com/VividLemon/bootstrap-vue-next/pull/243) |
| G5 Display                                                                                                         | Done: Avatar ([#190](https://github.com/VividLemon/bootstrap-vue-next/pull/190)), Accordion ([#193](https://github.com/VividLemon/bootstrap-vue-next/pull/193)), Stepper ([#196](https://github.com/VividLemon/bootstrap-vue-next/pull/196)), Prose ([#199](https://github.com/VividLemon/bootstrap-vue-next/pull/199)), Carousel ([#202](https://github.com/VividLemon/bootstrap-vue-next/pull/202)) — see `BOOTSTRAP_V6_DISPLAY.md`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| Post-migration: API docs generated from source                                                                     | Not started — see [Post-migration](#post-migration-api-docs-generated-from-source)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| Post-migration: type-aware linting                                                                                 | Not started — see [Post-migration: type-aware linting](#post-migration-type-aware-linting)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| Post-migration (maybe): public `useTable` composable                                                               | Undecided — see `USE_TABLE_COMPOSABLE.md`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |

## Upstream issues ([#3359](https://github.com/bootstrap-vue-next/bootstrap-vue-next/issues/3359) sub-issues)

Which part of the plan fixes each sub-issue of the Bootstrap 6 tracking issue. Update the state as PRs merge.

| Issue                                                                                                                            | Fixed by                                                                                                                                                                                                                                                                            | State                   |
| -------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------- |
| [#3370](https://github.com/bootstrap-vue-next/bootstrap-vue-next/issues/3370) MCP server → skills file                           | bv→bvn migration skills ([#180](https://github.com/VividLemon/bootstrap-vue-next/pull/180), merged). The v1→v100 skill set is `skills/bootstrap-vue-next-v100` ([`MIGRATION_GUIDES.md`](./MIGRATION_GUIDES.md)). Still to do: archiving the MCP server on npm (not yet a plan item) | Partly done             |
| [#1860](https://github.com/bootstrap-vue-next/bootstrap-vue-next/issues/1860) Date picker                                        | G4 Datepicker: `BDatepicker` (`BMenu` + vanilla-calendar-pro, v6 API) replaces the six old date/time components ([#243](https://github.com/VividLemon/bootstrap-vue-next/pull/243))                                                                                                 | PR open                 |
| [#1871](https://github.com/bootstrap-vue-next/bootstrap-vue-next/issues/1871) Time picker                                        | G4 Q4 = A: no time picker in v6; `BTimeField` / `BTimeRangeField` are removed and the docs show `<BFormInput type="time">` ([#243](https://github.com/VividLemon/bootstrap-vue-next/pull/243))                                                                                      | PR open                 |
| [#3360](https://github.com/bootstrap-vue-next/bootstrap-vue-next/issues/3360) Stacked modals lose z-index on exit                | G1 Dialog core [#183](https://github.com/VividLemon/bootstrap-vue-next/pull/183): native `<dialog>` in the top layer; the z-index math and `stack-position-*` classes are removed                                                                                                   | Fixed on `bootstrap-v6` |
| [#3357](https://github.com/bootstrap-vue-next/bootstrap-vue-next/issues/3357) Modals under the PWA status bar / notch            | Not covered: v6 has no `safe-area-inset` padding and #183 adds none. Candidate for G1 step 2 (Dialog / Drawer)                                                                                                                                                                      | Not planned             |
| [#3316](https://github.com/bootstrap-vue-next/bootstrap-vue-next/issues/3316) NuxtLink enhancements                              | [#185](https://github.com/VividLemon/bootstrap-vue-next/pull/185) (`RouterLink` / `NuxtLink` in `custom` mode, no `to` + `href` warning, prefetch) and [#188](https://github.com/VividLemon/bootstrap-vue-next/pull/188) (disabled links)                                           | Fixed on `bootstrap-v6` |
| [#3355](https://github.com/bootstrap-vue-next/bootstrap-vue-next/issues/3355) `vBTooltip` / `vBPopover` `unbind` leaves the span | Moot on `bootstrap-v6`: [#195](https://github.com/VividLemon/bootstrap-vue-next/pull/195) removed the directives and `unbind`. Upstream fix [#3356](https://github.com/bootstrap-vue-next/bootstrap-vue-next/pull/3356) is in 1.5.0                                                 | Open                    |
| [#3263](https://github.com/bootstrap-vue-next/bootstrap-vue-next/issues/3263) Update CI workflows                                | Not part of the migration (CI only)                                                                                                                                                                                                                                                 | Not planned             |
| [#3212](https://github.com/bootstrap-vue-next/bootstrap-vue-next/issues/3212) `BFormInput` and other input types                 | Partly: [#191](https://github.com/VividLemon/bootstrap-vue-next/pull/191) moves range to `BFormRange`. Upstream [#3354](https://github.com/bootstrap-vue-next/bootstrap-vue-next/pull/3354) (behavior for non-text types) is open on `main`                                         | Partly                  |
| [#3100](https://github.com/bootstrap-vue-next/bootstrap-vue-next/issues/3100) `BFormTags` message props                          | [#201](https://github.com/VividLemon/bootstrap-vue-next/pull/201): `BFormTags` is replaced by `BFormChips`, which rejects silently; messages come from field feedback driven by the cancelable `add` event (G4 Q8)                                                                  | PR open                 |
| [#2989](https://github.com/bootstrap-vue-next/bootstrap-vue-next/issues/2989) `BTabs` infinite recursion with slots              | [#181](https://github.com/VividLemon/bootstrap-vue-next/pull/181) (`BTabsNavItems` reads the tabs in its own render)                                                                                                                                                                | Fixed on `bootstrap-v6` |
| [#2776](https://github.com/bootstrap-vue-next/bootstrap-vue-next/issues/2776) `BTabs` index with tabs added later                | [#244](https://github.com/VividLemon/bootstrap-vue-next/pull/244) (id-only model; tabs added later get an active tab)                                                                                                                                                               | Fixed on `bootstrap-v6` |
| [#2104](https://github.com/bootstrap-vue-next/bootstrap-vue-next/issues/2104) Do not bundle external packages                    | Not in the plan                                                                                                                                                                                                                                                                     | Not planned             |
| [#1753](https://github.com/bootstrap-vue-next/bootstrap-vue-next/issues/1753) Aliasing system                                    | Against the plan rule "no aliases or shims" (`BFormGroup` → `BFormField`, `BDropdown` → `BMenu` and other renames have no aliases). The bv→bvn skill covers renames                                                                                                                 | Decided: not built      |

## Implementation progress

Last updated: 2026-12-17. `bootstrap-v6` is on `origin`; every batch lands as a PR into it.

### Phase 2b batches

Each batch is reviewed as a PR into `bootstrap-v6` and squash-merged. Wave 1 and the foundations ([#164](https://github.com/VividLemon/bootstrap-vue-next/pull/164)) are merged. Wave 2 branch names must avoid existing remote branches such as `bootstrap-v6-card` and `bootstrap-v6-breadcrumb`.

Each batch runs as an agent in its own git worktree under `.claude/worktrees/`, branched from the current `origin/bootstrap-v6`. Uncommitted work stays in the worktree if the agent stops; check with `git -C .claude/worktrees/<name> status`.

| Wave | Batch                                                | Plan section        | Branch                               | State                                                                                     |
| ---- | ---------------------------------------------------- | ------------------- | ------------------------------------ | ----------------------------------------------------------------------------------------- |
| 1    | Forms and checks                                     | Forms               | `bootstrap-v6-forms`                 | Merged as [#165](https://github.com/VividLemon/bootstrap-vue-next/pull/165) (`afa519b2`)  |
| 1    | Tables                                               | Content             | `bootstrap-v6-tables`                | Merged as [#166](https://github.com/VividLemon/bootstrap-vue-next/pull/166) (`9d1c103a`)  |
| 1    | Feedback (alert, toast, spinner, badge, placeholder) | Feedback            | `bootstrap-v6-feedback`              | Merged as [#167](https://github.com/VividLemon/bootstrap-vue-next/pull/167) (`561b981f`)  |
| 1    | Navigation (nav, tabs, list group, pagination)       | Navigation          | `bootstrap-v6-navigation`            | Merged as [#168](https://github.com/VividLemon/bootstrap-vue-next/pull/168) (`14641f1e`)  |
| 2    | Buttons                                              | Buttons             | `bootstrap-v6-wave2-buttons`         | Merged as [#186](https://github.com/VividLemon/bootstrap-vue-next/pull/186) (`060a456f7`) |
| 2    | Floating UI (popover, tooltip)                       | Floating UI         | `floating-ui-native`                 | Merged as [#184](https://github.com/VividLemon/bootstrap-vue-next/pull/184) (`6476b00b3`) |
| 2    | Breadcrumb and card                                  | Breadcrumb and Card | `bootstrap-v6-wave2-breadcrumb-card` | Merged as [#187](https://github.com/VividLemon/bootstrap-vue-next/pull/187) (`3707b7221`) |

Both known merge overlaps (BNavForm between forms and navigation; `useTableHelpers.ts` between #179 and tables) were resolved in the merges.

Tables batch follow-ups (from its report):

- Stacked tables now always render a wrapper (`table-responsive`) because v6 stacking uses container queries; breakpoints compare against the wrapper, not the viewport. Users lose the side-by-side label layout, `<th>` body cell stacking, `tfoot` stacking and `labelStacked`; single-cell rows render bold. All of this belongs in the `btable` / `btablesimple` migration notes.
- `table.md` still says stacked overrides sticky header/columns, which is no longer accurate.
- `src/styles/_breakpoints.scss` is now unused; remove it in cleanup.

Navigation batch follow-ups (from its report):

- `BTabs` `navItemAttrs` is renamed `navLinkAttrs` (it always targeted the `.nav-link` button), and `activeNavItemAttrs` / `inactiveNavItemAttrs` are removed because they duplicated `activeNavLinkAttrs` / `inactiveNavLinkAttrs`. The `<li>` stays reachable through `BTab` `titleItemAttrs`.
- Tab panes now toggle only `.active` (v6 fades with `@starting-style`); `fade` / `show` and the timer are gone. There are no `shown` / `hidden` tab events.
- `b-pagination-pills` stays custom CSS (v6 has no pagination pills); the docs say so.
- Not checked visually: dark mode, `NavPillCard.vue` (pills in a card header now render as normal v6 pills), fill/justified pills.

Feedback batch follow-ups (from its report):

- `BAlert` and `BToast` are on the native path; nothing renders while hidden (before, a hidden element stayed in the DOM). Migration notes: `shown` / `hidden` timing, `solid` → `translucent`, `*Class` → `*Attrs`, no `fade` / `show` / `alert-dismissible` classes.
- v6 `.alert` has no bottom margin, so consecutive alerts sit flush. Native behavior; mention it in the migration notes.
- `showOnPause` is removed from `BAlert` / `BToast`: it never had an effect, because a paused countdown never hides the component.
- Expect a merge conflict in `architecture/ARIA_VISIBILITY.md` (native/legacy table) with the floating UI batch.

Floating UI batch follow-ups (from its report):

- `BPopover` / `BTooltip` are on the native path. Migration notes: `shown` / `hidden` timing, no `fade` class, `titleClass` / `bodyClass` → `titleAttrs` / `bodyAttrs` (also as `v-b-popover` / `v-b-tooltip` object keys), Escape hides (trigger `'esc'`), `aria-describedby` on the trigger, and a trigger firing during a show in progress no longer emits a second `show`.
- Escape is skipped for `manual` and `noAutoClose` popovers (the plan did not say; v6 has neither prop). Confirm or change.
- The migration pages and their "After" fragments (`bpopover.md`, `btooltip.md`, `v-b-popover.md`, `v-b-tooltip.md`, `*DirectiveCustomClassAfter.html`, `PopoverVariantBSVN.vue`) still show `bodyClass` / `titleClass`; they are Phase 3.
- `usePopover` / the orchestrator were not changed. G1 step 2 removed the `<TransitionGroup>` / `<span>` wrappers for orchestrated popovers and tooltips; `BOrchestrator` still passes them `teleport-disabled`.
- `useLegacyShowHide` is now used by BOffcanvas and BDropdown only (BModal was replaced by the native BDialog in #183).

Buttons batch follow-ups (from its report):

- New type `ButtonSize` (`Size | 'xs'`) for `BButton` and `BButtonGroup` `size`. Components that pass their own `size` on to a button (`BDropdown`, `BFormFile`, ...) keep `Size`.
- `BButton` adds `input-group-btn` whenever a `BInputGroup` is an ancestor, also when it is not a direct child (v6's rule only matches direct children, so the class is inert there).
- Toolbar demos no longer add `mx-1` / `me-1`; v6 `.btn-toolbar` has a gap. Mention in the migration notes.

Breadcrumb and card batch follow-ups (from its report):

- `BCard` `headerClass` / `bodyClass` / `footerClass` → `headerAttrs` / `bodyAttrs` / `footerAttrs`, and `BBreadcrumb` `olClass` is removed in favor of the existing `olAttrs` (the part attrs rule). Migration notes.
- `BCard` `img-placement="end"` now renders the image after the body, as v6's `.card-row` expects; before, it rendered first.
- Body colors were already passed to `BCardBody` (`bodyColor`); nothing to do for that plan item.
- Manually placed breadcrumb items use `<BBreadcrumbDivider />` in the docs instead of a raw `<li class="breadcrumb-divider" />`; the raw markup still works but has no `aria-hidden`.
- `CardHorizontal.vue` now uses `.card-row` with `BCardImg placement="start"` instead of grid columns; it is no longer responsive at `md`.

Forms batch follow-ups (from its report):

- Also removed: `buttonGroup` on checks (only skipped the wrapper div, which no longer exists) and `BFormCheckbox` `inputClass` → `inputAttrs`. `BFormRadio` still sends all attributes, `class` included, to the input.
- Non-stacked check/radio groups use `d-flex flex-wrap column-gap-5` because v6 has no inline check class; standalone docs examples use the same utilities. Mention in the migration notes.
- A plain switch renders `<div class="switch">` around the input; button mode wins over `switch`.
- `BFormFile`'s custom control now carries `.form-control` to pick up v6 tokens, sizes and validation borders; its `plain` mode is kept.
- `BDropdownForm` gained `validate`; `formClass` on `BNavForm` / `BDropdownForm` is left to the navigation (done) and dropdown (deferred) batches.
- Not checked: dark mode, docs demos visually, input-group checkbox addon demos (`me-n2`) against the v6 `.form-field` gap.

### Resuming

1. Start each batch from the current `origin/bootstrap-v6` in its own worktree, with the batch agent instructions below.
2. When a batch's checks pass, push its branch and open a PR into `bootstrap-v6`.
3. After the PR merges, update this section and the Status table, and check that its breaking changes are in [`BOOTSTRAP_V6_BREAKING_CHANGES.md`](./BOOTSTRAP_V6_BREAKING_CHANGES.md) (move its entry out of "Pending").
4. Order: wave 2, then the show/hide machine (S1) and the new components (see `BOOTSTRAP_V6_NEW_COMPONENTS.md`), then Phase 3 (migration docs), then the cleanup section, then [Post-migration](#post-migration-api-docs-generated-from-source), then the [final step](#final-step-consolidate-the-library-rules-for-agents) (always last).

### Required checks

- `bun run --filter bootstrap-vue-next test:lint`, `test:unit:ci`, `build`
- `bun run --filter docs type-check` — not a plain `vue-tsc --noEmit` in `apps/docs`, whose root tsconfig contains no files and checks nothing
- `cd apps/playground && npx vue-tsc --build --force`
- `bunx vp run -r --no-cache build` (docs site and Nuxt) before each phase is marked done

### Batch agent instructions

Every batch agent receives these instructions plus its batch's components and plan section.

1. **Base check first.** Worktrees for this project have been created from `main` by mistake. Run `git merge-base --is-ancestor origin/bootstrap-v6 HEAD`; if it fails and there are no commits yet, `git reset --hard origin/bootstrap-v6`. Then `bun install --frozen-lockfile --ignore-scripts`.
2. **Read** `AGENTS.md`, this plan (implement exactly what it says for the batch, including the cross-cutting rules), and `architecture/ARIA_VISIBILITY.md` plus the JSDoc in `useShowHide.ts` / `useCssTransition.ts` when moving a component to the native transition path. Bootstrap v6 references: `packages/bootstrap-vue-next/node_modules/bootstrap/dist/css/bootstrap.css`, `scss/`, `js/src/`, and https://getbootstrap.com/docs/6.0/. The original research reports are lost, so re-derive details from the code and v6 sources; when something wasn't anticipated, follow v6 native behavior, make the smallest correct change, and report it.
3. **Rules.** No compatibility shims. Apply the part attrs rule to every in-scope component (specs for the class merge). Update specs, docs `*.data.ts`, `apps/docs/src/utils/*.ts`, docs pages and demos, and playground usages. Do not write `migration-data` pages or edit this plan, except: add a row to [`BOOTSTRAP_V6_BREAKING_CHANGES.md`](./BOOTSTRAP_V6_BREAKING_CHANGES.md) for every breaking change (format and rules at the top of that file). Keep `ComponentProps.ts` edits inside the batch's interfaces, line-local. No `git commit --no-verify`.
4. **Verify** with the required checks above, plus a headless Chromium check (installed `playwright-core`) where behavior or layout changed — via the package dev server on port 5174 with a temporary `src/App.vue` (reverted before committing) or a static SSR render with v6 `bootstrap.css` and the built library CSS. Report what could not be verified.
5. **Commit** focused Conventional Commits (`!` and a `BREAKING CHANGE:` footer for API or markup changes), each ending with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`, on the worktree branch; do not push. Final report: branch, commit SHAs, check results, every breaking change (old → new, matching the ledger rows), unanticipated findings, files touched outside the batch, and what wasn't verified.

## Cross-cutting decisions

### CSS cascade layer

- Wrap all library CSS in Bootstrap's `@layer components`.
- Emit Bootstrap's full layer order statement at the top of the library CSS so load order cannot reorder the layers:
  `@layer colors, config, root, reboot, layout, content, forms, components, custom, helpers, utilities;`
- Remove `!important`s that only existed to beat Bootstrap's unlayered v5 CSS.
- Done in `6e762b88`. Kept `!important` on `.bv-d-<bp>-down-none` (must beat display utilities), `.no-transition`, and the BTable sticky-header print rules (must beat inline styles).
- Migration notes must mention:
  - Rules that tie on specificity still rely on the library CSS loading after Bootstrap's CSS.
  - Partials are now loaded with `meta.load-css`, so consumers compiling `src/styles/styles.scss` can no longer override the library's `!default` Sass variables (e.g. `$b-table-sort-icon-*`, `$b-avatar-size`) by declaring them before the import.
  - Bootstrap 6.0.0-alpha.1 leaves some rules unlayered (`:root` tokens, `.fade`, `.collapse`, `.drawer`); they beat layered library rules. Alpha.2 layers `.drawer` and the `.collapse` transition (now inside `@layer components`); `:root`, `.fade` and the `.collapse` base rules (`display: none` when not shown) are still unlayered.

### Breakpoints

- `Breakpoint = 'sm' | 'md' | 'lg' | 'xl' | '2xl'`. `xxl` is removed with no alias.
- Responsive classes use v6 prefix syntax: `md:col-6`, `2xl:table-responsive`, `md:list-group-horizontal`.
- Breakpoint widths follow v6: sm 576, md 768, lg 1024, xl 1280, 2xl 1536.

### Responsive and state objects

- Per-breakpoint and per-state props are replaced by a single object prop. Object only, never a `T | object` union (avoids Vue prop-type inference problems).
- Keys are v6 class prefixes. `xs` means "no prefix".

```ts
type ResponsiveKey = 'xs' | Breakpoint
type Responsive<T> = Partial<Record<ResponsiveKey, T>>
type HoverState<T> = Partial<Record<'xs' | 'hover', T>>
```

```vue-html
<BCol :cols="{ xs: 12, md: 6, '2xl': 4 }" :offset="{ md: 2 }" :order="{ lg: 'first' }" />
<!-- col-12 md:col-6 2xl:col-4 md:offset-2 lg:order-first -->
<BLink :opacity="{ xs: 50, hover: 100 }" />
<!-- link-50 hover:link-100 -->
```

### Prefixed color props become objects

Every `<part>Theme` / `<part>Bg` / `<part>Fg` trio (the 19 `*ColorExtendables` interfaces in `types/ColorTypes.ts`, plus inline families such as `badge*`) becomes one `<part>Color` object prop typed as `ColorExtendables` (plus `border` where the part has a border prop).

The component's own colors follow the same rule: the root `theme` / `bg` / `fg` (and `border`) props become one `color` object prop on every component (declared on each props interface as `color?: ColorExtendables | null`, or `ColorBorderExtendables` for components with a border). Built-in defaults (BButton / BBadge / BAvatar / BFormTag / BDropdown `secondary`, BAlert `info`, BPlaceholderButton `primary`, BFormText / BCardSubtitle `fg: '2'`, BOverlay `bg: 'body'`) are merged per key with `resolvePartColor`, like part objects.

```vue-html
<BBadge :color="{ theme: 'success' }" />
<BCard :color="{ bg: 'subtle-primary', border: 'primary' }" :header-color="{ theme: 'primary' }" :body-color="{ fg: '2' }" />
```

- `color` includes `border` on BCard, BCardBody, BCardHeader / BCardFooter and BTableSimple / BTableLite / BTable.
- Components with fewer keys take a `Pick`: BPlaceholder `bg` / `fg`, BOverlay `bg`, BFormText / BCardSubtitle `fg`. BSpinner's `theme` key accepts a single `ThemeColor`.
- `underlineTheme` on BLink (and everything extending its props) becomes `color.underline` (`LinkColorExtendables`).
- BFormRating's CSS-string `color` prop is removed (it collided with the object); set a CSS `color` through `style` or a class.
- BOverlay's CSS-string `bgColor` is renamed `bgCss`, so no `*Color` name is a plain string.
- Table data keeps its shape: field `theme` / `bg` / `fg` and item `_rowTheme` / `_cellThemes` etc. stay flat.

- `headerBorder` / `bodyBorder` / `footerBorder` move into the matching `<part>Color` object.
- `subtitleFg` becomes `subtitleColor: { fg }`.
- `*Variant` props that select a button style (`buttonVariant`, `closeVariant`, `okVariant`, …) are styles, not colors, and stay separate.
- Applies to all components now, including deferred ones, because these props were introduced in this same major release.
- Check whether `BApp` defaults merge object props deeply or replace them, and document the behavior.

### Prop families become objects

A family of props that configures one thing becomes one object prop, unless one member is the switch that turns the feature on and is commonly used alone (then the family stays flat). Defaults merge per key, like the color objects.

Objects:

- `roundedSides: { top, bottom, start, end }` (BAvatar, BAvatarGroup, BImg, BCardImg, BOverlay). `rounded` stays a flat prop for all corners: it is the common case.
- BLink (and every component extending its props) `underline: { color, offset, opacity }` replaces `color.underline`, `underlineOffset` and `underlineOpacity`.
- BOverlay `spinner: { color, small, type }`. BOffcanvas `headerClose: { label, color, variant, attrs }` (`CloseButtonOptions`).
- BAlert / BToast `close: { content, label, color, variant, attrs }` and `progress: boolean | { animated, color, precision, showProgress, showValue, striped }` (feedback batch). `progress` replaces `progressProps` and BToast's `noProgress`; the countdown bar is opt-in on both.
- BAlert markup follows v6's "more complex layouts" alert: the root stays v6's flex row, a `d-flex flex-column` wrapper holds the heading and body, and the close button is a direct child of `.alert` beside it (no longer inside `.alert-heading`). With a countdown bar the root gets `flex-wrap` and the bar `w-100`, so it sits on its own full-width line.
- BPagination `labels: { firstPage, prevPage, nextPage, lastPage, page }` and `first` / `last: { text, attrs, number }`, `prev` / `next` / `ellipsis: { text, attrs }` (navigation batch).
- BFormSpinbutton `labels: { increment, decrement }` and `repeat: { delay, interval, threshold, stepMultiplier }`; BFormSelect, BFormDatalist, BFormSelectOptionGroup, BFormRadioGroup and BFormCheckboxGroup `fields: { text, value, disabled, label, options }` (forms batch).
- Tables (tables batch): `TableField` `color`, `sort: true | { direction, initialDirection, byFormatted, compare, must }` (`must` overrides the table's `mustSort`, which is now `boolean` only), `header: { title, abbr }`; `TableItem` `_rowColor` and `_cellColors`; BTableLite / BTable `thead: { attrs, trAttrs, color, rowColor }`, `tbody: { attrs, trAttrs }`, `tfoot: { attrs, trAttrs, color, rowColor }`; BTable `labels: { sortAsc, sortDesc, sortClear }` and `empty: { text, filteredText }`.

Stay flat: `TableField` `thAttrs` / `tdAttrs` (attribute objects or functions; `class` and `style` go inside them, replacing `th: { class, style, attr }` / `td: { class, attr }`), BCard / BCarouselSlide / BPlaceholderCard `img*`, the BCard parts (`header`, `footer`, `body`, `title`, `subtitle`), BButton `loading*`, checkbox / radio `button*`, BLink `prefetch*`, BImg `blank*` / `fluid*`, BTableSimple `striped*`, the `show*` flags, gutters and alignment, BFormGroup `label*`. BLink `noPrefetch` is removed (`:prefetch="false"`).

Not covered here: BModal `ok*` / `cancel*` / `headerClose*`, BDropdown `split*` / `toggle*`, BFormTags, BCarousel and BAvatar `badge*`, which the new-component plans replace.

### Part attributes (`*Attrs` replaces `*Class`)

- Every configurable inner part gets a `<part>Attrs` prop; every `<part>Class` prop is removed. Users write `:header-attrs="{ class: '…' }"`.
- Tag props (`headerTag`, `bodyTag`, …) and behavior props (`closeLabel`, `closeContent`, `okTitle`, `okDisabled`, …) stay as flat props.
- Attrs are bound with `v-bind`, so `class` and `style` merge with the component's own. Specs cover the merge per part.
- State-specific class props become state-specific attrs props (`activeNavLinkClass` → `activeNavLinkAttrs`).
- Applied now to in-scope components; applied to deferred components during their own migration (see below).

### Transitions (native, no Vue `<Transition>`)

Bootstrap v6 lets CSS own all motion: JavaScript toggles a state class (`.show`, `.active`, `.hiding`), waits for the transition to end, then fires the event. `{component}-instant` opts one element out. Zero duration resolves on the next tick.

- New composable `useCssTransition(el)`: applies a class change, waits a frame, awaits `el.getAnimations()` finished; zero duration resolves next frame; a newer toggle invalidates an older wait so no stale event fires.
- `useShowHide` becomes state + v-model + cancelable `show` / `hide` and `shown` / `hidden` events only, with no class or timing logic.
- Elements stay mounted while hidden, as in v6. `lazy` / `unmountLazy` unmount only after `hidden`.
- Remove Vue `<Transition>` from in-scope components. Deferred components may keep the old internal path until their migration; delete it once nothing uses it.
- **Remove `transProps`** from the public API everywhere. Its uses map to native replacements:

| `transProps` was used for | Replacement                                                  |
| ------------------------- | ------------------------------------------------------------ |
| enter/leave hooks         | `show` / `shown` / `hide` / `hidden` events                  |
| duration, easing          | `--bs-{component}-transition-duration` / `-timing` tokens    |
| custom classes            | `--bs-{component}-transition-property` + user CSS on `.show` |
| disabling motion          | `noTransition` or the `transition-none` utility              |

- **Rename `noFade` and `noAnimation` to `noTransition`** everywhere (`ShowHideProps`, `BTabs`, `BOverlay`, `BCarousel`, `BTransition`). It adds the component's `-instant` class.
- **Remove the `collapsed` / `not-collapsed` trigger classes.**
- Done: `useCssTransition` and the split `useShowHide` (native core + `useLegacyShowHide` for components not yet migrated); `noTransition` rename; `transProps` removed; trigger classes removed; `BCollapse` migrated; `ARIA_VISIBILITY.md` rewritten.
- To adopt the native path, a component passes `{transition: () => run()}` to `useShowHide` and binds `{show: visible, '<comp>-instant': props.noTransition || instant}`. See the composable's JSDoc and `ARIA_VISIBILITY.md`.
- `BAlert`, `BToast` (#167), `BPopover` / `BTooltip` (#184) and `BOverlay` (#233) are on the native path. Only `BOffcanvas` and `BDropdown` / `BNavItemDropdown` remain on `useLegacyShowHide`; delete it once Drawer (G1 step 3) and Menu (G2) replace them.
- v6 alpha.1 has no `collapse-instant` class: `BCollapse` `noTransition` uses the `transition-none` utility. Because 6.0.0-alpha.1 emits `.fade` and `.collapse` transitions outside any layer, `BCollapse` also sets `--bs-transition-collapse-duration: 0s` inline while instant. **Alpha.2 fixes both** ([twbs/bootstrap#43403](https://github.com/twbs/bootstrap/pull/43403)): it adds `.collapse-instant` and moves the collapse transition into `@layer components`. When the library moves to alpha.2, render `collapse-instant` for `noTransition` and drop the inline workaround.
- `shown` / `hidden` now fire when the CSS transition ends; an interrupted transition never fires its `shown` / `hidden`. Migration notes must say so.
- In-scope components: `BCollapse` (+ `vBToggle`), `BAlert`, `BToast`, `BPopover` / `BTooltip`, `BTabs`. `BAccordionItem` renders `BCollapse` and changes with it.

### Slot props for elements the component controls

Slot names, and whether a slot fills or replaces an element, are in [`SLOTS.md`](./SLOTS.md) (2026-12-24): `#close` fills, `#close-wrapper` replaces. This section is about the `props` object.

Decided 2026-11-21, first applied to `BPopover` / `BTooltip` ([#184](https://github.com/VividLemon/bootstrap-vue-next/pull/184)).

- When a slot renders an element that the component must wire up (listeners, a ref, ARIA attributes), its scope has a `props` object meant to be bound with `v-bind="props"` on that one element. This is the Vuetify 3 pattern (`#activator="{ props }"`).
- **Always a `props` object, never flat** (decided by the maintainer 2026-11-27): even when the scope holds nothing else, the attributes go under `props` (`#img="{ props }"` → `<img v-bind="props">`). A flat scope can't grow: a value added to it later (`index`, `loaded`) would be bound onto every user's element as an attribute, silently, so going nested later would break every template. With `props`, new scope values sit next to it without touching what is bound. Other scope values (state, functions) sit next to `props`.
- The key is always `props`, never `attrs` / `handlers` / `on`, and it is typed.
- Content slots (titles, bodies, button content) don't get one; their `-wrapper` slot does. Icon and image slots whose element needs a Bootstrap class get `props` with that class (C3).
- A component that needs an element the user may not render in a slot (directives, orchestrators, foreign DOM) also takes it as a prop, named after the same role as the slot (`activator`).
- Applied: `BPopover` / `BTooltip` `#activator` (#184); `BMenu` `#activator` (#212: `ref`, `id`, `aria-expanded`, `aria-controls`, click and keyboard handlers); `BFormChips` `#chip` (#201: `data-bs-chip-value`, `tabindex`, `aria-pressed` under `props`, next to `value` / `index` / `selected` / `remove`; the component finds chips by `[data-bs-chip-value]`, which binding `props` guarantees, instead of requiring the `.chip` class on a direct child) and `BChip` `#img` (#201: `props` = `{class: 'chip-img'}`). `BFormField` default slot (#198: `props: {id, 'aria-describedby'}` for its one control, next to `labelId`; several controls go in a `BFormGroup` instead). The wrapper slots `#close-wrapper` (`BAlert`, `BToast`), `#header-close-wrapper` (`BDialog`, `BDrawer`, `BNavbarDrawer`) and `#increment-wrapper` / `#decrement-wrapper` (`BFormSpinbutton`) (#269).
- Also applied (#271): `BOverlay` `#overlay`, `BCollapse` `#header` / `#footer`, Dialog / Drawer `#header`, the icon and image slots, and the `BTable` row slots (`expansion.props`). See the status table in [`SLOT_PROPS_AUDIT.md`](./SLOT_PROPS_AUDIT.md).
- Candidates (scan of 2026-11-27):
  - **`BCarousel` `controls`** (partial, [#202](https://github.com/VividLemon/bootstrap-vue-next/pull/202)): custom prev / next / play buttons get only functions (no `aria-controls`, labels or disabled state). One slot renders several elements, so one flat `props` doesn't fit. Its shape is open (K11), see [`WRAP_OR_FILL_SLOTS.md`](./WRAP_OR_FILL_SLOTS.md#bcarousel-controls-k11-open).
  - **`BDialog` / `BDrawer` `#activator`** (low): `useComponentToggle().props` and `show()` cover opening; mainly `aria-expanded` on the opener.
  - **G2 `BCombobox` input**: use `props`. The `BAutocomplete` `input` slot it replaces already passes a flat attrs-and-listeners object (the pre-rule shape).
- Not candidates: content-only slots (tab titles, pagination pages, spinbutton / rating content, carousel captions); a single slot holding many items (`BMenu` items, `BButtonToolbar`: no per-item slot, and v6 queries them too; items would register through inject if that ever needs hardening); elements the component renders itself (`BTabs` buttons, `BPagination` pages: template refs, not slot props).

### Directives removed in favor of composables

Decided 2026-11-27 ([#195](https://github.com/VividLemon/bootstrap-vue-next/pull/195)). The library ships no directives. Each one already had a composable or component counterpart, and the directives were a second, thinner API over them (with their own bugs, such as [#3355](https://github.com/bootstrap-vue-next/bootstrap-vue-next/issues/3355)):

- `v-b-toggle` / `v-b-modal` → `useComponentToggle(id)`, which returns `props` for the trigger (`ref` + `aria-controls`, typed `ComponentToggleTriggerProps`). The ref registers the element with the target, so clicks, `aria-expanded` and the Dialog swap work as the directive did. It takes several ids, and several elements can share one `props`.
- `v-b-tooltip` / `v-b-popover` → `<BTooltip>` / `<BPopover>` with `#activator="{ props }"`, or the `activator` prop / `usePopover().tooltip()` / `popover()` for elements the user doesn't render.
- `v-b-color-mode` → `data-bs-theme` or `useBootstrapColorMode`.
- `v-b-scrollspy` → `useScrollspy` (G6).

With no directives, the directive layer goes too: the `directives` subpath, `Directives` / `directiveNames` / `directivesWithExternalPath` / `DirectiveType`, the resolver's `directives` option, the Nuxt `directives` option, and the directive-only Floating UI helpers. New features add composables or slot `props`, never directives.

### Slot presence checks

Decided 2026-11-24 ([#183](https://github.com/VividLemon/bootstrap-vue-next/pull/183)).

- Check whether a slot was passed in the **template**: `v-if="slots.footer"`. The template runs on every render, so it is always current. Never call a slot just to see whether it renders something (the removed `isEmptySlot`): that renders it twice, needs the slot's scope, and counts a `v-if` comment as content. A user drops an optional wrapper by leaving the slot out (`<template v-if="…" #footer>`).
- Slots are not reactive, so never read them in a `computed` (`computed(() => !!slots.badge)` never updates). Split such a computed: the reactive part stays a `computed`, and the template combines it with `slots.x` (or use a plain function called from the template).
- `useHasSlot` (internal, from #183) was a stopgap for script code that depended on a slot. It has been removed (see [Cleanup](#cleanup-and-verification-end-of-the-current-migration)); do not bring it back.

## Component decisions (in scope)

### Grid (`BContainer`, `BRow`, `BCol`)

- `BCol`: `cols`, `offset`, `order`, `alignSelf` are `Responsive<…>` objects. Remove `sm` / `md` / `lg` / `xl` / `xxl`, `col`, all `offset*` and `order*` props. Equal-width column is `true` (`{ md: true }` → `md:col`); `'auto'` is allowed.
- `BRow`: `cols` (row-cols), `gutterX`, `gutterY`, `alignH`, `alignV`, `alignContent` are `Responsive<…>` objects. Remove `colsSm…colsXxl`. Keep `noGutters`.
- `BContainer`: `gutterX`, `gutterY` are `Responsive<…>` objects. `fluid` stays `boolean | Breakpoint` (→ `{bp}:container`).
- Rewrite `BCol`'s `.col` fallback detection so prefix classes don't add a stray `.col`.
- Types: remove `'fill'` from alignment values; row-cols `1…6 | 'auto'`; gutters `0…12` passed straight through (document the new spacing scale, no remap); include `order-0`.
- Fix `useContainerClasses` (shared with `BNavbar`). Delete unused `utils/getBreakpointProps.ts`. Update grid docs tables (breakpoints, container widths).
- CSS Grid mode: `BGrid` / `BGridItem` (G6, see `BOOTSTRAP_V6_LAYOUT.md`).

### Buttons

- `BButton`: add `xs` size (button-only size type; `form-control-xs` doesn't exist). Add `.input-group-btn` automatically inside `BInputGroup`.
- `BButtonGroup`: add `xs` size and a `divider` boolean (`.btn-group-divider`).
- Fix toolbar demos (v6 `.btn-toolbar` has its own gap).

### Forms

- `BFormSelect`: emit `.form-control` (+ `form-control-sm/lg`) instead of `.form-select`. Remove `plain`.
- Floating labels (`BFormFloatingLabel`, `BFormGroup` floating): label renders before the control; drop `d-block` on the floating label.
- Validation: remove `validated` from `BFormGroup`, `BFormCheckboxGroup`, `BFormRadioGroup`, `BDropdownForm`. Add `validate?: boolean | 'valid'` to `BForm` (and form-rendering subcomponents such as `BNavForm`), rendering `data-bs-validate` / `data-bs-validate="valid"`.
- Tooltip feedback renders `tooltip invalid-tooltip` / `tooltip valid-tooltip`.
- `BFormGroup`: root gets `.form-field` in stacked mode; horizontal mode unchanged. `labelCols`, `contentCols`, `labelAlign` are `Responsive<…>` objects; remove all `*Sm…*Xl` variants. `labelAlign` emits `md:text-end`-style classes. `labelClass` → `labelAttrs`.
- `BFormFile`: refresh custom SCSS to v6 tokens (`--bs-control-*`, radius tokens); drop v5 validation icons.
- Remove the stale `.input-group > .form-floating` overrides in `styles.scss`.
- Checks (`BFormCheckbox`, `BFormRadio`, groups, `useFormCheck`): v6 markup — `.check` / `.radio` on the input, `check-sm/lg`, switch as `<div class="switch">` with `role="switch"`, `.form-field` instead of `.form-check`. Button mode is `<label class="btn btn-check …"><input></label>`; remove the standalone wrapper `<div>`. Remove `inline` and `reverse`. `button*` colors become `buttonColor`.

### Content

- `BTableSimple`: `responsive="md"` → `md:table-responsive`; update `_table.scss` sticky selectors.
- Stacked tables adopt v6 native: `stacked` emits `table-stacked` / `{bp}:table-stacked`, cells get `data-cell`, the wrapper provides a query container. Remove the library's stacked CSS and stacked-only props (`stackedHeading`, `labelStacked`, …).
- Remove `table-b-table-default`. Fix sort-icon light/dark switching. Fix demo `TableRowStyles.vue` (`table-success`).
- Table color families become `headColor`, `headRowColor`, `footColor`, `footRowColor`, `selectionColor`. Section class props become `*Attrs`.
- `BImg`: no changes.

### Feedback

- `BAlert`: stack vertically, drop `alert-dismissible`, `ms-auto` on close buttons; dismiss uses `.hiding` then unmounts. `close*` colors → `closeColor`; `closeClass` / `alertClass` / `headerClass` / `bodyClass` → `*Attrs`.
- `BToast`: `toast-instant` when `noTransition`; `display: flex`; remove old opacity hacks in `_toast.scss`. Add `translucent` (`.toast-translucent`), remove `solid`. Same color/attrs changes as `BAlert`.
- `BSpinner`: `spinner-sm` instead of `spinner-<type>-sm`. No workaround for the upstream grow + sm bug (`.spinner-grow` comes after `.spinner-sm` and resets its size). **Still present in alpha.2** (same rule order).
- `BBadge`: fix dot indicator (`min-h-0`). Add `variant` (`subtle` | `outline`) and a `lg` size (`.badge-lg`).
- `BPlaceholder*`: add `pulse` animation. `header*` / `footer*` colors → `headerColor` / `footerColor`.
- `BProgress`: no changes.

### Navigation

- Remove `card-header-pills` from `BNav` and `BTabs` (no v6 rule; 11 spec assertions).
- `BTabs`: `noTransition` → `tab-pane-instant`. Class props become `*Attrs`.
- Vertical pills use `nav-pills-vertical`. No workaround for fill/justified pills: fixed upstream in [twbs/bootstrap#43047](https://github.com/twbs/bootstrap/pull/43047), **released in alpha.2**.
- `BListGroup horizontal`: `true` → `list-group-horizontal`; breakpoint → `{bp}:list-group-horizontal`. Document that breakpoint values need a query-container ancestor (e.g. `.contains-inline`). No auto-wrap.
- `BCollapse`: native transition mechanism. `BPagination`: add `theme`; class props become `*Attrs`.

### Floating UI

- `BPopover` / `BTooltip`: `noTransition` → `popover-instant` / `tooltip-instant`; remove the dead `[data-popper-placement]` SCSS line; keep the bottom header-arrow rule. Add Escape-to-dismiss and `aria-describedby` on the trigger. Fix demo `PopoverStyles.vue` (`--bs-danger`, `--bs-emphasis-color`). `titleClass` / `bodyClass` → `*Attrs`.
- Trigger naming (decided 2026-11-21, #184): the `target` prop and `#target` slot become `activator`, matching Vuetify (Bootstrap's own `target` means the opposite: the element being opened). The `#activator` slot passes `props` (see [Slot props](#slot-props-for-elements-the-component-controls)), so the hidden placeholder `<span>` and the `nextElementSibling` lookup go away. The `activator` prop stays for `usePopover().create()` and elements the user doesn't render (the directives that also used it were removed in #195). `reference` is unchanged: it only positions, and defaults to the activator.

### Links

- `opacity` + `opacityHover`, `underlineOffset` + `underlineOffsetHover`, `underlineOpacity` + `underlineOpacityHover` collapse to `HoverState<…>` objects on `BLink` and every component that forwards link props.
- Link opacity values are `10…100` in steps of 10 (already done).
- Router integration, part of v6: [#185](https://github.com/VividLemon/bootstrap-vue-next/pull/185) (replaces #156). `BLink` follows vue-router's "Extending RouterLink" pattern: `<RouterLink custom>` / `<NuxtLink custom>` with our single `<a>` built from the slot scope, a plain `<a href>` for no router / VitePress / external / disabled, Nuxt prefetch driven from the slot (`prefetch()`, `shouldPrefetch()`, `prefetched`). Removes `routerTag` and `useBLinkTagResolver`; the other breaking changes are listed in the PR and belong in the `blink` migration notes. Open decision from that PR: render no `href` on a disabled link (VitePress 2 navigates disabled links because its capture-phase listener runs before ours).
- Router slot types: waiting on upstream, not actionable here. `BLink` types the RouterLink slot scope from vue-router (`UnwrapRef<UseLinkReturn>`) and keeps a hand-written copy of NuxtLink's (`NuxtLinkSlotScope`, since Nuxt does not export `NuxtLinkSlotProps`); `isRouterLinkSlotScope` / `isNuxtLinkSlotScope` guard both at runtime. Both vue-router and Nuxt need changes for the remaining type checks, and the maintainer has opened PRs to both. Revisit once they are released: replace the copy with the exported types, keeping them `import type` only and out of the emitted `.d.ts`.

### Breadcrumb and Card

- `BCard`: `img-placement="end"` renders the image after the body; pass `bodyTheme` / body color to `BCardBody`. Add `subtle` and `translucent`. Fix demos `CardOverlayImage.vue` + `card.md` (`img-placement="overlay"`), `CardNavComponent.vue` (`tag`), `CardHorizontal.vue`.
- `BBreadcrumb`: add a `divider` slot and a `BBreadcrumbDivider` component; auto dividers get `aria-hidden`.
- `BCard`: `hoverLift` renders v6 `.hover-lift` (G6, Q8). `BButton` and `BLink` have it too (A13); the other components built on `BLink` omit it.

## Deferred components

These map to components Bootstrap marks "New" in v6 and need large structural changes. Each will be migrated in its own pass. Changes marked **now** are applied during the current migration so the API stays uniform; everything else is pending and must be done when the component is migrated.

### BModal → Dialog

**Dialog core is merged** (#183: `BDialog` on a native `<dialog>`, G1 step 1; see the status note at the top of `BOOTSTRAP_V6_OVERLAYS.md`). The `useModal` result redesign of the pending list below is G1 step 2 (`useDialog`, in progress).

- **Now:** `noFade` / `noAnimation` → `noTransition`; `transProps` removed from its props; color families → `headerColor`, `bodyColor`, `footerColor`, `headerCloseColor`, `okColor`, `cancelColor`; `--bs-modal-zindex` now comes from v6 `$zindex-levels` (`dialog`, 1040).
- **Pending:**
  - Native `<dialog>` + v6 Dialog markup and lifecycle (`.hiding`, `.dialog-instant`, `.dialog-static`), native transition path instead of `<Transition>`.
  - Part attrs: `bodyClass`, `cancelClass`, `contentClass`, `dialogClass`, `footerClass`, `headerClass`, `headerCloseClass`, `modalClass`, `okClass`, `titleClass` → `*Attrs` (merge with existing `bodyAttrs` / `headerAttrs`).
  - `fullscreen` breakpoint → `md-down:dialog-fullscreen` prefix syntax (currently emits v5-style `modal-fullscreen-2xl-down`, which has no v6 CSS).
  - `useModal` result redesign: resolve with `{ trigger, ok, value? }` instead of `BvTriggerableEvent`; align with native `cancel` / `close`, `returnValue` and `closedby`.

### BOffcanvas → Drawer

- **Now:** `noTransition`, `transProps` removed, `headerCloseColor`.
- **Done early:** the JS breakpoint widths for `responsive` now come from the shared v6 `breakpointWidths` (lg 1024, xl 1280, 2xl 1536), needed for the `Breakpoint` type change.
- **Pending:** v6 Drawer markup (native `<dialog class="drawer">`, `.hiding`, `.drawer-instant`); `responsive` must emit `md:drawer` prefix syntax; part attrs (`bodyClass`, `footerClass`, `headerClass`, `headerCloseClass` → `*Attrs`).
- **SSR hydration (decided 2026-11-27, [#218](https://github.com/VividLemon/bootstrap-vue-next/pull/218)):** `BOffcanvas` can't hydrate with default settings: it teleports to `body`, which Vue can't hydrate (body holds other server-rendered content). Left for the Drawer rather than patched on `BOffcanvas`. The Drawer must hydrate with its defaults: a native `<dialog>` needs no teleport (the top layer stacks it), so don't teleport by default, or teleport to a dedicated container. Then remove `BOffcanvas` from `knownIssues` in `src/hydration.spec.ts` (`it.fails` turns red once it hydrates).

### BDropdown / BNavItemDropdown → Menu

- **Now:** `noTransition`, `transProps` removed, `splitColor`; `BDropdownForm` loses `validated` (forms decision); `BDropdownGroup` header colors → `headerColor`.
- **Pending:** v6 Menu markup and classes; part attrs (`menuClass`, `splitClass`, `toggleClass`, `wrapperClass` → `*Attrs`); `.dropdown-toggle-no-caret` overrides in `styles.scss`.
- **G2 step 1 (PR #212):** all of the pending list is done by the Menu core (`BMenu*`, native path, `menuAttrs`, fallthrough attrs on the toggle, no wrapper, no caret CSS). Split mode was removed rather than ported: a split button is composed from `BButtonGroup`, `BButton` and `BMenu`'s `#activator` (see `BOOTSTRAP_V6_MENUS.md`). `BNavItemDropdown` renders on `BMenu` until step 3 (`BNavItemMenu`).

### BNavbar

- **Now:** `useContainerClasses` fix lands with the grid.
- **Pending:** `toggleable` breakpoint → `md:navbar-expand` prefix syntax (currently emits v5-style `navbar-expand-2xl`, which has no v6 CSS); `navbar-collapse` has no v6 CSS; v6 navbar is a container query container.

### BAccordion / BAccordionItem

- **Done (G5, `bootstrap-v6-g5-accordion`):** native `<details>` / `<summary>` markup, no `BCollapse`; `name`-based exclusivity; `v-model` of ids only (`index` removed); native `toggle` event only; `lazy` kept, `unmountLazy` / `initialAnimation` removed; `gap`, `size`, `color`, `name`, `noTransition` on `BAccordion`; `headerAttrs` / `bodyAttrs` only (see `BOOTSTRAP_V6_DISPLAY.md`).
- **Item state (E1, C5):** items have no `v-model`. In a `BAccordion` its `v-model` is the only source of truth; a standalone item is uncontrolled (`open` prop, no effect in a `BAccordion`; native `toggle`). The `title` / `icon` slots get `visible`.

### BCarousel

- **Done (G5, `bootstrap-v6-g5-carousel`):** v6 scroll-snap rewrite on an internal engine ported from `carousel.ts`; no `<TransitionGroup>`; `autoplay` / `ends` / `pause` / `playPause` / `overlay` / `center` / `auto`; cancelable `slide`; captions and swipe props removed (see `BOOTSTRAP_V6_DISPLAY.md`).
- **`pause()` (I10):** lasts until `cycle()`, unlike Bootstrap, where it only stops the timer; hovering still only holds autoplay.

### BOverlay

- **Now:** `noFade` → `noTransition`; `spinner*` colors → `spinnerColor`.
- **Done (#233):** native path. `useShowHide` (driven by the `show` prop as a one-way model) + `useCssTransition`; v6 `.fade` + `.show` on the overlay element, `@starting-style` for the fade-in of a freshly mounted overlay (v6 `.fade` has no entry style), no `.fade` with `noTransition` (v6 has no `fade-instant`, and the unlayered `.fade` transition beats the layered `transition-none`). Emits only `shown` / `hidden` (no cancelable `show` / `hide`: the overlay is not dismissable). `useFadeTransition` / `useTransitions.ts` removed (no other users).

### BAvatar / BAvatarGroup

- **Done (G5, `bootstrap-v6-g5-avatar`):** v6 `.avatar` / `.avatar-img` / `.avatar-status` / `.avatar-stack` markup; `_avatar.scss` deleted; `variant: 'subtle'`, `status` / `statusLabel`, `xs`–`xl` sizes added; link, button, badge, rounding and group color props removed (see `BOOTSTRAP_V6_DISPLAY.md`).

### BFormTags → Chips

- **Now:** `tag*` / `addButton*` colors → `tagColor` / `addButtonColor`.
- **Done (G4, [#201](https://github.com/VividLemon/bootstrap-vue-next/pull/201)):** replaced by `BFormChips` / `BChip` (v6 Chips markup, `chipAttrs`, `inputAttrs`). #240 then removed `BFormChips` in favor of `<BCombobox multiple allow-custom>` (alpha.2 merged the chip input into the Combobox); `BChip` stays.

### BStepper (new)

- **Done (G5, `bootstrap-v6-g5-stepper`):** new `BStepper` / `BStepperItem` on v6 `.stepper` markup (see `BOOTSTRAP_V6_DISPLAY.md`).

### Other new-in-v6 counterparts

- `BAutocomplete` → Combobox; `BDatePicker` / `BDateRangePicker` / `BDateField` / `BDateRangeField` → `BDatepicker`, and `BTimeField` / `BTimeRangeField` removed (G4, [#243](https://github.com/VividLemon/bootstrap-vue-next/pull/243)); `BFormOtp` → OTP input (G4, [#200](https://github.com/VividLemon/bootstrap-vue-next/pull/200)); Scrollspy: `useScrollspy` rebuilt on v6 (reactive only) and `vBScrollspy` removed, along with the other directives (G6, [#195](https://github.com/VividLemon/bootstrap-vue-next/pull/195); see [Directives removed](#directives-removed-in-favor-of-composables)); `BFormInput type="range"` → `BFormRange` (G4, [#191](https://github.com/VividLemon/bootstrap-vue-next/pull/191)); `BFormGroup` → `BFormField` (G4, [#198](https://github.com/VividLemon/bootstrap-vue-next/pull/198)).
- `BFormStrength` + `usePasswordStrength` (G4 Password strength, [#192](https://github.com/VividLemon/bootstrap-vue-next/pull/192)).
- `BFormAdorn` + `.form-ghost` inside it for `BFormInput` (G4 Form adorn, [#194](https://github.com/VividLemon/bootstrap-vue-next/pull/194)).
- `BApp` / `BOrchestrator`: toast container and `<Transition>` usage follow the native transition path.

### Deferred features

- Bump to Bootstrap 6.0.0-alpha.2 to pick up upstream fixes; see [Bootstrap 6.0.0-alpha.2](#bootstrap-600-alpha2) for what it fixes and what the library has to change with it.
- A future v6 `.btn-icon` feature on `BButton` needs a new prop name: `icon` is already taken by `BLink`'s `icon-link`.

## Bootstrap 6.0.0-alpha.2

Released 2026-11-23. **The library moved to alpha.2 in [#230](https://github.com/VividLemon/bootstrap-vue-next/pull/230)** (`bootstrap` peer `^6.0.0-alpha.2`). Checked against the alpha.2 package (`dist/css/bootstrap.css`, `js/src`) on 2026-11-25 and again for #230 on 2026-12-07.

**Upstream bugs we had flagged:**

| Flagged in alpha.1                                                                          | Alpha.2                                                                                                                                                                                       | Where it was recorded                                |
| ------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| Strength text never colored (unprefixed `--strength-color: var(--danger-text)`)             | **Fixed** ([#43122](https://github.com/twbs/bootstrap/pull/43122)): CSS colors `.strength-text[data-bs-strength=…]`                                                                           | `BOOTSTRAP_V6_FORM_INPUTS.md`                        |
| Nav `fill` / `justified` pills not stretching                                               | **Fixed** ([#43047](https://github.com/twbs/bootstrap/pull/43047))                                                                                                                            | Navigation, above                                    |
| `.fade` / `.collapse` transitions unlayered (beat `transition-none`); no `collapse-instant` | **Mostly fixed** ([#43403](https://github.com/twbs/bootstrap/pull/43403)): `.collapse-instant` added, collapse transition layered. `.fade` and the `.collapse` base rules are still unlayered | CSS cascade layer, Transitions, `ARIA_VISIBILITY.md` |
| `.drawer` unlayered                                                                         | **Fixed**: `.drawer` is inside a layer                                                                                                                                                        | CSS cascade layer                                    |
| Datepicker popup below dialogs / drawers, appended to `body`                                | **Fixed** ([#43313](https://github.com/twbs/bootstrap/pull/43313)): Popover API (top layer), dialog-aware                                                                                     | `BOOTSTRAP_V6_FORM_INPUTS.md`                        |
| `.chip-input-label` in the docs but not in the CSS                                          | **Moot**: chip input removed, merged into editable Combobox ([#43300](https://github.com/twbs/bootstrap/pull/43300))                                                                          | `BOOTSTRAP_V6_FORM_INPUTS.md`                        |
| CSS Grid docs said opt-in while `$enable-cssgrid` is `true`                                 | **Fixed** in the docs ([#43240](https://github.com/twbs/bootstrap/pull/43240))                                                                                                                | `BOOTSTRAP_V6_LAYOUT.md`                             |
| Spinner `grow` + `sm`: `.spinner-grow` resets the small size                                | **Not fixed** (same rule order)                                                                                                                                                               | Feedback, above                                      |
| Navbar expand rules skip `> .{bp}:container` (`flex-wrap` stays)                            | **Not fixed**                                                                                                                                                                                 | `BOOTSTRAP_V6_NAVBAR.md`                             |
| No print utilities (`print:` / `d-print`)                                                   | Unchanged (none shipped)                                                                                                                                                                      | `BOOTSTRAP_V6_NAVBAR.md`                             |

**What the move to alpha.2 changed** ([#230](https://github.com/VividLemon/bootstrap-vue-next/pull/230)):

- Peer / dev dependency `bootstrap` → `^6.0.0-alpha.2` (library, docs, playground, Nuxt playground).
- Dropped the alpha.1 shims: `BDialog/_dialog.scss` (`.dialog-no-backdrop`, `.dialog-2xl` are in alpha.2). The orchestrated toast spacing rule stays: alpha.2 still declares `--bs-toast-spacing` on `.toast` only.
- Opacity renames ([#43317](https://github.com/twbs/bootstrap/pull/43317)): color objects render `bg-opacity-N` / `fg-opacity-N` / `border-opacity-N` and `BLink` `underline-opacity-N` (prop values unchanged); `link-N` was not renamed.
- `BCollapse`: `.collapse-instant` for `noTransition`; the inline `--bs-transition-collapse-duration` workaround is gone.
- `BFormStrength`: no inline text color (alpha.2 colors `.strength-text[data-bs-strength]`); `usePasswordStrength` counts any punctuation, symbol or space as special ([#43324](https://github.com/twbs/bootstrap/pull/43324)).
- `BDialog`: a closed `.dialog` is `display: none` and the entry animates from `@starting-style` ([#43188](https://github.com/twbs/bootstrap/pull/43188)), so `revealForFocus` was removed (focus on open checked in Chromium). [#43418](https://github.com/twbs/bootstrap/pull/43418) compared with `useDialogBase`: dismissal during entry, scroll lock release on native close / unmount, file-picker `cancel` and the start-and-end backdrop click were already handled; focus restore after a swap is unverified.
- Grid ([#43282](https://github.com/twbs/bootstrap/pull/43282)): gutters are the row `gap`; the components only emit `gx-*` / `gy-*` / `g-0`, so only the docs changed.
- `BFormChips`: alpha.2 removed `.chip-input` (chip input merged into the editable Combobox, [#43300](https://github.com/twbs/bootstrap/pull/43300)). `BFormChips` renders `.combobox-control` instead (same structure: chips + `.form-ghost`, focus, disabled and validation styles; variables `--bs-combobox-control-*`), still a standalone chips field with no listbox. G2 `BCombobox` (#240) builds the editable combobox on the same control and **removes `BFormChips`**: use `<BCombobox multiple allow-custom>`.
- Every `--bs-*` variable and class the library emits was diffed against alpha.2: besides the above, nothing it uses was removed. Five variables referenced in library SCSS / docs exist in neither alpha (`--bs-border-radius`, `--bs-secondary`, `--bs-transition-duration`, `--bs-body-color`, `--bs-breadcrumb-divider` as a token): v5 leftovers, listed as follow-ups.
- `BFormOtp`: the alpha.2 OTP input changes are ported ([#236](https://github.com/VividLemon/bootstrap-vue-next/pull/236)): native editing with undo, readonly / disabled, IME, RTL, touch, `.otp-slot-selected`, per-slot placeholder, `minlength` pattern, `spellcheck`, `badgeSpace`, `pasteTransformer`. Form reset is left to Vue (a bound value is mirrored into the `value` attribute, so a reset keeps it).

**Alpha.2 features not ported yet** (follow-ups): menu sizing and stacked submenus, `data-bs-hash` (tabs / collapse hash sync), dialog `closedby`. The chip input → editable Combobox is ported by G2 `BCombobox` (#240).

## When Bootstrap 6.0.0-alpha.3 is released

We reported two alpha.2 bugs upstream. The library ships no temporary fix for either (decided 2026-12-30), so check both in alpha.3:

| Bootstrap issue                                                                                             | What to check                                                                                                                 | If it is fixed                                                                                                                   |
| ----------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| [#43855](https://github.com/twbs/bootstrap/issues/43855): a dialog opens without its fade                   | In a browser, the dialog fades in and focus still lands inside it. An entry state with `visibility: hidden` would break focus | Nothing to change                                                                                                                |
| [#43856](https://github.com/twbs/bootstrap/issues/43856): `.hover-lift` removes a button's color transition | A lifted button fades its colors on hover                                                                                     | Remove the sentence in the "Hover lift" section of `apps/docs/src/docs/components/button.md` that says the colors change at once |

## Cleanup and verification (end of the current migration)

- **Audit slot scopes against the slot props rule** ([Slot props for elements the component controls](#slot-props-for-elements-the-component-controls)), once the open component PRs have merged (doing it earlier would conflict with them). For every slot: does it render an element the component controls? Then its bindable attributes go under a typed `props` object, never flat, with state and functions next to it; content-only slots get none. Work through the candidates listed in the rule, check slots added after this note, and record each scope change in the ledger.

- ~~**Remove `useHasSlot` before v100**~~ ([Slot presence checks](#slot-presence-checks)): done. Its users after #183:
  - ~~`BAvatar`~~: done in the G5 avatar rewrite ([#190](https://github.com/VividLemon/bootstrap-vue-next/pull/190)). The pure v6 avatar (Q4 C in `BOOTSTRAP_V6_DISPLAY.md`) has no badge, so it checks no slot and no longer uses `useHasSlot`.
  - ~~`BOffcanvas`~~ (header-close attrs): removed with it in G1 step 3 ([#228](https://github.com/VividLemon/bootstrap-vue-next/pull/228)); `BDrawer` checks slots in its template.
  - ~~`BFormCheckbox` / `BFormRadio`~~ (`hasOwnLabel`, the form-check wrapper classes): `useFormCheckClasses` now returns a function the template calls with `!!slots.default`, and the label condition is checked in the template. `useFormCheckLabelClasses` never read the slot. No markup change.
  - ~~Then delete `src/composables/useHasSlot.ts` and its spec~~: deleted. It was never exported or documented.

- ~~Sweep library SCSS for CSS variables missing from v6 (e.g. `--bs-border-radius*`, `--bs-transition-duration`) and replace them with v6 tokens~~: done in [#246](https://github.com/VividLemon/bootstrap-vue-next/pull/246). Only `--bs-transition-duration` was left (BFormRating's clear icon), now `--bs-transition-fade-duration`; the other names had already been replaced by the component PRs.
- ~~Check the `RadiusElement` scale against v6: `rounded-lg` now matches the default `rounded` radius~~: done in [#246](https://github.com/VividLemon/bootstrap-vue-next/pull/246), option B (decided 2026-12-17): `sm` / `md` / `lg` removed, numbers widened to `0`–`9` to match v6's `rounded-0`–`rounded-9`; `circle`, `pill`, `none` and `true` unchanged.
- ~~Replace v5 classes left in the docs and playground (`bg-body-tertiary`, `text-body-secondary`, `text-muted`, `bg-light`, `bg-dark`, `text-bg-*`; about 72 uses across 10 files)~~: done in [#246](https://github.com/VividLemon/bootstrap-vue-next/pull/246) (`bg-1`, `fg-2`, `fg-secondary`, `bg-3`, `fg-contrast-*`). `bsidebar.md` keeps `bg-dark text-light`: it quotes BootstrapVue usage.
- ~~Update `modal.spec.ts` tests that still use v5 values (`bodyBg: 'dark'` → `bg-dark`)~~: `modal.spec.ts` is gone; `dialog.spec.ts` already uses v6 values. The last v5 value in a spec (`theme: 'dark'` in `table-lite.spec.ts`) is now `inverse` ([#246](https://github.com/VividLemon/bootstrap-vue-next/pull/246)).
- ~~Replace v5 infix utilities left in docs components (`text-md-right` in `ComponentReference.vue` / `SourceHeader.vue`, `text-sm-right` in `TableRowDetails.vue`) with v6 prefix classes~~: done in [#246](https://github.com/VividLemon/bootstrap-vue-next/pull/246) (`md:text-end`, `sm:text-end`).
- ~~Remove `suffixPropName` in `utils/props.ts` if it still has no non-spec callers~~: removed with `utils/props.ts` and its spec in [#246](https://github.com/VividLemon/bootstrap-vue-next/pull/246) (no callers, never exported).
- ~~Run the docs formatter (`oxfmt` via lint-staged) over files from commits made with `--no-verify` (grid foundation)~~: done; `vp fmt` over the whole repo changes nothing (checked in [#246](https://github.com/VividLemon/bootstrap-vue-next/pull/246)).
- ~~Docs notes for visual v6 changes that need no code change (e.g. `.btn` is now `inline-flex` with a gap)~~: done in [#246](https://github.com/VividLemon/bootstrap-vue-next/pull/246), in the `bbutton`, `bbadge` and `bimg` migration-data notes (button and badge `inline-flex` + gap, the radius scale).
- Nuxt builds print PostCSS `Lexical error` warnings: Nuxt's CSS minifier (`postcss-calc`) doesn't understand v6's relative color syntax (`oklch(from … calc(l * .9) …)`) in Bootstrap's own CSS. Builds succeed; decide whether to document it or configure the minifier for Nuxt users.
- Spec type-checking (`vue-tsc -p tsconfig.vitest.json`) already fails in many existing specs; it is not part of the required checks.
- ~~Review `BTabs` usage as a whole (registration, the slot-reading watcher, index/id selection)~~: done in [#244](https://github.com/VividLemon/bootstrap-vue-next/pull/244) (id-only model, `v-model:index` removed, the slot-reading watcher removed, register-driven selection with one ensure-an-active-tab step, active pane on the server and first paint). The "Maximum recursive updates exceeded in component <BTabs>" loop is fixed: BTabs rendered its default slot and read every BTab's registered props in the same render, so a prop that was a new object or function on each render (render functions / JSX, e.g. `h(BTab, {titleLinkAttrs: {class: 'a'}})` or an inline `onClick`) re-triggered BTabs. The nav items now render in the internal `BTabsNavItems` component, which reads the tabs in its own render.
- **Upgrade every dependency and review their breaking changes**, before the final checks. Decided 2026-12-30 (O4 in [`BOOTSTRAP_V6_OPEN_QUESTIONS.md`](./BOOTSTRAP_V6_OPEN_QUESTIONS.md)). VueUse is done: v6 supports VueUse 15 only (`^15.1.0`), like 1.x since [#281](https://github.com/VividLemon/bootstrap-vue-next/pull/281) (decided 2027-01-01).
- Final checks: library lint, unit tests and build; docs build; playground and Nuxt builds; a pass over the built CSS for classes or variables missing from v6. The built-CSS pass is done ([#246](https://github.com/VividLemon/bootstrap-vue-next/pull/246)): every `--bs-*` variable in `dist/bootstrap-vue-next.css` resolves against alpha.2, and the only classes Bootstrap doesn't define are the library's own (`b-*`, `bv-*`, the rating, file and transition classes); the built JS has no v5 class strings.
- ~~**Investigate: the orchestrator `store` should be read-only for consumers.**~~ Done in #248: `useToast()` and `usePopover()` no longer return `store` (as `useDialog()` in #209); reads go through new `get(id)` / `list()`, read-only handles `{id, props, show(), hide()}` (`ToastHandle`, `PopoverHandle`, which adds `tooltip`). `useOrchestratorRegistry()` returns `readonly(store)`, typed with `ReadonlyMap`s. From `test/orchestrator-shallowref`: the store maps were already `shallowReactive`, and `component` / `slots` already live in the read-once second argument, so what was left was `ref(obj)` → `shallowRef(obj)` in the three composables (nested props are no longer deep proxies) and the `markRaw` in `orchestrator.spec.ts`. The `reactive()` input is documented (read until the first internal change; prefer a `ref`) rather than written back into.

## Post-migration: API docs generated from source

One of the last steps, after the migration, the deferred components and the cleanup above are done: the description move edits the same props types the migration is still changing.

Goal: the component source is the single source of truth for the API docs. Descriptions live as JSDoc on the props / slots / emits types (shown on hover in editors and shipped in the `.d.ts`), defaults come from `withDefaults`, and types come from TypeScript. The docs render that data, and every type name in a type (e.g. `Responsive` and `GutterNumbers` in `Responsive<GutterNumbers>`) links to or pops over its definition.

Decision: use **`vue-component-meta`** for extraction, plus a small in-repo layer (about 400–600 lines). No general extractor and no published package for now. Findings, measurements and prototype scripts: [DOCS_FROM_SOURCE_INVESTIGATION.md](./DOCS_FROM_SOURCE_INVESTIGATION.md).

The in-repo layer covers:

- Declared type text instead of expanded types (`Responsive<GutterNumbers>`, not `Partial<Record<…>>`).
- Event JSDoc from the emits interface (lost for the tuple-style emits this repo uses).
- BTable's pattern slots (`cell(…)`, `head(…)`, `foot(…)`) from the slots type's index signatures.
- Type linking: a table of the types exported from `src/types/index.ts`; link only types declared in this package, stop at `node_modules` and the TS lib, and show definitions as written. Flag reachable types that aren't exported.
- A thin override file for what source can't carry: `styleSpec` notes, per-component wording of shared props, pass-through defaults.
- Deprecations: if `vue-component-meta` passes through the JSDoc `@deprecated` tag, the `ComponentReference` table appends ` (deprecated)` to the prop name and renders that name cell in the Bootstrap `warning` color. Cover it with a unit test. Optional: skip it if getting the deprecated flag needs a lot of custom code.

Integration: keep the per-component `*.data.ts` loaders, so each page only ships the data it shows (VitePress inlines a loader's data into every page that imports it). Each loader becomes a thin call into one shared utility that pulls the generated data for its components in a consistent way: the extracted props / slots / emits, the override file, type links and grouping. If extraction is slow, generate at compile time instead (a pre-build step that writes JSON, cached by `vp run`, with a watch mode for the docs dev server) and have the shared utility read that output. Pin TypeScript to 6.x for this work.

Phases (about 2–3 weeks part-time):

1. Generate-and-diff tool comparing the `.data.ts` files with source; run it in CI. Fix the drift it reports (2–3 days).
2. Render the API tables from the generated data, with type links / popovers (3–5 days).
3. Move the ~1,600 descriptions into JSDoc by script, then review the shared-prop wording; delete the `.data.ts` content that is now generated (4–6 days). From this phase on, every public prop must have a JSDoc comment, even an empty one.
4. Lint rules (required, not optional): add `eslint-plugin-jsdoc` with `jsdoc({config: 'flat/recommended'})` (or its TypeScript variant, `flat/recommended-typescript`) enabled for the whole library, and require the docs-specific values (a JSDoc block on every public prop, slot and emit) only in the files that define them (`ComponentProps.ts`, `ComponentSlots.ts`, `ComponentEmits.ts` and the types they use).
5. Update `.github/copilot-instructions.md` (and `AGENTS.md` where it mentions the `*.data.ts` files) so contributors and agents document components in JSDoc on the types, not in the docs data files.

## Post-migration: type-aware linting

Decided 2026-12-23. Turn on type-aware rules in the root Vite+ lint config (`lint.options.typeAware`), so lint can report bugs that need types, such as a promise nobody awaits (`no-floating-promises`). It comes after the migration because the fixes touch many files that open v6 work also changes.

1. Check that it covers `.vue` files; most of the library is in them.
2. Measure lint time and memory before and after, for the whole repository and for the pre-commit hook.
3. Pick the rules. Calls that ignore a promise on purpose (`show()`, `hide()`, `toggle()`) need a `void` in front.
4. Fix or annotate the existing code and turn it on in its own PR. `vue-tsc` keeps doing the type check.

## Post-migration: fix up and tour the docs site

Decided 2026-12-31. This step comes after every component migration and after the two post-migration steps above, so the tour sees the final components and the generated API tables. Until then, docs glitches are collected here instead of being fixed one by one.

1. **Update the content to v100.** Go through every page under `apps/docs/src/docs` and every demo. The text, code examples and links must describe the v100 API, with no v1 names, props, classes or markup left. The [v1 migration guide](./MIGRATION_GUIDES.md) is the exception: it describes v1 on purpose.
2. **Fix the known glitches** in the list below.
3. **Tour the whole site in a browser.** Open every page in light and dark mode, at desktop and phone width. Use each demo with the mouse and the keyboard, and check the navbar, sidebar, "On this page" list, search, copy button, StackBlitz button and "Migration Notes" button. Watch the console for errors and hydration warnings. Add what you find to the list, then fix it.
4. **Check the built site with a script:** no broken internal link or anchor, no empty code block, and no page wider than a phone screen.

### Known glitches

Add to this list when you notice a docs problem during the migration.

- [ ] **Info, tip and warning boxes are unreadable in dark mode.** The text keeps its light-mode color (`rgb(60, 60, 67)`) on a dark background. See `/docs/components/app`, which has all three. VitePress switches its colors on a `.dark` class on `<html>`, but the docs only set `data-bs-theme="dark"`. Either keep `.dark` in step with the color mode or map the variables under `[data-bs-theme='dark']`, without a flash on load.
- [ ] **Code examples are hard to read in dark mode**, for the same reason: Shiki's `--shiki-light` colors are used instead of `--shiki-dark`. The `.vp-code-light` / `.vp-code-dark` rules in `Layout.vue` were written for an older VitePress.
- [ ] **25 examples show their whole file** instead of only the template. Their pages asked for a `#template` region that the demo file doesn't have, which VitePress now rejects, so the region was removed from the page. Add the region to the demo and to the page where the short version reads better. Pages: app, button, combobox, form-file, placeholder, popover, spinner, tabs, tooltip, and the v1 guide's `v-b-tooltip`.
- [ ] **Links to a missing anchor:** `button#comp-ref-b-close-button` in `drawer.md`, `#comp-ref--props` in `LinkExternal.vue`, and three on `/docs/components` (`#v-model-support`, `#simple-tables`, `#light-weight-tables`).
- [ ] **"On this page" puts a nested entry beside its parent** instead of below it ("Overview" and "v-model Support" on `/docs/components/alert`), which can add a horizontal scrollbar.
- [ ] **The navbar is collapsed behind its button on every screen width.** In 1.x it opens into a row at `lg`. `Layout.vue` got `:expand="false"` in [#226](https://github.com/VividLemon/bootstrap-vue-next/pull/226) and still holds its links in a `BCollapse`, which v6 never expands. Move the links to a `BNavbarDrawer` and set `expand="lg"`.
- [ ] **The docs build prints "Unexpected header structure"** many times, with an empty header list. Find out which pages cause it and whether anything is missing from them.

## Post-migration: verify the migration guide and skill on the docs

Decided 2026-12-31. This is the last step of the migration guide. It comes after the docs fix-up above, because the finished v100 docs are the answer key.

Goal: prove that the v100 skill is accurate. The docs app exists in both versions: on `main` for v1, and on `bootstrap-v6`, migrated by hand. Migrate the `main` version again using only the skill, then compare the two results. The skill's references are a copy of the guide, so this tests both at once.

1. **Prepare the v1 docs.** Merge `origin/main` into `bootstrap-v6` first and note the `origin/main` commit. Copy `apps/docs` from exactly that commit, so that newer work on `main` doesn't show up as a difference. Check that it builds with v1.
2. **Hide the answers.** Put the copy outside the repository, without its git history. Give it the built v100 package (`dist` with its types), not the library source. The agent that migrates it starts in a new session and gets the v100 skill as its only migration source: no ledger, architecture files, published v100 docs or `bootstrap-v6` checkout.
3. **Migrate.** The agent follows the skill from start to finish, including its own checks, and lists every place where the skill was missing, unclear or wrong. Keep this first result unchanged. It is the one to compare.
4. **Compare it with the v100 docs.** Format both the same way, then compare the demos, docs components, theme and code examples. Leave out what the skill doesn't cover: the build tools, the API data files, pages and demos for new components, rewritten prose and the migration guides themselves. Build both sites and compare the pages in a browser too, because **Behavior** rows don't show up in a code diff.
5. **Sort every difference:**

   | Cause                                                      | What to do                                                                                                     |
   | ---------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
   | The guide or skill is missing a change, or states it wrong | Fix the guide page and the ledger row, then run `sync-guide.mts`. Fix `SKILL.md` if its instructions caused it |
   | The guide is right, but the agent missed it                | Make it easier to find: the search commands or "Mistakes to avoid" in `SKILL.md`, or the wording of the row    |
   | The v100 docs are wrong or still use v1 code               | Fix the docs                                                                                                   |
   | Both are valid, or the docs were redesigned on purpose     | Nothing                                                                                                        |

6. **Repeat with a fresh copy and a new session** after the fixes, until no difference is left that the guide or skill caused.
7. **List what the docs did not test.** Go through the ledger and mark the rows that the v1 docs never use. Check those rows against the library's code and types, or with a small v1 example.

Record the commit, the number of runs and the untested rows in [`MIGRATION_GUIDES.md`](./MIGRATION_GUIDES.md).

## Post-migration: publish the docs of more than one version

Decided 2027-01-01. Must be live when v100 is released: v100 replaces the docs at the current address, and people who stay on v1 still need theirs. The v1 migration guide also links to v1 pages, and 9 of the 32 pages it links to don't exist in v100.

Goal: a version dropdown in the navbar, like the one on the BootstrapVue site. GitHub Pages can do this, because each version is just a folder of static files.

| Address                   | Docs            |
| ------------------------- | --------------- |
| `/bootstrap-vue-next/`    | Latest release  |
| `/bootstrap-vue-next/v1/` | Last v1 release |

The dropdown lists "Latest (v100.x.x)", "v1.x.x" and a link to the changelog. Like the migration guides, there is one entry per major version: v101 replaces v100 as the latest and gets no folder of its own.

1. **Base path.** `baseUrl` in `apps/docs/.vitepress/config.mts` is fixed to `/bootstrap-vue-next/`. Read it from an environment variable, in v1 and v100, so that v1 can be built for `/bootstrap-vue-next/v1/`. Check links, images, search, the sitemap and the `llms.txt` files in that build.
2. **Keep the built v1 docs.** v1 is built with pnpm and older tools, so don't rebuild it on every v100 release. Each 1.x release builds its docs once for `/v1/` and attaches them to its GitHub release as an archive.
3. **Deploy all versions together.** A Pages deployment replaces the whole site. Every docs deployment (`release-main.yaml` and `docs-deploy.yaml`) must therefore put the latest docs at the root and the v1 archive in `v1/`. A 1.x release after v100 must not put v1 back at the root. Use the same `concurrency` group for all docs deployments, because the current one is per branch.
4. **Dropdown.** Add it to the v1 and v100 docs. Both read the list from one `versions.json` at the root of the site, so older docs also learn about newer versions. Links to another version need a `target` attribute, such as `target="_self"`. Without it, VitePress looks for the page inside the current version and shows its 404 page.
5. **Old docs say they are old.** The v1 docs show an alert that links to the latest version. The 404 page links to the v1 docs, for old links such as `/docs/components/modal`.
6. **Pin the StackBlitz examples.** They use `templates/vite/package.json`, which asks for `"bootstrap-vue-next": "*"`, so the v1 examples would install v100. Give each version of the docs the range of its own major version, for Bootstrap too.
7. **Point the v1 migration guide at `/v1/`.** Replace its links to the published docs, and do the same in the copy inside the v1 skill.
8. **Test it on the fork's GitHub Pages** before the release: both versions, the dropdown in both directions, search, and a 1.x deployment after a v100 deployment.

Steps 1, 2, 3, 4, 5 and 6 also need a PR for 1.x on `main`, released before v100.

## Final step: consolidate the library rules for agents

The second-to-last step of the v6 migration, after everything above (including Post-migration) and before the [code comment audit](#absolute-last-step-audit-code-comments). Its goal is to consolidate the library-wide rules decided during the migration so they outlive this plan. Write rules, not reasoning: the reasoning stays in git history and the architecture docs.

1. **Project skills** under `.agents/skills/`, prefixed `bvn-` to keep them apart from the vendored skills. Each has a `SKILL.md` whose description says when to load it, the rules, and a few worked examples:

   | Skill                  | Covers                                                                                                                                                                                                       |
   | ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
   | `bvn-component-props`  | color objects and `<part>Color`, prop families as objects, `Responsive<T>` / `HoverState<T>`, `2xl` breakpoints and prefix classes, `*Attrs` instead of `*Class`, updating the docs `*.data.ts`              |
   | `bvn-show-hide`        | the `useShowHide` state machine, native CSS transitions with `noTransition`, `useCssTransition`, promise results, the `ShowHideSlotsData` scope                                                              |
   | `bvn-slots`            | typed `defineSlots`, the [slot `props`](#slot-props-for-elements-the-component-controls) convention, when a component also takes an element prop, [slot presence checks](#slot-presence-checks) in templates |
   | `bvn-styles`           | `@layer components`, v6 tokens, checking every class and CSS variable against `bootstrap.css`                                                                                                                |
   | `bvn-breaking-changes` | no compatibility shims, a ledger row per change, `!` / `BREAKING CHANGE:` commits, the v100 migration guide and its skill copy                                                                               |

   Merge or split them if the content suggests it; the table is a starting point. Sources: [Cross-cutting decisions](#cross-cutting-decisions), the component decisions above, the group plans, and any rules added later.

2. **`packages/bootstrap-vue-next/AGENTS.md`** (a nested `AGENTS.md`, always read by agents working in the library) as the index. One line per rule that must never be missed (for example "never add a `*Class` prop; use `*Attrs`"), each pointing at the skill to load ("load `bvn-component-props` when you add or change a prop"). Skills load only when an agent judges them relevant, so the must-follow rules stay visible here. Keep it short: it costs context on every task.
3. **Root `AGENTS.md`:** list the `bvn-*` skills next to the vendored ones and link the nested file from section 4.1. Point `.github/copilot-instructions.md` at `AGENTS.md` instead of repeating rules.
4. **Sort `architecture/`:**
   - Keep the durable design records (for example `ARIA_VISIBILITY.md`, `BOOTSTRAP_V6_SHOW_HIDE_STATE_MACHINE.md`).
   - Delete or move to `architecture/archive/` the finished working plans (this file and the `BOOTSTRAP_V6_*` group plans).
   - Keep `BOOTSTRAP_V6_BREAKING_CHANGES.md` until v100 is released. The v100 migration guide and the v100 migration skill are built from it ([`MIGRATION_GUIDES.md`](./MIGRATION_GUIDES.md)). `bvn-breaking-changes` describes the same changes from the maintainer's side and can seed those skills.
   - Leave undecided documents (`USE_TABLE_COMPOSABLE.md` and similar) in place.

## Absolute last step: audit code comments

The very last step of the v6 migration, after everything above, including the agent rules. It comes last because every earlier step still adds and rewrites comments (the JSDoc move in Post-migration adds about 1,600), and an audit done earlier would go stale again.

Why: comments written by AI agents have been flagged as reading poorly or being outdated. Most of this codebase's v6 comments were written that way, so assume any comment may be wrong until checked.

Scope: every comment and JSDoc block in `packages/bootstrap-vue-next` (components, composables, utils, types, specs, SCSS), `packages/nuxt`, the docs app (demos, docs components, `*.data.ts` leftovers), the playground and `scripts/`. Not `architecture/`: the agent rules step already sorts it.

For each comment, check:

- **Accurate:** it matches what the code does now. A comment that contradicts the code is fixed or deleted, never left.
- **Present state only:** no history or migration narration ("now", "no longer", "used to", "was moved", "after the rewrite", "v5 did…"). The history lives in git and the ledger.
- **No pointers into the process:** no PR or issue numbers, review threads, plan names or decision ids (`G5 Q9`, `#198`) unless the comment links a still-open upstream bug.
- **Says why, not what:** delete comments that restate the next line. Keep the ones that explain a constraint, a browser quirk or a non-obvious choice.
- **Reads well:** full sentences, plain words, one idea each; short enough to read at a glance.
- **JSDoc matches the signature:** parameter names, defaults, return values, `@deprecated`.
- **No leftovers:** commented-out code, stale `TODO` / `FIXME`, duplicated comments on copies of the same code.

### Mark ported Bootstrap JS with its upstream source

Where a component or composable ports behavior from Bootstrap's own JS (for example `BCarousel` from `js/src/carousel.ts`, `BTabs` from `tab.ts`, menu keyboard navigation from `menu.ts`, `BScrollspy` from `scrollspy.ts`), Bootstrap's later JS fixes don't reach us on their own: only its CSS does. As part of this audit:

1. Build the list of ported files and give each one a header comment naming its upstream source and the Bootstrap version it follows, for example `Follows bootstrap js/src/carousel.ts @ 6.0.0`.
2. Add a script (for example `scripts/bootstrap-upstream-diff`) that diffs those upstream files between the Bootstrap version in the header and a new one, and prints the commits that touched them. Run it on every Bootstrap version bump, port the fixes that apply (with their regression tests), then update the version in the headers.
3. Add a line about both to the `bvn-*` skills and `packages/bootstrap-vue-next/AGENTS.md` from the previous step.

### How

- One PR per area (library components, composables and utils, types, specs, Nuxt, docs, playground), so each diff stays reviewable.
- Start each area with a search for the usual problems, for example `grep -rnE "no longer|now |previously|used to|#[0-9]{2,}|G[0-9] Q[0-9]|TODO|FIXME"`, then read every remaining comment in the files touched.
- A person reviews every diff line by line: agents produced the problem, so an agent's audit is not trusted on its own.
- Comment-only changes: no behavior changes, no ledger rows. Anything the audit finds that is a real bug goes in its own PR.
- Add the comment rules above to the agent skills from the previous step, so new comments follow them.
