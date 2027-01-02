---
id: btabs
title: 'v1: BTabs Migration'
description: 'Migration notes for BTabs from BootstrapVue to BootstrapVueNext.'
category: components
components:
  - BTabs
  - BTab
match:
  - BTabs
  - v-model
  - 'v-model:index'
  - activate-tab
  - <BTabs>
  - BTab
  - title-link-attributes
tags:
  - migration
  - components
  - btabs
safeRewrite: true
migrationType: component-migration
introducedIn: v1
manualReviewRequired: false
confidence: high
---

# v1: BTabs Migration

## Summary

Migration notes for BTabs from BootstrapVue to BootstrapVueNext.

## Affected APIs

- BTabs
- BTab

## Breaking Change

`align` prop now takes values from [`AlignmentJustifyContent`](https://bootstrap-vue-next.github.io/bootstrap-vue-next/docs/types#alignment): `start`, `center`, `end`, `between`, `around`, and `evenly`

The primary `v-model` now reflects the `id` of the currently selected tag. Use `v-model:index` to synchronize to
the current tab index. See [programmatically activating and deactivating tabs](https://bootstrap-vue-next.github.io/bootstrap-vue-next/docs/components/tabs#programmatically-activating-and-deactivating-tabs) for details.

The `changed` event on `BTabs` is deprecated.

`activate-tab` now emits a single payload object (`{newTabId, prevTabId, newTabIndex, prevTabIndex, event}`)
instead of positional arguments.

If you called `firstTab()`, `previousTab()`, `nextTab()` or `lastTab()` through a template ref, use `v-model:index` instead.

### BTab

`title-link-attributes` has been renamed to `title-link-attrs`. The `activate()` and `deactivate()` methods are unchanged.

## Migration Notes

- Extracted from the canonical BootstrapVue → BootstrapVueNext migration guide.

## Safe Automatic Rewrite

Yes. This entry is mostly mechanical and can usually be rewritten automatically when the surrounding code matches the documented patterns.

## Related Migrations

- None
