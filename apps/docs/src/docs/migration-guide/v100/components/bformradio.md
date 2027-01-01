---
id: v100-bformradio
title: 'v100: BFormRadio'
description: 'What changes for `BFormRadio` and `BFormRadioGroup`.'
category: components
components:
  - 'BFormRadio'
  - 'BFormRadioGroup'
match:
  - 'BFormRadio'
  - 'BFormRadioGroup'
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

# v100: BFormRadio

## Summary

What changes for `BFormRadio` and `BFormRadioGroup`.

## BFormRadio

| Change                                                                     | v1                                                                | v100                                                                                                  | Migration                                                   |
| -------------------------------------------------------------------------- | ----------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| Wrapper class `.form-check` replaced by `.form-field`                      | `<div class="form-check">`                                        | `<div class="form-field">`                                                                            | Behavior                                                    |
| Input class `.form-check-input` replaced by `.radio`                       | `<input class="form-check-input">`                                | `<input class="radio">`                                                                               | Behavior                                                    |
| Label class `.form-check-label` removed                                    | `<label class="form-check-label">`                                | `<label>`                                                                                             | Behavior                                                    |
| Size class moves from wrapper to input                                     | wrapper `.form-control-{size}`                                    | input `.radio-{size}`                                                                                 | Behavior                                                    |
| Button mode markup: input nested in `.btn.btn-check` label, no wrapper div | `<div><input class="btn-check"><label class="btn btn-secondary">` | `<label class="btn btn-check btn-solid theme-secondary"><input type="radio">…</label>`                | Behavior: `class` now lands on the `<label>`                |
| `inline` removed                                                           | `inline?: boolean`                                                | — (removed)                                                                                           | Manual: use flex utilities or a non-stacked BFormRadioGroup |
| `reverse` removed                                                          | `reverse?: boolean`                                               | — (removed)                                                                                           | Removed                                                     |
| `buttonGroup` removed                                                      | `buttonGroup?: boolean`                                           | — (removed)                                                                                           | Manual: use BFormRadioGroup `buttons`                       |
| `buttonVariant` style/color split; new `buttonColor`                       | `buttonVariant` default `'secondary'`                             | `buttonVariant` default `'solid'` + `buttonColor?: ColorExtendables` (default `{theme: 'secondary'}`) | Rewrite                                                     |
| Empty passed default slot keeps the label                                  | an empty default slot rendered no `<label>`                       | the label renders when the slot is passed                                                             | Behavior                                                    |

## BFormRadioGroup

| Change                                                                                          | v1                                                                                                                                                                                | v100                                                                                                      | Migration                                                              |
| ----------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| `valueField` / `textField` / `disabledField` grouped into `fields` object                       | `value-field` / `text-field` / `disabled-field`                                                                                                                                   | `:fields="{value, text, disabled}"`                                                                       | Rewrite                                                                |
| `validated` removed                                                                             | `validated?: boolean`                                                                                                                                                             | — (removed)                                                                                               | Manual: use `validate` on the parent BForm, or `state`                 |
| `reverse` removed                                                                               | `reverse?: boolean`                                                                                                                                                               | — (removed)                                                                                               | Removed                                                                |
| Non-stacked layout uses flex utilities on the group instead of `.form-check-inline` on children | children `.form-check-inline`                                                                                                                                                     | group `.d-flex.flex-wrap.column-gap-5`                                                                    | Behavior                                                               |
| `buttonVariant` style/color split; new `buttonColor`                                            | `buttonVariant` default `'secondary'`                                                                                                                                             | `buttonVariant` default `'solid'` + `buttonColor?: ColorExtendables` (default `{theme: 'secondary'}`)     | Rewrite                                                                |
| `option` slot scope nested, and typed from `options`                                            | `#option="{text, value, disabled}"`, typed `{text: string \| undefined, value: any, disabled: boolean \| undefined, [key: string]: unknown}` (other keys were always `undefined`) | `#option="{option, index}"`; `option` has `text`, `value`, `disabled` and every other field of the option | Rewrite: `#option="{value}"` → `#option="{option}"` and `option.value` |
| Generated inputs have no `text` attribute                                                       | `<input text="…">` for options from `options`                                                                                                                                     | — (removed)                                                                                               | Behavior                                                               |
