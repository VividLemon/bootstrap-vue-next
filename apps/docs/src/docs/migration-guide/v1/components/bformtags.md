---
id: bformtags
title: 'v1: BFormTags Migration'
description: 'Migration notes for BFormTags from BootstrapVue to BootstrapVueNext.'
category: components
components:
  - BFormTags
  - BFormSelect
  - BFormTag
match:
  - BFormTags
  - BFormSelect
  - <BFormTags>
  - '@input'
  - '@change'
  - '@update:model-value'
  - BFormTag
  - addTag
  - removeTag
tags:
  - migration
  - components
  - bformtags
safeRewrite: false
migrationType: component-migration
introducedIn: v1
manualReviewRequired: true
related:
  - native-events
confidence: high
---

# v1: BFormTags Migration

## Summary

Migration notes for BFormTags from BootstrapVue to BootstrapVueNext.

## Affected APIs

- BFormTags
- BFormSelect
- BFormTag

## Breaking Change

In BootstrapVue, the event handlers for some of the other input controls, like `BFormSelect`, lined up with
the `inputHandlers` for the default slot's scoped properties such that one could directly bind them. See the
[BootstrapVue](https://bootstrap-vue.github.io/bootstrap-vue/docs/components/form-tags#advanced-custom-rendering-usage) documentation
for an example. This is no longer the case with BootstrapVueNext.

In general BootstrapVueNext preferred clean APIs to enabling this kind of matching of events, so many of the advanced
examples in the [BFormTags docs](https://bootstrap-vue-next.github.io/bootstrap-vue-next/docs/components/form-tags.html#custom-rendering-with-default-scoped-slot) are more explicit when binding attributes from other controls. Please
take a look at these examples for guidance when migrating.

### Input events

`@input` and `@change` listeners receive a native `Event` from the inner text input, not the array of tags. See [Native events](/docs/migration-guide/v1/patterns/native-events#form-events) for the replacement.

### Exposed methods

If you call methods through a template ref, `focus()` and `blur()` are unchanged. `addTag()`, `removeTag()` and `reset()` are not exposed.
`addTag` and `removeTag` are still in the default slot scope. You can also change the `v-model` array.

### BFormTag

The props are unchanged. The `remove` event now passes the text of the tag.

## Migration Notes

- Extracted from the canonical BootstrapVue → BootstrapVueNext migration guide.

## Safe Automatic Rewrite

No. This entry includes behavioral or structural changes and should be reviewed manually before applying automated transforms.

## Related Migrations

- [native-events](/docs/migration-guide/v1/patterns/native-events)
