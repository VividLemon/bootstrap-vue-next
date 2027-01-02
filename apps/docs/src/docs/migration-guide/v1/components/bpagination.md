---
id: bpagination
title: 'v1: BPagination Migration'
description: 'Migration notes for BPagination from BootstrapVue to BootstrapVueNext.'
category: components
components:
  - BPagination
match:
  - BPagination
  - <BPagination>
  - '@input'
  - '@change'
  - '@update:model-value'
tags:
  - migration
  - components
  - bpagination
safeRewrite: false
migrationType: component-migration
introducedIn: v1
manualReviewRequired: true
related:
  - show-hide
  - native-events
confidence: high
---

# v1: BPagination Migration

## Summary

Migration notes for BPagination from BootstrapVue to BootstrapVueNext.

## Affected APIs

- BPagination

## Breaking Change

See [Show and Hide](/docs/migration-guide/v1/patterns/show-hide) shared properties.

### Input events

`@input` and `@change` never fire. `@page-click` is still available. See [Native events](/docs/migration-guide/v1/patterns/native-events#form-events) for the replacement.

### Alignment

The values `left` and `right` of the `align` prop are now `start` and `end`. `center` and `fill` are unchanged. The default is `start`.

### Exposed methods

If you called `focusFirst()`, `focusLast()`, `focusNext()`, `focusPrev()` or `focusCurrent()` through a template ref, they are no longer available.

## Migration Notes

- Extracted from the canonical BootstrapVue → BootstrapVueNext migration guide.
- Review related migrations for shared prop, event, and slot changes.

## Safe Automatic Rewrite

No. This entry includes behavioral or structural changes and should be reviewed manually before applying automated transforms.

## Related Migrations

- [native-events](/docs/migration-guide/v1/patterns/native-events)
- [show-hide](/docs/migration-guide/v1/patterns/show-hide)
