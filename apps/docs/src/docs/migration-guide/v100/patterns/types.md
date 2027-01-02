---
id: v100-types
title: 'v100: Types'
description: 'Exported types that changed or are removed. Types of a renamed component are on the page of that component.'
category: patterns
components: []
match:
  - 'BvTriggerableEvent'
  - 'BFormSelectSlots'
  - 'LabelColsBreakpointProps'
tags:
  - migration
  - patterns
  - bootstrap-6
safeRewrite: false
migrationType: version-upgrade
introducedIn: v100
manualReviewRequired: true
related:
  - 'v100-global'
confidence: high
---

# v100: Types

## Summary

Exported types that changed or are removed. Types of a renamed component are on the page of that component.

## Form types

| Change                                               | v1                                                                                                                                                                                            | v100                                                                                                                                                                           | Migration                                                                                    |
| ---------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------- |
| Generic BFormDatalist field keys moved into `fields` | `BFormDatalistProps<Item>['valueField' \| 'textField' \| 'disabledField']`                                                                                                                    | `BFormDatalistProps<Item>['fields']` (`{text?, value?, disabled?}`)                                                                                                            | Rewrite                                                                                      |
| Slot members are optional, as the slots are          | required `option` in `BFormDatalistSlots`, `BFormCheckboxGroupSlots`, `BFormRadioGroupSlots`, `BFormSelectOptionGroupSlots`; required `default` in `BFormFloatingLabelSlots`, `BFormRowSlots` | `option?`, `default?`                                                                                                                                                          | Manual: code that reads these members from the exported types needs `NonNullable<…>` or `?.` |
| Type parameter of the option slot types              | the option's value: `BFormSelectSlots<T>`, `BFormSelectOptionGroupSlots<T>`, `BFormDatalistSlots<T>`                                                                                          | the option: `BFormSelectSlots<Item>`, `BFormSelectOptionGroupSlots<Item>`, `BFormDatalistSlots<Item, ValueKey>`, `BFormCheckboxGroupSlots<Item>`, `BFormRadioGroupSlots<Item>` | Rewrite: `BFormSelectSlots<string>` → `BFormSelectSlots<{value: string}>`                    |
| Type parameter of `BFormSelectOptionGroup`           | `T`, the option's value (never inferred)                                                                                                                                                      | `Options`, inferred from `options`                                                                                                                                             | Rewrite                                                                                      |

## BvTriggerableEvent

| Change                           | v1                                                                                                           | v100                                                                                                                                                                                                                                                            | Migration                                                                                  |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `ok` property removed            | `event.ok: boolean \| null \| undefined` (set by `BOrchestrator` on `hide` / `hidden` of orchestrated items) | — (removed)                                                                                                                                                                                                                                                     | Removed: read `event.trigger` (`'ok'` / `'cancel'`), or `DialogResult.ok` from `useDialog` |
| `trigger` is typed per component | `BvTriggerableEvent` with `trigger: string \| null`                                                          | `BvTriggerableEvent<Trigger extends string = string>`; `hide`, `hide-prevented` and `hidden` of each component list their known triggers (`BDialogHideTrigger`, `BPopoverHideTrigger`, ...) and accept any other string; `showHideEmits` takes the triggers too | None: a `string` still fits                                                                |

## Related Migrations

- [v100: Changes across components](/docs/migration-guide/v100/patterns/global)
