---
id: v100-bformselect
title: 'v100: BFormSelect'
description: 'What changes for `BFormSelect` and its related components.'
category: components
components:
  - 'BFormSelect'
  - 'BFormSelectOption'
  - 'BFormSelectOptionGroup'
match:
  - 'BFormSelect'
  - 'BFormSelectOption'
  - 'BFormSelectOptionGroup'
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

# v100: BFormSelect

## Summary

What changes for `BFormSelect` and its related components.

## BFormSelect

| Change                                                                                                                            | v1                                                                                                                                                                                                                                       | v100                                                                                                                                                                       | Migration                                                                                                       |
| --------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| Root class `.form-select` replaced by `.form-control` (v6 styles selects as controls)                                             | `class="form-select form-select-{size}"`                                                                                                                                                                                                 | `class="form-control form-control-{size}"`                                                                                                                                 | Behavior: update CSS/test selectors                                                                             |
| `plain` removed                                                                                                                   | `plain?: boolean`                                                                                                                                                                                                                        | — (removed)                                                                                                                                                                | Removed: v6 select is always `.form-control`                                                                    |
| `selectSize` always sets the native `size` attribute (previously skipped when `plain`)                                            | `size` attr only when not `plain`                                                                                                                                                                                                        | `size` attr whenever `selectSize > 0`                                                                                                                                      | Behavior                                                                                                        |
| `valueField` / `textField` / `disabledField` / `labelField` / `optionsField` grouped into `fields` object (`GroupedOptionFields`) | `value-field`, `text-field`, `disabled-field`, `label-field`, `options-field`                                                                                                                                                            | `:fields="{value, text, disabled, label, options}"`                                                                                                                        | Rewrite                                                                                                         |
| `option` slot content is rendered, also for options inside groups                                                                 | `#option` was called, but the option's `text` (bound as an attribute, so also the DOM `text` property) replaced its content; options inside `{label, options}` groups never got the slot. Server-rendered options had a `text` attribute | the slot content shows in every option generated from `options`, grouped or not; no `text` attribute. `#first` still renders once, above everything in `options`           | Behavior: slot content you wrote but never saw now shows; check that it is text (an `<option>` only holds text) |
| `option` slot scope nested, and typed from `options`                                                                              | `#option="{text, value, disabled, …}"` (the option spread flat)                                                                                                                                                                          | `#option="{option, index}"`; `option` has `text`, `value`, `disabled` and every other field of the option. `index` is the position in the `options` array the option is in | Rewrite: `#option="{text}"` → `#option="{option}"` and `option.text`                                            |
| An entry of `options` without a `value` uses its text as the value                                                                | the value was `undefined`: selecting it set the model to `undefined`                                                                                                                                                                     | the value is the entry's `text`: selecting it sets the model to the text, and the text selects it                                                                          | Behavior: for an option that means "nothing", set `:value="null"` (an `undefined` model no longer selects it)   |

## BFormSelectOption

| Change                                                 | v1                                                                   | v100                                                                                                          | Migration                                                                                                     |
| ------------------------------------------------------ | -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| An option without a `value` uses its text as the value | the value was `undefined`: selecting it set the model to `undefined` | no `value` bound, as in a native `<option>`: selecting it sets the model to the text, and the text selects it | Behavior: for an option that means "nothing", set `:value="null"` (an `undefined` model no longer selects it) |

## BFormSelectOptionGroup

| Change                                                                    | v1                                                                   | v100                                                                                                      | Migration                                                                                                       |
| ------------------------------------------------------------------------- | -------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `valueField` / `textField` / `disabledField` grouped into `fields` object | `value-field` / `text-field` / `disabled-field`                      | `:fields="{value, text, disabled}"`                                                                       | Rewrite                                                                                                         |
| `option` slot content is rendered                                         | the option's `text` replaced the content of `#option`                | the slot content shows; no `text` attribute in server-rendered HTML                                       | Behavior: slot content you wrote but never saw now shows; check that it is text (an `<option>` only holds text) |
| `option` slot scope nested, and typed from `options`                      | `#option="{text, value, disabled, …}"` (the option spread flat)      | `#option="{option, index}"`; `option` has `text`, `value`, `disabled` and every other field of the option | Rewrite: `#option="{text}"` → `#option="{option}"` and `option.text`                                            |
| An entry of `options` without a `value` uses its text as the value        | the value was `undefined`: selecting it set the model to `undefined` | the value is the entry's `text`: selecting it sets the model to the text, and the text selects it         | Behavior: for an option that means "nothing", set `:value="null"` (an `undefined` model no longer selects it)   |
