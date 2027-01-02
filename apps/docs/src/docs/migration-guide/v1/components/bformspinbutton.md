---
id: bformspinbutton
title: 'v1: BFormSpinButton Migration'
description: 'Migration notes for BFormSpinButton from BootstrapVue to BootstrapVueNext.'
category: components
components:
  - BFormSpinButton
  - BFormSpinbutton
match:
  - BFormSpinButton
  - '@input'
  - '@change'
  - '@update:model-value'
  - BFormSpinbutton
  - stepUp
  - stepDown
tags:
  - migration
  - components
  - bformspinbutton
safeRewrite: false
migrationType: component-migration
introducedIn: v1
manualReviewRequired: true
related:
  - native-events
confidence: high
---

# v1: BFormSpinButton Migration

## Summary

Migration notes for BFormSpinButton from BootstrapVue to BootstrapVueNext.

## Affected APIs

- BFormSpinButton
- BFormSpinbutton

## Breaking Change

See [BForm Components](https://bootstrap-vue-next.github.io/bootstrap-vue-next/docs/components/form-spinbutton)
The locale property in BootstrapVueNext only allows for a single locale, while BSV allows for an array of locales. If this is
a limitation that affects your scenario, please [file an issue](https://github.com/bootstrap-vue-next/bootstrap-vue-next/issues) with an explanation of the expected behavior.

### Input events

`@input` never fires. `@change` still receives the number. See [Native events](/docs/migration-guide/v1/patterns/native-events#form-events) for the replacement.

### Exposed methods

`focus()`, `blur()`, `stepUp()` and `stepDown()` are no longer available through a template ref. Change the `v-model` value instead of
calling `stepUp()` or `stepDown()`.

## Migration Notes

- Extracted from the canonical BootstrapVue → BootstrapVueNext migration guide.

## Safe Automatic Rewrite

No. This entry includes behavioral or structural changes and should be reviewed manually before applying automated transforms.

## Related Migrations

- [native-events](/docs/migration-guide/v1/patterns/native-events)
