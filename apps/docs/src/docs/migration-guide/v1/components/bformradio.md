---
id: bformradio
title: 'v1: BFormRadio Migration'
description: 'Migration notes for BFormRadio from BootstrapVue to BootstrapVueNext.'
category: components
components:
  - BFormRadio
  - BFormRadioGroup
  - BFormCheckboxGroup
  - BFormSelect
match:
  - BFormRadio
  - BFormRadioGroup
  - BFormCheckboxGroup
  - BFormSelect
  - v-model
  - <BFormRadio>
  - '@input'
  - '@change'
  - '@update:model-value'
  - html-field
tags:
  - migration
  - components
  - bformradio
safeRewrite: false
migrationType: component-migration
introducedIn: v1
manualReviewRequired: true
related:
  - native-events
  - v-html-props
confidence: high
---

# v1: BFormRadio Migration

## Summary

Migration notes for BFormRadio from BootstrapVue to BootstrapVueNext.

## Affected APIs

- BFormRadio
- BFormRadioGroup
- BFormCheckboxGroup
- BFormSelect

## Breaking Change

See [BForm Components](https://bootstrap-vue-next.github.io/bootstrap-vue-next/docs/components/form-radio)

`BFormRadioGroup`, `BFormCheckboxGroup`, and `BFormSelect` now provide TypeScript type safety for the `options` prop:
the `v-model` type is inferred from the option values. See the
[Type-Safe Options](https://bootstrap-vue-next.github.io/bootstrap-vue-next/docs/reference/type-safe-options) reference for details.

### Input events

`@input` and `@change` listeners receive a native `Event`, not the checked value. See [Native events](/docs/migration-guide/v1/patterns/native-events#form-events) for the replacement.

### Default value

The `value` prop of `BFormRadio` now defaults to `true`. It had no default in BootstrapVue. Set `value` on every radio.

### BFormRadioGroup options

The `html-field` prop and the `html` key on option objects are removed. Use the `option` slot, see [Form options](/docs/migration-guide/v1/patterns/v-html-props#form-options).

## Migration Notes

- Extracted from the canonical BootstrapVue → BootstrapVueNext migration guide.

## Safe Automatic Rewrite

No. This entry includes behavioral or structural changes and should be reviewed manually before applying automated transforms.

## Related Migrations

- [v-html-props](/docs/migration-guide/v1/patterns/v-html-props)
- [native-events](/docs/migration-guide/v1/patterns/native-events)
