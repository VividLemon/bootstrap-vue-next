---
id: v-b-toggle
title: v-b-toggle Migration
description: 'Migration notes for v-b-toggle from BootstrapVue to BootstrapVueNext.'
category: directives
components: []
match:
  - v-b-toggle
  - vBToggle
  - "bv::toggle::collapse"
  - "bv::toggle::state"
  - useToggle
tags:
  - migration
  - directives
  - toggle
safeRewrite: false
migrationType: directive-migration
introducedIn: bootstrap-vue-next
manualReviewRequired: true
related:
  - v-b-modal
  - bcollapse
  - setup
confidence: high
---

# v-b-toggle Migration

## Summary

Migration notes for v-b-toggle from BootstrapVue to BootstrapVueNext.

## Affected APIs

- None explicitly listed

## Breaking Change

You can still name the targets in the same ways: modifiers, the argument, a string or array value, or the `href` of a link.
The `collapsed` and `not-collapsed` classes and the `aria-expanded` and `aria-controls` attributes are still set on the trigger.

### Setup

The directive finds its targets through `BApp` or the `createBootstrap` plugin. Without one of them it does not work.
See [Setup and Installation](/docs/migration-data/patterns/setup-and-installation).

### Triggers that are not buttons or links

BootstrapVue added `role="button"`, `tabindex="0"` and Enter and Space key support when the trigger was another element, such as a `<div>`.
BootstrapVueNext does not, so such a trigger only works with a pointer. Use a `<BButton>` or a `<button>` instead:

<<< FRAGMENT ../../directives/demo/ToggleDirectiveMigration.html#before{vue-html}

becomes

<<< FRAGMENT ../../directives/demo/ToggleDirectiveMigration.html#after{vue-html}

### $root events

- `$root.$emit('bv::toggle::collapse', id)` → Call `useToggle(id)` in `setup` and use the returned `toggle()`, or bind `v-model` on the target
- `$root.$on('bv::toggle::state', ...)` → Listen to `show` and `hide` on the target, or watch its `v-model`

See [useToggle](/docs/composables/useToggle) and the [v-b-toggle documentation](/docs/directives/BToggle).

## Migration Notes

- Checked against BootstrapVue 2.23.1 and BootstrapVueNext 1.5.1.

## Safe Automatic Rewrite

No. This entry includes behavioral or structural changes and should be reviewed manually before applying automated transforms.

## Related Migrations

- [v-b-modal](/docs/migration-data/directives/v-b-modal)
- [bcollapse](/docs/migration-data/components/bcollapse)
- [setup](/docs/migration-data/patterns/setup-and-installation)
