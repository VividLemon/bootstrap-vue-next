---
id: component-aliases
title: 'v1: Component Alias Migration'
description: 'BootstrapVue component aliases are not auto-registered in BootstrapVueNext and must be migrated to canonical names or resolver aliases.'
category: patterns
components:
  - BootstrapVueNextResolver
match:
  - b-btn
  - b-button
  - aliases
  - BootstrapVueNextResolver
  - b-btn-close
  - b-checkbox-group
  - b-check-group
  - b-radio
  - b-spinbutton
  - b-select-option-group
tags:
  - migration
  - components
  - aliases
safeRewrite: true
migrationType: pattern-migration
introducedIn: v1
manualReviewRequired: false
confidence: high
---

# v1: Component Alias Migration

## Summary

BootstrapVue component aliases are not auto-registered in BootstrapVueNext and must be migrated to canonical names or resolver aliases.

## Affected APIs

- BootstrapVueNextResolver

## Breaking Change

BootstrapVue had a number of component aliases — for instance, `<b-btn>` was an alias for `<b-button>`.
Apart from `b-input`, BootstrapVueNext does not support these aliases by default, so you must either migrate to the canonical component names or opt into aliases yourself.

To define aliases, you can use the [`BootstrapVueNextResolver`'s `aliases` option](/docs#aliasing). Whether you preserve aliases or rewrite call sites is up to the consuming application.

The table below lists each BootstrapVue alias and its BootstrapVueNext replacement:

| BootstrapVue                                               | BootstrapVueNext                                                                                  |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `b-btn`                                                    | `BButton`                                                                                         |
| `b-btn-close`                                              | `BCloseButton`                                                                                    |
| `b-btn-group`                                              | `BButtonGroup`                                                                                    |
| `b-btn-toolbar`                                            | `BButtonToolbar`                                                                                  |
| `b-dd`                                                     | `BDropdown`                                                                                       |
| `b-dd-item`                                                | `BDropdownItem`                                                                                   |
| `b-dropdown-item-btn`, `b-dd-item-button`, `b-dd-item-btn` | `BDropdownItemButton`                                                                             |
| `b-dd-divider`                                             | `BDropdownDivider`                                                                                |
| `b-dd-text`                                                | `BDropdownText`                                                                                   |
| `b-dd-form`                                                | `BDropdownForm`                                                                                   |
| `b-dd-group`                                               | `BDropdownGroup`                                                                                  |
| `b-dd-header`                                              | `BDropdownHeader`                                                                                 |
| `b-datalist`                                               | `BFormDatalist`                                                                                   |
| `b-checkbox`, `b-check`                                    | `BFormCheckbox`                                                                                   |
| `b-checkbox-group`, `b-check-group`                        | `BFormCheckboxGroup`                                                                              |
| `b-datepicker`                                             | No direct replacement, see [BFormDatePicker](/docs/migration-guide/v1/components/bformdatepicker) |
| `b-file`                                                   | `BFormFile`                                                                                       |
| `b-input`                                                  | `BFormInput`                                                                                      |
| `b-radio`                                                  | `BFormRadio`                                                                                      |
| `b-radio-group`                                            | `BFormRadioGroup`                                                                                 |
| `b-rating`                                                 | `BFormRating`                                                                                     |
| `b-select`                                                 | `BFormSelect`                                                                                     |
| `b-select-option`                                          | `BFormSelectOption`                                                                               |
| `b-select-option-group`                                    | `BFormSelectOptionGroup`                                                                          |
| `b-spinbutton`                                             | `BFormSpinbutton`                                                                                 |
| `b-tags`                                                   | `BFormTags`                                                                                       |
| `b-tag`                                                    | `BFormTag`                                                                                        |
| `b-textarea`                                               | `BFormTextarea`                                                                                   |
| `b-timepicker`                                             | No direct replacement, see [BFormTimePicker](/docs/migration-guide/v1/components/bformtimepicker) |
| `b-nav-item-dd`, `b-nav-dropdown`, `b-nav-dd`              | `BNavItemDropdown`                                                                                |
| `b-nav-toggle`                                             | `BNavbarToggle`                                                                                   |

`b-input` is the one alias that BootstrapVueNext still exports (as `BInput`), so you can keep it.

The `b-datepicker` and `b-timepicker` rows are not simple renames. Leave them out of an automatic rewrite.

Note: While BootstrapVueNext recommends using Vue 3 naming convention `BButton` it is still possible to use `b-button`.

## Migration Notes

- Extracted from the canonical BootstrapVue → BootstrapVueNext migration guide.

## Safe Automatic Rewrite

Yes. This entry is mostly mechanical and can usually be rewritten automatically when the surrounding code matches the documented patterns.

## Related Migrations

- None
