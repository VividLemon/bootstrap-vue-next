---
id: v100-btablelite
title: 'v100: BTableLite'
description: 'These changes also apply to `BTable`.'
category: components
components:
  - 'BTableLite'
match:
  - 'BTableLite'
tags:
  - migration
  - components
  - bootstrap-6
safeRewrite: false
migrationType: version-upgrade
introducedIn: v100
manualReviewRequired: true
related:
  - 'v100-btablesimple'
confidence: high
---

# v100: BTableLite

## Summary

These changes also apply to `BTable`.

## Changes

| Change                                                                                                                            | v1                                                                  | v100                                                                                                                        | Migration                                                                                                                                                           |
| --------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Inherited BTableSimple: table color                                                                                               | `variant`                                                           | `color: {theme}`                                                                                                            | Rewrite                                                                                                                                                             |
| Inherited BTableSimple: border color                                                                                              | `borderVariant`                                                     | `color: {border}`                                                                                                           | Rewrite                                                                                                                                                             |
| `tableClass` removed (now merged via `tableAttrs`)                                                                                | `table-class`                                                       | `:table-attrs="{class}"`                                                                                                    | Rewrite                                                                                                                                                             |
| Head section props grouped into `thead`                                                                                           | `thead-class`, `thead-tr-class`, `head-variant`, `head-row-variant` | `:thead="{attrs: {class}, trAttrs: {class}, color: {theme}, rowColor: {theme}}"`                                            | Rewrite                                                                                                                                                             |
| Body section props grouped into `tbody`                                                                                           | `tbody-class`, `tbody-tr-class`, `tbody-tr-attrs`                   | `:tbody="{attrs: {class}, trAttrs}"` (`trAttrs` object or `(item, type) => attrs`; put classes in `class`)                  | Rewrite                                                                                                                                                             |
| Foot section props grouped into `tfoot` (each key left out falls back to the matching `thead` key)                                | `tfoot-class`, `tfoot-tr-class`, `foot-variant`, `foot-row-variant` | `:tfoot="{attrs, trAttrs, color, rowColor}"`                                                                                | Rewrite                                                                                                                                                             |
| `tbodyTrClass` function folded into `tbody.trAttrs`                                                                               | `:tbody-tr-class="(item, type) => cls"`                             | `:tbody="{trAttrs: (item, type) => ({class: cls})}"`                                                                        | Rewrite                                                                                                                                                             |
| Details cell class prop                                                                                                           | `details-td-class`                                                  | `:details-td-attrs="{class}"`                                                                                               | Rewrite                                                                                                                                                             |
| Field column class prop (header/footer cells)                                                                                     | `field-column-class` (class value or `(field) => classes`)          | `field-column-attrs` (attrs or `(field) => attrs`)                                                                          | Rewrite                                                                                                                                                             |
| `labelStacked` removed (no `<label class="b-table-stacked-label">` in cells)                                                      | `label-stacked`                                                     | — (removed)                                                                                                                 | Removed                                                                                                                                                             |
| Stacked body cells carry `data-cell` instead of `data-label`                                                                      | `data-label="Label"`                                                | `data-cell="Label"`                                                                                                         | Behavior: update custom CSS / tests                                                                                                                                 |
| Row / cell / header color classes                                                                                                 | `.table-{variant}`                                                  | `.theme-{theme}` (plus `.bg-*` / `.fg-*`)                                                                                   | Behavior: update custom CSS                                                                                                                                         |
| Sticky columns no longer get `.table-b-table-default` (v6 cells are opaque)                                                       | `.table-b-table-default` on sticky cells                            | — (removed)                                                                                                                 | Behavior                                                                                                                                                            |
| Inherited BTableSimple stacked/responsive markup changes (see [BTableSimple](/docs/migration-guide/v100/components/btablesimple)) | `.b-table-stacked*`, `.table-responsive-{bp}`                       | `.table-stacked`, `.{bp}:table-stacked`, `.{bp}:table-responsive`, wrapper always present when stacked                      | Behavior                                                                                                                                                            |
| A field's `formatter` runs once per cell per render (BTable too)                                                                  | twice in cells without a `cell()` slot                              | once                                                                                                                        | Behavior: only formatters with side effects notice                                                                                                                  |
| `cell()` / `row-expansion` slot scope: expansion grouped into `expansion` (BTable too)                                            | `toggleExpansion()`, `expansionShowing` (`cell()` only)             | `expansion: {toggle, visible, props}`                                                                                       | Rewrite: `@click="row.toggleExpansion"` → `v-bind="row.expansion.props"` on a button (adds `aria-expanded` and `aria-controls`), or `@click="row.expansion.toggle"` |
| The expansion row has an `id` (BTable too)                                                                                        | none                                                                | `{table id}__expansion_{primary key}`, or `{table id}__expansion-at_{index}` without one; an `id` from `tbody.trAttrs` wins | Behavior                                                                                                                                                            |

## Related Migrations

- [v100: BTableSimple and table elements](/docs/migration-guide/v100/components/btablesimple)
