---
id: bform
title: BForm Migration
description: 'Migration notes for BForm from BootstrapVue to BootstrapVueNext.'
category: components
components:
  - BForm
  - BFormRow
  - BFormDatalist
  - BFormRadioGroup
  - BFormSelect
  - BFormSelectOptionGroup
  - BFormInvalidFeedback
  - BFormValidFeedback
  - BFormText
match:
  - BForm
  - BFormRow
  - v-model
  - bootstrap-vue-next
  - "update:model-value"
  - BFormDatalist
  - BFormRadioGroup
  - BFormSelect
  - BFormSelectOptionGroup
  - <BForm>
  - BFormInvalidFeedback
  - BFormValidFeedback
  - BFormText
tags:
  - migration
  - components
  - bform
safeRewrite: true
migrationType: component-migration
introducedIn: bootstrap-vue-next
manualReviewRequired: false
related:
  - v-html-props
  - native-events
confidence: high
---

# BForm Migration

## Summary

Migration notes for BForm from BootstrapVue to BootstrapVueNext.

## Affected APIs

- BForm
- BFormRow
- BFormDatalist
- BFormRadioGroup
- BFormSelect
- BFormSelectOptionGroup
- BFormInvalidFeedback
- BFormValidFeedback
- BFormText

## Breaking Change

Bootstrap 5 has dropped form-specific layout classes for the grid system. See the
[Bootstrap 5 Changelog](https://getbootstrap.com/docs/5.3/migration/#forms), so we no longer
explicitly implement an `inline` property on the `BForm` component.
Inline forms are still supported through use of bootstrap classes. See the [inline form](/docs/components/form#inline-form)
documentation for more info.

<DeprecatedFeature :reason="DeprecationReason.BOOTSTRAP_DEPRECATED" what="`BFormRow` component">
  `BFormRow` still exists for compatibility, but it now renders a Bootstrap 5 `.row` instead of the Bootstrap 4 `.form-row`.
  The gutters are wider than before, so check the spacing by eye. For new code, use `BRow` with a gutter class, such as `class="g-2"`.
</DeprecatedFeature>

### BForm Components

`Vue 3` changed the way that `v-model` binding works and in the process changed the guidance
when naming the main model property and events for the primary model. `bootstrap-vue-next` follows
this guidance, which affects all of the wrappers for form input. If you're looking for the `value`
property or the `change` and `input` events, you'll find that functionality in the `modelValue`
property and `update:model-value` events. Bootstrap-vue-next no longer provides custom `change` and
`input` events, so the native versions of those events are now exposed. See [Native events](/docs/migration-data/patterns/native-events#form-events)
for what your old listeners receive.

See the [Vue 3 migration guide](https://v3-migration.vuejs.org/breaking-changes/v-model.html)
for more info.

See the [v-html](/docs/migration-data/patterns/v-html-props) section for information on deprecation of the `html` prop on
`BFormDatalist`, `BFormRadioGroup`, `BFormSelect`, and`BFormSelectOptionGroup`

### BFormText

The default `text-variant` has changed from `muted` to `body-secondary`, to follow Bootstrap 5.3.

### BFormInvalidFeedback and BFormValidFeedback

The props are unchanged.

## Migration Notes

- Extracted from the canonical BootstrapVue → BootstrapVueNext migration guide.
- Review related migrations for shared prop, event, and slot changes.

## Safe Automatic Rewrite

Yes. This entry is mostly mechanical and can usually be rewritten automatically when the surrounding code matches the documented patterns.

## Related Migrations

- [native-events](/docs/migration-data/patterns/native-events)
- [v-html-props](/docs/migration-data/patterns/v-html-props)

<script setup lang="ts">
import {DeprecationReason} from '../../../types/deprecation'
</script>
