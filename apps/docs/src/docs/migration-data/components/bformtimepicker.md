---
id: bformtimepicker
title: BFormTimepicker Migration
description: 'BootstrapVueNext has no time picker: use a native `<BFormInput type="time">`.'
category: components
components:
  - BFormTimepicker
  - BFormTimePicker
match:
  - BFormTimepicker
  - BFormTimePicker
tags:
  - migration
  - components
  - bformtimepicker
safeRewrite: false
migrationType: component-migration
introducedIn: bootstrap-vue-next
manualReviewRequired: true
confidence: high
---

# BFormTimepicker Migration

## Summary

BootstrapVueNext has no time picker: use a native `<BFormInput type="time">`.

## Affected APIs

- BFormTimepicker
- BFormTimePicker

## Breaking Change

Bootstrap 6 has no time picker, and BootstrapVueNext removed its `BTimeField` / `BTimeRangeField`. A native time input gives the browser's own picker, and its value is the same `HH:mm` (or `HH:mm:ss` with `step`) string.

## Migration Notes

- `<b-form-timepicker v-model="time">` → `<BFormInput v-model="time" type="time">`.
- `show-seconds` → `step="1"`; `hour12` and `locale` follow the browser.
- A time range takes two inputs.

## Safe Automatic Rewrite

No. The props, model and slots differ, so each usage needs review.

## Related Migrations

- [btime](/docs/migration-data/components/btime)
- [bformdatepicker](/docs/migration-data/components/bformdatepicker)
