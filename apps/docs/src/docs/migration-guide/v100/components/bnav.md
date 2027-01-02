---
id: v100-bnav
title: 'v100: BNav'
description: 'What changes for `BNav` and its related components.'
category: components
components:
  - 'BNav'
  - 'BNavItem'
  - 'BNavForm'
match:
  - 'BNav'
  - 'BNavItem'
  - 'BNavForm'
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

# v100: BNav

## Summary

What changes for `BNav` and its related components.

## BNav

| Change                                                     | v1                                             | v100                                                                               | Migration                   |
| ---------------------------------------------------------- | ---------------------------------------------- | ---------------------------------------------------------------------------------- | --------------------------- |
| `card-header` + `pills` no longer adds `card-header-pills` | `<ul class="nav nav-pills card-header-pills">` | `<ul class="nav nav-pills">`                                                       | Behavior; no v6 rule exists |
| Vertical pills class                                       | `vertical` + `pills` → `.flex-column`          | `.nav-pills-vertical` (no `.flex-column`); vertical non-pills still `.flex-column` | Behavior                    |

## BNavItem

| Change                              | v1                                         | v100                                                                           | Migration |
| ----------------------------------- | ------------------------------------------ | ------------------------------------------------------------------------------ | --------- |
| `linkClass` removed                 | `link-class="x"`                           | `:link-attrs="{class: 'x'}"`                                                   | Rewrite   |
| Link color prop                     | `variant`                                  | `color` object (see BLink)                                                     | Rewrite   |
| Link decorator / prefetch props     | `opacityHover`, `underline*`, `noPrefetch` | `opacity` / `underline` objects, `prefetch` (see BLink)                        | Rewrite   |
| Disabled nav link renders no `href` | `<a class="nav-link disabled" href="…">`   | `<a class="nav-link disabled" role="link" aria-disabled="true" tabindex="-1">` | Behavior  |

## BNavForm

| Change                    | v1                             | v100                                                                                                                 | Migration |
| ------------------------- | ------------------------------ | -------------------------------------------------------------------------------------------------------------------- | --------- |
| `formClass` → `formAttrs` | `form-class="x"`               | `:form-attrs="{class: 'x'}"` (merged with fallthrough attrs on the `<form>`; keys win over matching top-level props) | Rewrite   |
| `validated` → `validate`  | `validated` (`.was-validated`) | `validate?: boolean \| 'valid'` (renders `data-bs-validate` / `data-bs-validate="valid"`)                            | Rewrite   |

## Related Migrations

- [v100: BLink and link props](/docs/migration-guide/v100/components/blink)
