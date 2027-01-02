---
id: v100-bformtags
title: 'v100: BFormTags → BCombobox'
description: '`BFormTags` is replaced by `BCombobox` with `multiple` and `allow-custom`. `BFormTag` is replaced by `BChip`.'
category: components
components:
  - 'BFormTags'
  - 'BFormTag'
match:
  - 'BFormTags'
  - 'BFormTag'
tags:
  - migration
  - components
  - bootstrap-6
safeRewrite: false
migrationType: version-upgrade
introducedIn: v100
manualReviewRequired: true
related:
  - 'v100-bautocomplete'
confidence: high
---

# v100: BFormTags → BCombobox

## Summary

`BFormTags` is replaced by `BCombobox` with `multiple` and `allow-custom`. `BFormTag` is replaced by `BChip`.

## Changes

| Change                    | v1                                                                                                 | v100                                                                                                                                       | Migration                                       |
| ------------------------- | -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------- |
| Component replaced        | `<BFormTags v-model="tags">`                                                                       | `<BCombobox v-model="tags" multiple allow-custom>`                                                                                         | Manual: replace the tag and map the props below |
| Single tag renamed        | `<BFormTag>`                                                                                       | `<BChip>` (`bootstrap-vue-next/components/BChip`)                                                                                          | Rename                                          |
| `v-model` type            | `string[]`                                                                                         | `(Value \| string)[]`: values of `options`, plus typed strings                                                                             | Behavior                                        |
| `inputId` → `id`          | `input-id`                                                                                         | `id`                                                                                                                                       | Rename                                          |
| `limit` → `maxItems`      | `limit`                                                                                            | `max-items`                                                                                                                                | Rename                                          |
| `separator`               | `string \| string[]`                                                                               | `string \| null`                                                                                                                           | Manual: only one separator                      |
| Input props               | `input-class`, `input-type`, `input-attrs`                                                         | `:input-attrs="{class}"`; the input is always a text input                                                                                 | Rewrite                                         |
| Adding a tag              | `add-on-change`, `no-add-on-enter`                                                                 | `create-on-blur`; <kbd>Enter</kbd> always adds                                                                                             | Manual                                          |
| Removing a tag            | `remove-on-delete`, `no-tag-remove`                                                                | <kbd>Backspace</kbd> is built in; for tags that cannot be removed, render `<BChip v-bind="props" :dismissible="false">` in the `chip` slot | Manual                                          |
| Remove labels             | `tag-remove-label`, `tag-removed-label`                                                            | `dismiss-label`; `tag-removed-label` is removed                                                                                            | Rewrite                                         |
| Tag styling               | `tag-variant`, `tag-class`, `tag-pills`                                                            | `<BChip v-bind="props" :color="{theme: 'primary'}" class="x">` in the `chip` slot                                                          | Manual                                          |
| Validation                | `tag-validator`, `invalid-tag-text`, `duplicate-tag-text`, `limit-tags-text`, `feedback-aria-live` | the cancelable `add` event, and feedback in a `BFormField`                                                                                 | Manual                                          |
| Duplicates                | shown with `duplicate-tag-text`                                                                    | a value is added once                                                                                                                      | Behavior                                        |
| Add button                | `add-button-text`, `add-button-variant`, slot `add-button-text`                                    | — (removed)                                                                                                                                | Removed                                         |
| Other props removed       | `ignore-input-focus-selector`, `no-outer-focus`                                                    | — (removed)                                                                                                                                | Removed                                         |
| Slots                     | `default` (full custom UI), `tag`                                                                  | `chip` with `{option, index, selected, remove, props}`                                                                                     | Manual: bind `props` on the chip element        |
| Events                    | `tag-state`, `focus`, `blur`, `focusin`, `focusout`                                                | `add` and `remove` (both cancelable); focus listeners fall through to the input                                                            | Manual                                          |
| Exposed                   | `inputValue`, `element`, `focus`, `blur`                                                           | `add`, `blur`, `clear`, `focus`, `hide`, `remove`, `show`, `toggle`                                                                        | Manual                                          |
| Markup                    | `.form-control` around a `<ul>` of `.badge` tags                                                   | `.combobox-control` with `.chip`s and an input, and a sibling `.menu[role=listbox]`; attributes and `class` land on the input              | Behavior: update CSS and test selectors         |
| `BFormTag` props          | `variant`, `no-remove`, `remove-label`, `pill`, `title`                                            | `color`, `dismissible` (default `false`), `dismiss-label`; `pill` and `title` are removed                                                  | Rewrite                                         |
| `BFormTag` `remove` event | `remove(value)`, the text of the tag                                                               | `remove(value, event)`, the `value` prop, or `undefined` without one                                                                       | Manual: pass `value`                            |

## Related Migrations

- [v100: BAutocomplete → BCombobox](/docs/migration-guide/v100/components/bautocomplete)
