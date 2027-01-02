---
id: btablelight
title: 'v1: BTableLite Migration'
description: 'Migration notes for BTableLite from BootstrapVue to BootstrapVueNext.'
category: components
components:
  - BTableLite
match:
  - BTableLite
  - table-colgroup
  - <BTableLite>
  - BTableLight
  - table-variant
  - tbody-tr-attr
tags:
  - migration
  - components
  - btablelight
safeRewrite: true
migrationType: component-migration
introducedIn: v1
manualReviewRequired: false
related:
  - v-html-props
confidence: high
---

# v1: BTableLite Migration

## Summary

Migration notes for BTableLite from BootstrapVue to BootstrapVueNext.

## Affected APIs

- BTableLite

## Breaking Change

See the [v-html](/docs/migration-guide/v1/patterns/v-html-props) section for information on deprecation of the `html` prop.

`table-variant` has been renamed to `variant`, and `tbody-tr-attr` has been renamed to `tbody-tr-attrs`.

The scope of the `thead-top` slot only has `columns` and `fields`. `selectAllRows` and `clearSelected` are removed.

The slot scope for `table-colgroup` slot now only contains the `fields` prop, with the `columns` prop removed.

## Migration Notes

- Extracted from the canonical BootstrapVue → BootstrapVueNext migration guide.
- Review related migrations for shared prop, event, and slot changes.

## Safe Automatic Rewrite

Yes. This entry is mostly mechanical and can usually be rewritten automatically when the surrounding code matches the documented patterns.

## Related Migrations

- [v-html-props](/docs/migration-guide/v1/patterns/v-html-props)
