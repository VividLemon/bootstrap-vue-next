---
id: baccordion
title: BAccordion Migration
description: 'BootstrapVue did not ship a first-class accordion component, so accordion migrations usually start from `BCollapse`-based patterns rather than a direct `BAccordion` replacement.'
category: components
components:
  - BAccordion
  - BAccordionItem
  - BCollapse
match:
  - BAccordion
  - BAccordionItem
  - BCollapse
  - accordion
  - visible
  - v-model
tags:
  - migration
  - components
  - baccordion
safeRewrite: false
migrationType: component-migration
introducedIn: bootstrap-vue-next
manualReviewRequired: true
related:
  - bcollapse
  - show-hide
confidence: high
---

# BAccordion Migration

## Summary

BootstrapVue did not ship a first-class accordion component, so accordion migrations usually start from `BCollapse`-based patterns rather than a direct `BAccordion` replacement.

## Affected APIs

- BAccordion
- BAccordionItem
- BCollapse

## Breaking Change

BootstrapVueNext provides dedicated `BAccordion` and `BAccordionItem` components for accordion behavior.

In BootstrapVue, similar UIs were commonly built with `BCollapse` plus the `accordion` prop. When migrating those patterns, map the grouped `BCollapse` instances to `BAccordion`/`BAccordionItem` and then review the surrounding behavior, as accordions are common but not identical to the older collapse-based implementation.

`BAccordion` `v-model` holds the key of the open item (an array of keys with `free`): the
`BAccordionItem` `value` prop (`string | number`), else the item's `id`. Items keyed by `id` keep
working unchanged. With `free`, closing the last open item sets the model to `[]`, not `undefined`:
check `!model?.length` instead of `!model`.

`BAccordionItem` has no `v-model`, `visible` or `show`. Inside a `BAccordion`, start with an item open
through the accordion's model: `<BAccordion v-model="open">` with `const open = ref('first')` and
`<BAccordionItem value="first">`. A standalone item opens and closes by itself: set the `open` prop to
start open, and listen to `toggle` (`event.newState`). `open` has no effect inside a `BAccordion`.

See [BCollapse](/docs/migration-data/components/bcollapse) and [Show and Hide](/docs/migration-data/patterns/show-hide) for the underlying visibility changes.

## Migration Notes

- Extracted from the canonical BootstrapVue → BootstrapVueNext migration guide.
- Review related migrations for shared prop, event, and slot changes.

## Safe Automatic Rewrite

No. Accordion migrations often begin as a mechanical `BCollapse` to `BAccordion` mapping, but the surrounding structure and behavior should still be reviewed.

## Related Migrations

- [bcollapse](/docs/migration-data/components/bcollapse)
- [show-hide](/docs/migration-data/patterns/show-hide)
