---
id: v100-bforminput
title: 'v100: BFormInput'
description: '`BFormInput type="range"` is now its own component, `BFormRange`.'
category: components
components:
  - 'BFormInput'
  - 'BFormRange'
match:
  - 'BFormInput'
  - 'BFormRange'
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

# v100: BFormInput

## Summary

`BFormInput type="range"` is now its own component, `BFormRange`.

## BFormInput

| Change                                                                      | v1             | v100         | Migration |
| --------------------------------------------------------------------------- | -------------- | ------------ | --------- |
| `type="range"` removed (see BFormRange); itsvalidation restyle went with it | `type="range"` | `BFormRange` | Manual    |

## Range inputs: BFormRange

| Change                               | v1                                                                                 | v100                                                                 | Migration                                                      |
| ------------------------------------ | ---------------------------------------------------------------------------------- | -------------------------------------------------------------------- | -------------------------------------------------------------- |
| Range input moved to a new component | `<BFormInput type="range" v-model="s">` (string value, `.form-range` on the input) | `<BFormRange v-model="n">` (number value, v6 wrapper markup)         | Manual                                                         |
| `InputType` loses `'range'`          | `'range'`                                                                          | — (removed)                                                          | Removed                                                        |
| Ticks                                | `list` + own `<datalist>`                                                          | `ticks` prop                                                         | Rewrite                                                        |
| Validation styling                   | library range SCSS (`_form-input.scss`)                                            | v6 `_validation.scss` (`.form-range-input.is-*`)                     | Behavior                                                       |
| `class` and `style` target           | on the `<input>` (`BFormInput type="range"`)                                       | on the `.form-range` wrapper; other attributes stay on the `<input>` | Behavior: update CSS that targets the input through your class |
