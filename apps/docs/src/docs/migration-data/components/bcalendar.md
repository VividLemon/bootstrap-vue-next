---
id: bcalendar
title: BCalendar Migration
description: '`BCalendar` is replaced by `<BDatepicker inline>`, the Bootstrap 6 Datepicker rendered in place.'
category: components
components:
  - BCalendar
match:
  - BCalendar
tags:
  - migration
  - components
  - bcalendar
safeRewrite: false
migrationType: component-migration
introducedIn: bootstrap-vue-next
manualReviewRequired: true
confidence: high
---

# BCalendar Migration

## Summary

`BCalendar` is replaced by `<BDatepicker inline>`, the Bootstrap 6 Datepicker rendered in place.

## Affected APIs

- BCalendar

## Breaking Change

An inline `BDatepicker` renders a vanilla-calendar-pro calendar with no trigger or popup. Install the `vanilla-calendar-pro` peer dependency. The model is an ISO `YYYY-MM-DD` string (`null` when empty).

## Migration Notes

- `<b-calendar v-model="date">` → `<BDatepicker v-model="date" inline aria-label="…">`.
- `min` / `max` → `date-min` / `date-max`; `date-disabled-fn` → `disabled-dates` / `disabled-weekdays`; `start-weekday` → `first-weekday`.
- `value-as-date`, `date-info-fn`, `selected-variant`, `today-variant`, `nav-button-variant`, `hide-header`, `block` and the `label-*` props are removed; `vcp-options` passes vanilla-calendar-pro options such as `labels`.
- `context` event → `change` (the new model value) and `update:model-value`.

## Safe Automatic Rewrite

No. The props, model and slots differ, so each usage needs review.

## Related Migrations

- [bformdatepicker](/docs/migration-data/components/bformdatepicker)
