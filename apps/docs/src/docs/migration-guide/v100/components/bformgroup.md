---
id: v100-bformgroup
title: 'v100: BFormGroup → BFormField'
description: '`BFormGroup` is renamed to `BFormField`. A new, different `BFormGroup` exists, so do not keep the old name.'
category: components
components:
  - 'BFormGroup'
match:
  - 'BFormGroup'
tags:
  - migration
  - components
  - bootstrap-6
safeRewrite: false
migrationType: version-upgrade
introducedIn: v100
manualReviewRequired: true
related: []
confidence: high
---

# v100: BFormGroup → BFormField

## Summary

`BFormGroup` is renamed to `BFormField`. A new, different `BFormGroup` exists, so do not keep the old name.

## Changes

| Change                                    | v1                                                                                             | v100                                                                                                                                                  | Migration                                                              |
| ----------------------------------------- | ---------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| Component renamed                         | `BFormGroup`, `BFormGroupProps`, `BFormGroupSlots`, `bootstrap-vue-next/components/BFormGroup` | `BFormField`, `BFormFieldProps`, `BFormFieldSlots`, `bootstrap-vue-next/components/BFormField`                                                        | Rename                                                                 |
| New `BFormGroup` with a different meaning | —                                                                                              | `BFormGroup` is v6 `.form-group` (`fieldset` + `legend`, `disabled` reaching every control), exported from `bootstrap-vue-next/components/BFormField` | Manual: every v1 `BFormGroup` becomes `BFormField`; do not rename back |
| Defaults key                              | `BApp` / defaults key `BFormGroup`                                                             | `BFormField` (`BFormGroup` now configures the new group)                                                                                              | Rename                                                                 |
| Markup                                    | root `<fieldset class="b-form-group">` + `<legend>` (or `div` with `label-for`)                | always `div.form-field` + `label.form-label`                                                                                                          | Behavior: update CSS / test selectors                                  |
| Hook class removed                        | `.b-form-group`                                                                                | none                                                                                                                                                  | Behavior                                                               |
| Horizontal layout removed                 | `labelCols`, `contentCols`, `labelAlign`, `labelSize`                                          | — (removed)                                                                                                                                           | Manual: lay the field out with grid / flex utilities                   |
| `floating` removed                        | `floating`                                                                                     | — (`BFormFloatingLabel`)                                                                                                                              | Manual                                                                 |
| `disabled` removed from the field         | `disabled` (fieldset `disabled`, injected into controls)                                       | — (set `disabled` on the control, or a `BFormGroup` around it)                                                                                        | Manual                                                                 |
| `state` no longer injected into controls  | controls got `is-invalid` / `is-valid` from the group                                          | set `state` on the control; the field's `state` only shows feedback and sets `aria-describedby`                                                       | Manual                                                                 |
| `ariaInvalid` removed                     | `ariaInvalid`, root `aria-invalid`                                                             | — (set `aria-invalid` / `state` on the control)                                                                                                       | Manual                                                                 |
| `id` prop removed                         | `id` prop (root id)                                                                            | — (an `id` attribute still lands on the root)                                                                                                         | Behavior                                                               |
| Label linking                             | label auto-linked to a single child control                                                    | linked through `v-bind="props"` (or `label-for` + the control's `id`)                                                                                 | Manual                                                                 |
| Default slot scope                        | `{id, ariaDescribedby, descriptionId, labelId}`                                                | `{props: {id, 'aria-describedby'}, labelId}`                                                                                                          | Rewrite                                                                |
| Legend click focus removed                | legend click focused the single input                                                          | — (a `<label for>` focuses natively)                                                                                                                  | Behavior                                                               |
| Docs URL                                  | `/docs/components/form-group`                                                                  | `/docs/components/form-field`                                                                                                                         | Behavior                                                               |
| `labelClass` replaced by `labelAttrs`     | `label-class="x"`                                                                              | `:label-attrs="{class: 'x'}"`                                                                                                                         | Rewrite                                                                |
| `validated` removed                       | `validated`                                                                                    | — (removed)                                                                                                                                           | Manual: use `validate` on the parent `BForm`, or `state`               |
