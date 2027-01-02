---
id: bformselect
title: 'v1: BFormSelect Migration'
description: 'Migration notes for BFormSelect from BootstrapVue to BootstrapVueNext.'
category: components
components:
  - BFormSelect
  - BFormSelectOption
  - BFormSelectOptionGroup
match:
  - BFormSelect
  - <BFormSelect>
  - '@input'
  - '@change'
  - '@update:model-value'
  - BFormSelectOption
  - BFormSelectOptionGroup
  - html-field
tags:
  - migration
  - components
  - bformselect
safeRewrite: false
migrationType: component-migration
introducedIn: v1
manualReviewRequired: true
related:
  - native-events
  - v-html-props
confidence: high
---

# v1: BFormSelect Migration

## Summary

Migration notes for BFormSelect from BootstrapVue to BootstrapVueNext.

## Affected APIs

- BFormSelect
- BFormSelectOption
- BFormSelectOptionGroup

## Breaking Change

[Options as an object](https://bootstrap-vue.github.io/bootstrap-vue/docs/components/form-select#options-as-an-object) was deprecated in BootstrapVue and never implemented in BootstrapVueNext. This is usually a direct object-to-array rewrite, but review the mapping if the original object keys carry semantic meaning in your app.

### Input events

`@input` and `@change` listeners receive a native `Event`, not the selected value. See [Native events](/docs/migration-guide/v1/patterns/native-events#form-events) for the replacement.

### Options

The `html-field` prop and the `html` key on option objects are removed. Use the `option` slot, see [Form options](/docs/migration-guide/v1/patterns/v-html-props#form-options). The `option` slot is not used for options inside an option group.

`BFormSelectOption` is unchanged.

## Migration Notes

- Extracted from the canonical BootstrapVue → BootstrapVueNext migration guide.

## Safe Automatic Rewrite

No. This entry includes behavioral or structural changes and should be reviewed manually before applying automated transforms.

## Related Migrations

- [v-html-props](/docs/migration-guide/v1/patterns/v-html-props)
- [native-events](/docs/migration-guide/v1/patterns/native-events)
