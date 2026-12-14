---
id: btabs
title: BTabs Migration
description: 'Migration notes for BTabs from BootstrapVue to BootstrapVueNext.'
category: components
components:
  - BTabs
match:
  - BTabs
  - v-model
  - 'v-model:index'
  - nextTab
  - previousTab
  - activate-tab
  - <BTabs>
tags:
  - migration
  - components
  - btabs
safeRewrite: true
migrationType: component-migration
introducedIn: bootstrap-vue-next
manualReviewRequired: false
confidence: high
---

# BTabs Migration

## Summary

Migration notes for BTabs from BootstrapVue to BootstrapVueNext.

## Affected APIs

- BTabs

## Breaking Change

`align` prop now takes values from [`AlignmentJustifyContent`](/docs/types#alignment): `start`, `center`, `end`, `between`, `around`, and `evenly`

The primary `v-model` holds the active tab's key: the `BTab` `value` prop (new, `string | number`),
else its `id` (a tab without either gets a generated id, which the model emits). Tabs without
`value` behave as before. It is the one way to select a tab. Removed in v6:

- `v-model:index`: give your tabs a `value` (or an `id`) and bind `v-model`.
- `BTab` `active` / `v-model:active` and the exposed `activate()` / `deactivate()`: set the `BTabs`
  `v-model` to the tab's key, and compare it with the tab's key to know whether it is active.
- BootstrapVue's `nextTab()` / `previousTab()` / `firstTab()` / `lastTab()` have no replacement:
  keep the tab values in your own list and set `v-model` from it.

See
[programmatically activating and deactivating tabs](/docs/components/tabs#programmatically-activating-and-deactivating-tabs)
for details.

The `changed` event on `BTabs` is deprecated.

`activate-tab` now emits a single payload object (`{newValue, prevValue, event}`, the tab keys)
instead of positional arguments; it carries no tab indexes. It is no
longer emitted when the active tab only changes position (tabs added or removed before it), nor for
a `v-model` change from the parent.

The tab buttons are listed in the order the `BTab` components were created: a tab inserted before
existing ones gets its button at the end.

## Migration Notes

- Extracted from the canonical BootstrapVue → BootstrapVueNext migration guide.

## Safe Automatic Rewrite

Yes. This entry is mostly mechanical and can usually be rewritten automatically when the surrounding code matches the documented patterns.

## Related Migrations

- None
