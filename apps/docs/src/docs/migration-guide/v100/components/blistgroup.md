---
id: v100-blistgroup
title: 'v100: BListGroup'
description: 'What changes for `BListGroup` and `BListGroupItem`.'
category: components
components:
  - 'BListGroup'
  - 'BListGroupItem'
match:
  - 'BListGroup'
  - 'BListGroupItem'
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

# v100: BListGroup

## Summary

What changes for `BListGroup` and `BListGroupItem`.

## BListGroup

| Change                        | v1                                             | v100                                                                                                              | Migration       |
| ----------------------------- | ---------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- | --------------- |
| Breakpoint `horizontal` class | `horizontal="md"` → `list-group-horizontal-md` | `md:list-group-horizontal`; v6 uses container queries, needs a query-container ancestor (e.g. `.contains-inline`) | Behavior/manual |
| `xxl` → `2xl`                 | `horizontal="xxl"`                             | `horizontal="2xl"`                                                                                                | Rename          |

## BListGroupItem

| Change                    | v1                                         | v100                                                     | Migration |
| ------------------------- | ------------------------------------------ | -------------------------------------------------------- | --------- |
| `variant` → `color.theme` | `variant="primary"`                        | `:color="{theme: 'primary'}"`                            | Rewrite   |
| Rendered class            | `list-group-item-primary`                  | `theme-primary`                                          | Behavior  |
| Link props                | `opacityHover`, `underline*`, `noPrefetch` | see [BLink](/docs/migration-guide/v100/components/blink) | Rewrite   |

## Related Migrations

- [v100: BLink and link props](/docs/migration-guide/v100/components/blink)
