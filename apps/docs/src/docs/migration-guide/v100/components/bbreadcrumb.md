---
id: v100-bbreadcrumb
title: 'v100: BBreadcrumb'
description: 'What changes for `BBreadcrumb` and `BBreadcrumbItem`.'
category: components
components:
  - 'BBreadcrumb'
  - 'BBreadcrumbItem'
match:
  - 'BBreadcrumb'
  - 'BBreadcrumbItem'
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

# v100: BBreadcrumb

## Summary

What changes for `BBreadcrumb` and `BBreadcrumbItem`.

## BBreadcrumb

| Change                                           | v1                                                  | v100                                                                            | Migration |
| ------------------------------------------------ | --------------------------------------------------- | ------------------------------------------------------------------------------- | --------- |
| Explicit divider elements (v6)                   | separators via CSS `::before` on `.breadcrumb-item` | `items` prop renders `<li class="breadcrumb-divider">` between items            | Behavior  |
| Manually slotted items get no automatic dividers | separators automatic                                | must add `<li class="breadcrumb-divider" />` between slotted `BBreadcrumbItem`s | Manual    |
| `olClass` → `olAttrs`                            | `ol-class="x"`                                      | `:ol-attrs="{class: 'x'}"`                                                      | Rewrite   |

## BBreadcrumbItem

| Change                                   | v1                                          | v100                                                                           | Migration                  |
| ---------------------------------------- | ------------------------------------------- | ------------------------------------------------------------------------------ | -------------------------- |
| `aria-current` moved and default changed | on inner `<a>/<span>`, default `'location'` | on `<li>`, default `'page'`                                                    | Behavior                   |
| `active` class moved                     | `<li class="breadcrumb-item active">`       | `<li class="breadcrumb-item">` + inner `<span class="breadcrumb-link active">` | Behavior: update CSS/tests |
| Inner element class                      | none                                        | `breadcrumb-link` on inner `<a>/<span>`                                        | Behavior                   |
| Link `variant` → `color`                 | `variant="primary"`                         | `:color="{theme: 'primary'}"`                                                  | Rewrite                    |
| Link props                               | `opacityHover`, `underline*`, `noPrefetch`  | see [BLink](/docs/migration-guide/v100/components/blink)                       | Rewrite                    |

## Notes

- The `--bs-breadcrumb-divider` CSS variable is replaced by `--bs-breadcrumb-divider-icon`, `--bs-breadcrumb-divider-width` and `--bs-breadcrumb-divider-height`. You can also put your own content in the divider.
- `.breadcrumb` has no bottom margin by default. Add a spacing utility such as `mb-3` if you need it.

## Related Migrations

- [v100: BLink and link props](/docs/migration-guide/v100/components/blink)
