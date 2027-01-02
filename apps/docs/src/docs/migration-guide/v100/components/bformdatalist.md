---
id: v100-bformdatalist
title: 'v100: BFormDatalist'
description: 'What changes for `BFormDatalist`.'
category: components
components:
  - 'BFormDatalist'
match:
  - 'BFormDatalist'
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

# v100: BFormDatalist

## Summary

What changes for `BFormDatalist`.

## Changes

| Change                                                                    | v1                                                                                                                | v100                                                                                                                                                                     | Migration                                                                                                       |
| ------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------- |
| `valueField` / `textField` / `disabledField` grouped into `fields` object | `value-field="id" text-field="name" disabled-field="off"`                                                         | `:fields="{value: 'id', text: 'name', disabled: 'off'}"`                                                                                                                 | Rewrite                                                                                                         |
| `option` slot content is rendered                                         | the option's `text` replaced the content of `#option`                                                             | the slot content shows; no `text` attribute in server-rendered HTML                                                                                                      | Behavior: slot content you wrote but never saw now shows; check that it is text (an `<option>` only holds text) |
| `option` slot scope nested, and typed from `options`                      | `#option="{text, value, disabled}"`; `value` typed `number` / `boolean` for such options, but a string at runtime | `#option="{option, index}"`; `option` has `text`, `value`, `disabled` and every other field of the option; `option.value` is typed `string` for number / boolean options | Rewrite: `#option="{text}"` → `#option="{option}"` and `option.text`                                            |
| Extra fields of an option are rendered as attributes, as in BFormSelect   | dropped                                                                                                           | `{value, text, title: 'x'}` renders `title="x"` on the `<option>` (also a field mapped with `fields`: `id` renders `id`)                                                 | Behavior: map the options to objects without fields you don't want in the HTML                                  |
