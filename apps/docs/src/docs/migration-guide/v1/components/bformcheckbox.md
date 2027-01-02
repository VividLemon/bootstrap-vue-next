---
id: bformcheckbox
title: 'v1: BFormCheckbox Migration'
description: '`BFormCheckbox` mostly follows the shared Vue 3 form-model migration pattern.'
category: components
components:
  - BFormCheckbox
  - BFormCheckboxGroup
match:
  - BFormCheckbox
  - v-model
  - model-value
  - update:model-value
  - <BFormCheckbox>
  - '@input'
  - '@change'
  - '@update:model-value'
  - BFormCheckboxGroup
  - html-field
tags:
  - migration
  - components
  - bformcheckbox
safeRewrite: false
migrationType: component-migration
introducedIn: v1
manualReviewRequired: true
related:
  - native-events
  - v-html-props
confidence: high
---

# v1: BFormCheckbox Migration

## Summary

`BFormCheckbox` mostly follows the shared Vue 3 form-model migration pattern.

## Affected APIs

- BFormCheckbox
- BFormCheckboxGroup

## Breaking Change

`BFormCheckbox` follows the shared BootstrapVueNext form input model changes.

BootstrapVue's `value`/`input`/`change` patterns move to Vue 3's `model-value` and `update:model-value`, which makes this migration mostly mechanical. See [BForm Components](https://bootstrap-vue-next.github.io/bootstrap-vue-next/docs/components/form-checkbox) for the component reference.

### Input events

`@input` and `@change` listeners receive a native `Event`, not the checked value. See [Native events](/docs/migration-guide/v1/patterns/native-events#form-events) for the replacement.

### BFormCheckboxGroup options

The `html-field` prop and the `html` key on option objects are removed. Use the `option` slot, see [Form options](/docs/migration-guide/v1/patterns/v-html-props#form-options).

## Migration Notes

- Extracted from the canonical BootstrapVue → BootstrapVueNext migration guide.
- This entry intentionally stays focused on the shared form-model migration rather than inventing component-specific breaking changes that are not present.

## Safe Automatic Rewrite

No. This entry includes behavioral or structural changes and should be reviewed manually before applying automated transforms.

## Related Migrations

- [v-html-props](/docs/migration-guide/v1/patterns/v-html-props)
- [native-events](/docs/migration-guide/v1/patterns/native-events)
