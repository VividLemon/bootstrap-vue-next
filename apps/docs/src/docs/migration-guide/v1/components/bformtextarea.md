---
id: bformtextarea
title: 'v1: BFormTextarea Migration'
description: 'Migration notes for BFormTextarea from BootstrapVue to BootstrapVueNext.'
category: components
components:
  - BFormTextarea
  - BLink
match:
  - BFormTextarea
  - $refs
  - <BFormTextarea>
  - '@input'
  - '@change'
  - '@update:model-value'
  - setSelectionRange
tags:
  - migration
  - components
  - bformtextarea
safeRewrite: false
migrationType: component-migration
introducedIn: v1
manualReviewRequired: true
related:
  - native-events
confidence: high
---

# v1: BFormTextarea Migration

## Summary

Migration notes for BFormTextarea from BootstrapVue to BootstrapVueNext.

## Affected APIs

- BFormTextarea
- BLink

## Breaking Change

<DeprecatedFeature :reason="DeprecationReason.VUE3_BOOTSTRAP5_CHANGES" what="`trim`, `lazy`, and `number` props on `BFormTextarea`" :plural="true">
  We support the native modifiers
  <BLink href="https://vuejs.org/guide/essentials/forms.html#modifiers">`trim`, `lazy`, and `number`</BLink>.
  They work as documented in Vue.js, so there is no longer a need for the properties.
</DeprecatedFeature>

Access to the native `textarea` element is implemented differently due to changes in how Vue 3
handles references. Use the `element` property from the component's template ref instead of accessing `$refs` directly.
See the [BFormTextarea documentation](https://bootstrap-vue-next.github.io/bootstrap-vue-next/docs/components/form-textarea#exposed-input-properties-and-methods) for more details.

### Input events

`@input` and `@change` listeners receive a native `Event`, not the value, and `@update` never fires. See [Native events](/docs/migration-guide/v1/patterns/native-events#form-events) for the replacement.

### Exposed methods

If you call methods through a template ref, `focus()` and `blur()` are unchanged. `select()`, `setSelectionRange()`, `setRangeText()`,
`setCustomValidity()`, `checkValidity()` and `reportValidity()` are no longer on the component. Call them on the exposed `element`
instead, for example `textareaRef.value?.element?.select()`.

## Migration Notes

- Extracted from the canonical BootstrapVue → BootstrapVueNext migration guide.

## Safe Automatic Rewrite

No. This entry includes behavioral or structural changes and should be reviewed manually before applying automated transforms.

## Related Migrations

- [native-events](/docs/migration-guide/v1/patterns/native-events)

<script setup lang="ts">
import {DeprecationReason} from '../../../../types/deprecation'
</script>
