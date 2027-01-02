---
id: bforminput
title: 'v1: BFormInput Migration'
description: 'Migration notes for BFormInput from BootstrapVue to BootstrapVueNext.'
category: components
components:
  - BFormInput
match:
  - BFormInput
  - '@wheel.prevent'
  - <BFormInput>
  - '@input'
  - '@change'
  - '@update:model-value'
  - setSelectionRange
tags:
  - migration
  - components
  - bforminput
safeRewrite: false
migrationType: component-migration
introducedIn: v1
manualReviewRequired: true
related:
  - native-events
confidence: high
---

# v1: BFormInput Migration

## Summary

Migration notes for BFormInput from BootstrapVue to BootstrapVueNext.

## Affected APIs

- BFormInput

## Breaking Change

Access to the native `input` element is implemented differently due to changes in how Vue 3
handles references. See the [BFormInput documentation](https://bootstrap-vue-next.github.io/bootstrap-vue-next/docs/components/form-input#exposed-input-element) for more details.

Disabling mousewheel events on numeric inputs can be achieved using Vue's native event modifier: `@wheel.prevent`. See the [BFormInput documentation](https://bootstrap-vue-next.github.io/bootstrap-vue-next/docs/components/form-input#disabling-mousewheel-events-on-numeric-like-inputs) for usage examples.

`trim`, `lazy`, or `number` properties have been deprecated. We support the native modifiers
[`trim`, `lazy`, and `number`](https://vuejs.org/guide/essentials/forms.html#modifiers).
They work as documented in vue.js, so there is no longer a need for the properties.

### Input events

`@input` and `@change` listeners receive a native `Event`, not the value, and `@update` never fires. See [Native events](/docs/migration-guide/v1/patterns/native-events#form-events) for the replacement.

### Exposed methods

If you call methods through a template ref, `focus()` and `blur()` are unchanged. `select()`, `setSelectionRange()`, `setRangeText()`,
`setCustomValidity()`, `checkValidity()` and `reportValidity()` are no longer on the component. Call them on the exposed `element`
instead, for example `inputRef.value?.element?.select()`.

## Migration Notes

- Extracted from the canonical BootstrapVue → BootstrapVueNext migration guide.

## Safe Automatic Rewrite

No. This entry includes behavioral or structural changes and should be reviewed manually before applying automated transforms.

## Related Migrations

- [native-events](/docs/migration-guide/v1/patterns/native-events)
