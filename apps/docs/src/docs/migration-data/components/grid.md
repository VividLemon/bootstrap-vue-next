---
id: grid
title: Grid Migration
description: 'Migration notes for Grid from BootstrapVue to BootstrapVueNext.'
category: components
components:
  - BCol
  - BContainer
  - BRow
match:
  - Grid
  - BContainer
  - BRow
  - offset-md
  - order-md
tags:
  - migration
  - components
  - grid
safeRewrite: true
migrationType: component-migration
introducedIn: bootstrap-vue-next
manualReviewRequired: false
confidence: high
---

# Grid Migration

## Summary

Migration notes for Grid from BootstrapVue to BootstrapVueNext.

## Affected APIs

- BCol
- BContainer
- BRow

## Breaking Change

BootstrapVueNext doesn't currently implement the ability to define `breakpoint` names.

See the [Bootstrap 5 migration guide](https://getbootstrap.com/docs/5.3/migration/#grid-updates), in particular
values for `order` on `<BCol>` only provides support for 1 - 5.

### Zero offset and order

A numeric zero at a breakpoint, such as `:offset-md="0"` or `:order-md="0"`, renders no class. Use the string form instead:
`offset-md="0"` or `order-md="0"`. The base props `:offset="0"` and `:order="0"` work either way.

### BContainer and BRow

The props are unchanged. `BRow` also has new `gutter-x` and `gutter-y` props.

## Migration Notes

- Extracted from the canonical BootstrapVue → BootstrapVueNext migration guide.

## Safe Automatic Rewrite

Yes. This entry is mostly mechanical and can usually be rewritten automatically when the surrounding code matches the documented patterns.

## Related Migrations

- None
