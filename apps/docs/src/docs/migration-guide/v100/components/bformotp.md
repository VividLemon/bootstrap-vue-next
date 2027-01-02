---
id: v100-bformotp
title: 'v100: BFormOtp'
description: 'What changes for `BFormOtp`.'
category: components
components:
  - 'BFormOtp'
match:
  - 'BFormOtp'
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

# v100: BFormOtp

## Summary

What changes for `BFormOtp`.

## Changes

| Change                                       | v1                                                                                      | v100                                                                                              | Migration                                              |
| -------------------------------------------- | --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| Model type                                   | `modelValue: string[]` (one entry per input)                                            | `modelValue: string`                                                                              | Rewrite                                                |
| `type` values                                | `'text' \| 'number'`                                                                    | `'numeric' \| 'alphanumeric' \| 'alpha'`                                                          | Rewrite: `number` → `numeric`, `text` → `alphanumeric` |
| Single input                                 | one `<input>` per character, `aria-label` "Pin n of m"                                  | one `<input>`, `aria-hidden` slots, `ariaLabel` is the one accessible name                        | Behavior                                               |
| `otp` prop removed                           | `otp`                                                                                   | — (`autocomplete="one-time-code"` always; override with the attribute)                            | Removed                                                |
| Props removed                                | `placeholder`, `plaintext`, `dir`                                                       | — (removed)                                                                                       | Removed                                                |
| `separator`                                  | did nothing                                                                             | rendered between `groups`                                                                         | Behavior                                               |
| `complete` payload                           | `string[]`                                                                              | `string`                                                                                          | Rewrite                                                |
| Attrs target                                 | attrs on the root                                                                       | `class` / `style` on the root, other attrs on the input; `wrapperAttrs` for other root attributes | Rewrite                                                |
| Styles                                       | library `_form-otp.scss`                                                                | Bootstrap v6 `.otp` CSS                                                                           | Behavior                                               |
| Dependency                                   | reka-ui `PinInputRoot` / `PinInputInput`                                                | none                                                                                              | Behavior                                               |
| Author attributes win over the type defaults | `pattern` / `inputmode` / `maxlength` attributes were overridden by the `type` defaults | the attributes win                                                                                | Behavior                                               |
| Native editing                               | typing, Backspace and paste were rewritten in JS, so Ctrl+Z did not undo them           | the browser edits the input; undo / redo work; no event if nothing removed                        | Behavior                                               |
| `spellcheck` default                         | not set                                                                                 | `spellcheck="false"` unless set as an attribute                                                   | Behavior                                               |
| `placeholder` attribute                      | reached only the hidden input                                                           | also drawn one character per empty slot                                                           | Behavior                                               |
