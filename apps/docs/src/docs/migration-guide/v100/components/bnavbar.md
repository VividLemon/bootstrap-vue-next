---
id: v100-bnavbar
title: 'v100: BNavbar'
description: 'What changes for `BNavbar` and its related components.'
category: components
components:
  - 'BNavbar'
  - 'BNavbarBrand'
  - 'BNavbarToggle'
match:
  - 'BNavbar'
  - 'BNavbarBrand'
  - 'BNavbarToggle'
tags:
  - migration
  - components
  - bootstrap-6
safeRewrite: false
migrationType: version-upgrade
introducedIn: v100
manualReviewRequired: true
related:
  - 'v100-blink'
confidence: high
---

# v100: BNavbar

## Summary

What changes for `BNavbar` and its related components.

## BNavbar

| Change                                                      | v1                                                                                                                              | v100                                                                                                                       | Migration                                                                                                                                                   |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `variant` → `color`                                         | `variant="primary"` (`BgColorVariant`, `.bg-primary`)                                                                           | `:color="{bg: 'primary'}"` (or `theme`/`fg`)                                                                               | Rewrite; no `light`/`dark` bg values (use layer colors / `inverse`, color mode)                                                                             |
| Breakpoint `xxl` → `2xl` for `container` / `toggleable`     | `container="xxl"`, `toggleable="xxl"`                                                                                           | `container="2xl"`, `expand="2xl"`                                                                                          | Rename (and `toggleable` → `expand`, below)                                                                                                                 |
| Breakpoint container class                                  | inner `<div class="container-md">`                                                                                              | `<div class="md:container">`                                                                                               | Behavior                                                                                                                                                    |
| `toggleable` → `expand` (inverted meaning, new default)     | `toggleable` (`false` default = always expanded, `true` = always collapsed, `'md'` = expand from md)                            | `expand` (`true` default = always expanded, `false` = always collapsed, `'md'` = expand from md)                           | Rewrite: `toggleable` / `:toggleable="false"` → drop it; `toggleable` / `:toggleable="true"` → `:expand="false"`; `toggleable="md"` → `expand="md"`         |
| Expand class uses v6 prefix syntax and is a container query | `navbar-expand-{bp}` (viewport media query; no v6 CSS)                                                                          | `{bp}:navbar-expand`, applied by the navbar's **own width** (`.navbar` is `container-type: inline-size`), not the viewport | Behavior: a navbar narrower than the breakpoint (sidebar, card) stays collapsed on wide screens; a navbar in a shrink-to-fit parent collapses to zero width |
| `print` removed                                             | `print` (rendered `.d-print`, which never had CSS)                                                                              | — (removed)                                                                                                                | Removed: Bootstrap 6 ships no print utilities                                                                                                               |
| `noAutoClose` and link-click auto-close removed             | links (`BLink`, `BNavItem`, `BDropdownItem`) inside a navbar closed the surrounding `BCollapse` on click unless `no-auto-close` | — (removed); clicking a link never closes the collapse / drawer                                                            | Manual: call the target's `hide()` on navigation (`router.afterEach`, `@click`, `useComponentToggle(id).hide()`)                                            |

## BNavbarBrand

| Change                                                                                                                           | v1        | v100      | Migration |
| -------------------------------------------------------------------------------------------------------------------------------- | --------- | --------- | --------- |
| Inherits BLink link-prop changes (`variant` → `color`, `opacity`/`underline` objects, disabled without `href`, router rendering) | see BLink | see BLink | Rewrite   |

## BNavbarToggle

| Change                         | v1                                                                                                             | v100                                                                                                                                                                           | Migration                                                                                                                                                             |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `target` accepts one id only   | `target: string \| string[]` (array toggled every id; `expanded` true when any was shown)                      | `target: string`                                                                                                                                                               | Manual: toggle several components from your own `@click`, or wrap them in one                                                                                         |
| Button markup                  | `<button class="navbar-toggler">` (`.disabled` class when disabled), icon `<span class="navbar-toggler-icon">` | `<button class="btn-icon navbar-toggler" aria-controls="<target>" aria-expanded="true\|false">`, native `disabled` only (no `.disabled` class), icon gets `aria-hidden="true"` | Behavior: update CSS / test selectors on `.disabled`; `aria-controls` / `aria-expanded` render with a `target`, or inside `BNavbar` without one (the navbar's drawer) |
| Default target inside a navbar | without `target`: no `aria-controls` / `aria-expanded`, clicks did nothing                                     | without `target` inside `BNavbar`: controls the navbar's drawer (`BNavbarDrawer`, or a `BDrawer` in it) and renders `aria-controls` / `aria-expanded`                          | Behavior: set `target` to point a toggle elsewhere                                                                                                                    |
| Default slot scope renamed     | `#default="{ expanded }"`                                                                                      | `#default="{ visible }"`                                                                                                                                                       | Rename; a leftover `expanded` is `undefined`                                                                                                                          |

## Related Migrations

- [v100: BLink and link props](/docs/migration-guide/v100/components/blink)
