---
id: bformdatepicker
title: BFormDatepicker Migration
description: '`BFormDatepicker` is replaced by `BDatepicker`, the Bootstrap 6 Datepicker built on vanilla-calendar-pro.'
category: components
components:
  - BFormDatepicker
  - BFormDatePicker
match:
  - BFormDatepicker
  - BFormDatePicker
tags:
  - migration
  - components
  - bformdatepicker
safeRewrite: false
migrationType: component-migration
introducedIn: bootstrap-vue-next
manualReviewRequired: true
confidence: high
---

# BFormDatepicker Migration

## Summary

`BFormDatepicker` is replaced by `BDatepicker`, the Bootstrap 6 Datepicker built on vanilla-calendar-pro.

## Affected APIs

- BFormDatepicker
- BFormDatePicker

## Breaking Change

`BDatepicker` opens a vanilla-calendar-pro calendar from a read-only input (or a button with `button`, or inline with `inline`). Install the `vanilla-calendar-pro` peer dependency. The model is an ISO `YYYY-MM-DD` string (`null` when empty), as in BootstrapVue's default `value-as-date: false`.

## Migration Notes

| BootstrapVue                                                                                          | BootstrapVueNext                                                                      |
| ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| `<b-form-datepicker v-model="date">`                                                                  | `<BDatepicker v-model="date">`                                                        |
| `value-as-date`                                                                                       | removed: convert the ISO string yourself                                              |
| `min` / `max`                                                                                         | `date-min` / `date-max`                                                               |
| `date-disabled-fn`                                                                                    | `disabled-dates` (dates and `'YYYY-MM-DD:YYYY-MM-DD'` ranges) and `disabled-weekdays` |
| `start-weekday`                                                                                       | `first-weekday` (default `1`, Monday)                                                 |
| `locale`                                                                                              | `locale`                                                                              |
| `date-format-options`                                                                                 | `date-format` (`Intl.DateTimeFormat` options or a function)                           |
| `button-only`                                                                                         | `button`, or the `activator` slot                                                     |
| `show-decade-nav`, `hide-header`, `today-button`, `reset-button`, `close-button`, the `label-*` props | removed; `vcp-options` passes vanilla-calendar-pro options such as `labels`           |
| `dropright`, `dropleft`, `dropup`                                                                     | `placement`                                                                           |

Range and multiple selection are new: `selection-mode="multiple-ranged"` / `"multiple"`.

## Safe Automatic Rewrite

No. The props, model and slots differ, so each usage needs review.

## Related Migrations

- [bcalendar](/docs/migration-data/components/bcalendar)
- [bformtimepicker](/docs/migration-data/components/bformtimepicker)
