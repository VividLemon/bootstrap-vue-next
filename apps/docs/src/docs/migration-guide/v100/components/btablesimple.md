---
id: v100-btablesimple
title: 'v100: BTableSimple and table elements'
description: 'The `BTableSimple` changes also apply to `BTable` and `BTableLite`.'
category: components
components:
  - 'BTableSimple'
  - 'BTbody'
  - 'BTd'
  - 'BTfoot'
  - 'BTh'
  - 'BThead'
  - 'BTr'
match:
  - 'BTableSimple'
  - 'BTbody'
  - 'BTd'
  - 'BTfoot'
  - 'BTh'
  - 'BThead'
  - 'BTr'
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

# v100: BTableSimple and table elements

## Summary

The `BTableSimple` changes also apply to `BTable` and `BTableLite`.

## BTableSimple

| Change                                                                                                                                        | v1                                              | v100                                                               | Migration                                                                         |
| --------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- | ------------------------------------------------------------------ | --------------------------------------------------------------------------------- |
| Table color prop becomes a color object                                                                                                       | `variant="primary"` (renders `.table-primary`)  | `:color="{theme: 'primary'}"` (renders `.theme-primary`)           | Rewrite                                                                           |
| Border color merged into `color`                                                                                                              | `border-variant="primary"`                      | `:color="{border: 'primary'}"`                                     | Rewrite                                                                           |
| `dark` prop removed (`.table-dark` no longer rendered)                                                                                        | `dark`                                          | — (removed)                                                        | Manual: `<BTableSimple data-bs-theme="dark">`; also for `BTable` and `BTableLite` |
| `tableClass` removed; `tableAttrs` now merges `class` / `style` with the table's own                                                          | `table-class="x"`                               | `:table-attrs="{class: 'x'}"`                                      | Rewrite                                                                           |
| Stacked classes use v6 native stacking                                                                                                        | `.b-table-stacked` / `.b-table-stacked-{bp}`    | `.table-stacked` / `.{bp}:table-stacked`                           | Behavior: update custom CSS targeting old classes                                 |
| A stacked table is always wrapped in `.table-responsive` (container queries: breakpoint compares against the wrapper width, not the viewport) | no wrapper unless `responsive` / `stickyHeader` | `<div class="table-responsive">` wrapper whenever `stacked` is set | Behavior                                                                          |
| Library stacked CSS removed: no side-by-side label layout, `<th>` body cells and `tfoot` no longer stack, first cell renders as a bold title  | `.b-table-stacked*` styles                      | Bootstrap v6 `.table-stacked` styles                               | Behavior                                                                          |
| Responsive wrapper class uses v6 prefix syntax                                                                                                | `.table-responsive-{bp}`                        | `.{bp}:table-responsive`                                           | Behavior: update custom CSS                                                       |

## BTbody

| Change                                   | v1                                     | v100                                             | Migration |
| ---------------------------------------- | -------------------------------------- | ------------------------------------------------ | --------- |
| Color prop becomes object; class changes | `variant="primary"` (`.thead-primary`) | `:color="{theme: 'primary'}"` (`.theme-primary`) | Rewrite   |

## BTd

| Change                                                               | v1                               | v100                                       | Migration                              |
| -------------------------------------------------------------------- | -------------------------------- | ------------------------------------------ | -------------------------------------- |
| Color prop becomes object; class changes                             | `variant="info"` (`.table-info`) | `:color="{theme: 'info'}"` (`.theme-info`) | Rewrite                                |
| `stackedHeading` removed (no `data-label`, no inner `<div>` wrapper) | `stacked-heading="Label"`        | — (removed)                                | Manual: set `data-cell` attr if needed |
| Sticky column no longer adds `.table-b-table-default`                | `.table-b-table-default`         | — (removed)                                | Behavior                               |

## BTfoot

| Change                                   | v1                                     | v100                                             | Migration |
| ---------------------------------------- | -------------------------------------- | ------------------------------------------------ | --------- |
| Color prop becomes object; class changes | `variant="primary"` (`.table-primary`) | `:color="{theme: 'primary'}"` (`.theme-primary`) | Rewrite   |

## BTh

| Change                                                               | v1                               | v100                                       | Migration                              |
| -------------------------------------------------------------------- | -------------------------------- | ------------------------------------------ | -------------------------------------- |
| Color prop becomes object; class changes                             | `variant="info"` (`.table-info`) | `:color="{theme: 'info'}"` (`.theme-info`) | Rewrite                                |
| `stackedHeading` removed (no `data-label`, no inner `<div>` wrapper) | `stacked-heading="Label"`        | — (removed)                                | Manual: set `data-cell` attr if needed |
| Sticky column no longer adds `.table-b-table-default`                | `.table-b-table-default`         | — (removed)                                | Behavior                               |

## BThead

| Change                                   | v1                                     | v100                                             | Migration |
| ---------------------------------------- | -------------------------------------- | ------------------------------------------------ | --------- |
| Color prop becomes object; class changes | `variant="primary"` (`.table-primary`) | `:color="{theme: 'primary'}"` (`.theme-primary`) | Rewrite   |

## BTr

| Change                                   | v1                                     | v100                                             | Migration |
| ---------------------------------------- | -------------------------------------- | ------------------------------------------------ | --------- |
| Color prop becomes object; class changes | `variant="success"` (`.table-success`) | `:color="{theme: 'success'}"` (`.theme-success`) | Rewrite   |
