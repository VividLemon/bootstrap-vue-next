---
id: native-events
title: Native Event Documentation Migration
description: 'BootstrapVueNext no longer documents bubbled native DOM events as component API events, even though native Vue event bubbling may still make those events observable at the component boundary.'
category: patterns
components:
  - BFormInput
  - BFormTextarea
  - BFormSelect
  - BFormCheckbox
  - BFormCheckboxGroup
  - BFormRadio
  - BFormRadioGroup
  - BFormRating
  - BFormSpinbutton
  - BFormTags
  - BFormFile
  - BPagination
match:
  - native events
  - click
  - bubbled events
  - "@input"
  - "@change"
  - "@update"
  - "@update:model-value"
tags:
  - migration
  - patterns
  - events
safeRewrite: false
migrationType: pattern-migration
introducedIn: bootstrap-vue-next
manualReviewRequired: true
confidence: high
---

# Native Event Documentation Migration

## Summary

BootstrapVueNext no longer documents bubbled native DOM events as component API events, even though native Vue event bubbling may still make those events observable at the component boundary.

## Affected APIs

- BFormInput
- BFormTextarea
- BFormSelect
- BFormCheckbox
- BFormCheckboxGroup
- BFormRadio
- BFormRadioGroup
- BFormRating
- BFormSpinbutton
- BFormTags
- BFormFile
- BPagination

## Breaking Change

BootstrapVue sometimes listed native events such as `click` that bubbled from the underlying HTML element. BootstrapVueNext does not capture and re-document those events as part of the component API because we want the documented event list to stay consistent with the code. Depending on the component, native Vue event bubbling may still allow the event to be observed by consumers.

### Form events

::: warning No error or warning is shown
Old `@input`, `@change` and `@update` listeners on form components still compile, but they no longer receive the new value.
:::

In BootstrapVue, form components emitted `input`, `change` and (for text inputs) `update` with the new value. BootstrapVueNext
emits the new value only through `update:model-value`. An old listener now does one of these:

| Component                                      | `@input`                                               | `@change`                                              |
| ---------------------------------------------- | ------------------------------------------------------ | ------------------------------------------------------ |
| `BFormInput`, `BFormTextarea`, `BFormSelect`   | Native `Event`                                         | Native `Event`                                         |
| `BFormCheckbox`, `BFormRadio` and their groups | Native `Event`                                         | Native `Event`                                         |
| `BFormTags`                                    | Native `Event` from the inner text input, not the tags | Native `Event` from the inner text input, not the tags |
| `BFormFile`                                    | Not a component event                                  | `Event`, not the file                                  |
| `BFormSpinbutton`                              | Never fires                                            | Still receives the number                              |
| `BFormRating`, `BPagination`                   | Never fires                                            | Never fires                                            |

`@update` never fires on any of them.

Use `v-model` or `@update:model-value` to get the new value. For example:

<<< FRAGMENT ../../demo/FormEventsBefore.vue#template{vue-html}

becomes

<<< FRAGMENT ../../demo/FormEventsAfter.vue#template{vue-html}

Review each `@change` on a text input by hand. It fired when the user left the field or pressed Enter, but `update:model-value`
fires on every keystroke. Use `v-model.lazy` to keep the old timing.

## Migration Notes

- Extracted from the canonical BootstrapVue → BootstrapVueNext migration guide.

## Safe Automatic Rewrite

No. This entry includes behavioral or structural changes and should be reviewed manually before applying automated transforms.

## Related Migrations

- None
