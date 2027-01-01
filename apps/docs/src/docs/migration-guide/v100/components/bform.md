---
id: v100-bform
title: 'v100: BForm'
description: 'What changes for `BForm` and its related components.'
category: components
components:
  - 'BForm'
  - 'BFormText'
  - 'BFormInvalidFeedback'
  - 'BFormValidFeedback'
  - 'BFormFloatingLabel'
match:
  - 'BForm'
  - 'BFormText'
  - 'BFormInvalidFeedback'
  - 'BFormValidFeedback'
  - 'BFormFloatingLabel'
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

# v100: BForm

## Summary

What changes for `BForm` and its related components.

## BForm

| Change                                                                                                         | v1                                                          | v100                                                                                                                                                                                                                                                                                                                                          | Migration                                                                                    |
| -------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| `validated` prop replaced by `validate` (type `FormValidate = boolean \| 'valid'`)                             | `validated?: boolean`                                       | `validate?: boolean \| 'valid'`                                                                                                                                                                                                                                                                                                               | Rewrite: `:validated="true"` → `validate`; to also show valid styling use `validate="valid"` |
| Validation markup: `.was-validated` class replaced by `data-bs-validate` attribute                             | `<form class="was-validated">`                              | `<form data-bs-validate>` / `<form data-bs-validate="valid">`                                                                                                                                                                                                                                                                                 | Behavior: CSS/tests targeting `.was-validated` must target `[data-bs-validate]`              |
| Validation styling now shows only after user interaction (v6 `:user-invalid` / `:user-valid`), not immediately | `.was-validated` showed `:invalid`/`:valid` styling at once | styling appears after the user interacts with a control                                                                                                                                                                                                                                                                                       | Behavior: verify forms that relied on showing errors on submit before interaction            |
| `validate` also syncs `aria-invalid` (v6 validation starter script)                                            | no `aria-invalid` without a `state` prop                    | with `validate`, controls without `state` / `ariaInvalid` get `aria-invalid="true"` from native validity after interaction (submit, blur, change) and lose it when valid or on reset: inputs, textareas, selects, OTP, range and each checkbox on the control; a BFormRadioGroup on its `radiogroup` element; a standalone radio on its input | Behavior                                                                                     |

## BFormText

| Change                                                   | v1                                                                    | v100                                                                 | Migration                                                    |
| -------------------------------------------------------- | --------------------------------------------------------------------- | -------------------------------------------------------------------- | ------------------------------------------------------------ |
| `textVariant` replaced by `color` object (only `fg` key) | `textVariant?: TextColorVariant \| null` (default `'body-secondary'`) | `color?: Pick<ColorExtendables, 'fg'> \| null` (default `{fg: '2'}`) | Rewrite: `text-variant="danger"` → `:color="{fg: 'danger'}"` |
| Default color class changes                              | `.text-body-secondary`                                                | `.fg-2`                                                              | Behavior: update CSS/test selectors                          |

## BFormInvalidFeedback

| Change                                       | v1                        | v100                              | Migration                                                                  |
| -------------------------------------------- | ------------------------- | --------------------------------- | -------------------------------------------------------------------------- |
| Tooltip mode markup adds v6 `.tooltip` class | `class="invalid-tooltip"` | `class="tooltip invalid-tooltip"` | Behavior: tooltip feedback now uses v6 tooltip styling; verify positioning |

## BFormValidFeedback

| Change                                       | v1                      | v100                            | Migration |
| -------------------------------------------- | ----------------------- | ------------------------------- | --------- |
| Tooltip mode markup adds v6 `.tooltip` class | `class="valid-tooltip"` | `class="tooltip valid-tooltip"` | Behavior  |

## BFormFloatingLabel

| Change                                                      | v1                                                 | v100                                                            | Migration                                                                                   |
| ----------------------------------------------------------- | -------------------------------------------------- | --------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| Label rendered before the control (v6 floating-label order) | `<div class="form-floating"><input>…<label></div>` | `<div class="form-floating"><label>…<input></div>`              | Behavior: update DOM-order-dependent CSS (`input ~ label`) and tests                        |
| Label `for` generated                                       | no `for` without `labelFor`                        | always set; the default slot passes the generated id as `props` | Behavior: bind `v-bind="props"` on the control, or keep `label-for` plus the control's `id` |
