---
id: v100-bcollapse
title: 'v100: BCollapse'
description: 'What changes for `BCollapse`.'
category: components
components:
  - 'BCollapse'
match:
  - 'BCollapse'
tags:
  - migration
  - components
  - bootstrap-6
safeRewrite: false
migrationType: version-upgrade
introducedIn: v100
manualReviewRequired: true
related:
  - 'v100-show-hide'
confidence: high
---

# v100: BCollapse

## Summary

What changes for `BCollapse`.

## Changes

| Change                                                       | v1                                                                                                                     | v100                                                                                                                                            | Migration                                                                                                                                                                                   |
| ------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Transition opt-out                                           | `noAnimation` / `noFade`                                                                                               | `noTransition`                                                                                                                                  | Rename                                                                                                                                                                                      |
| Transition props                                             | `transProps`                                                                                                           | — (removed)                                                                                                                                     | Removed                                                                                                                                                                                     |
| Rendered structure                                           | `<Transition>` wrapping the element, `v-show` (inline `display: none`) when hidden                                     | element always rendered with `.collapse`; hidden by Bootstrap v6 CSS (`.collapse:not(.show)`), no inline `display`                              | Behavior                                                                                                                                                                                    |
| Animation mechanism                                          | JS-set inline `height` / `width` + `.collapsing` class                                                                 | v6 CSS-only collapse; no `.collapsing` class, no inline size                                                                                    | Behavior: custom CSS targeting `.collapsing` must move to v6 collapse tokens                                                                                                                |
| `.show` class timing                                         | bound to `isActive` (kept until the leave transition ended)                                                            | bound to the state (`visible`): removed at the start of a hide, added at the start of a show                                                    | Behavior                                                                                                                                                                                    |
| `lazy` markup                                                | whole collapse element omitted until first shown                                                                       | `.collapse` element always rendered; only the default slot content is lazy                                                                      | Behavior                                                                                                                                                                                    |
| `shown` / `hidden`, `show()` / `hide()` / `toggle()` results | v1 `<Transition>` lifecycle                                                                                            | new lifecycle (see lifecycle rows: CSS-transition-end timing, superseded promises resolve `false`, `show(true)` → `'dispose'` on unmount, etc.) | Behavior                                                                                                                                                                                    |
| Exposed / slot `visible`                                     | `readonly(showRef)`                                                                                                    | computed state class flag (same shape, flips at show/hide start)                                                                                | Behavior                                                                                                                                                                                    |
| Instant (`noTransition`) markup                              | no transition classes                                                                                                  | `.collapse-instant`, no inline style                                                                                                            | Behavior: update CSS / test selectors                                                                                                                                                       |
| `isNav` removed                                              | `is-nav` (`.navbar-collapse` class, stray `is-nav` DOM attribute, exposed `isNav`, links closed the collapse on click) | — (removed)                                                                                                                                     | Removed: Bootstrap v6 has no `.navbar-collapse`; inside a navbar use `:expand="false"` with a plain `BCollapse`, or a drawer (see [BNavbar](/docs/migration-guide/v100/components/bnavbar)) |

## Related Migrations

- [v100: Show and hide](/docs/migration-guide/v100/patterns/show-hide)
