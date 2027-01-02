---
id: blistgroup
title: 'v1: BListGroup Migration'
description: 'Migration notes for BListGroup from BootstrapVue to BootstrapVueNext.'
category: components
components:
  - BListGroup
  - BListGroupItem
match:
  - BListGroup
  - <BListGroup>
  - BListGroupItem
tags:
  - migration
  - components
  - blistgroup
safeRewrite: true
migrationType: component-migration
introducedIn: v1
manualReviewRequired: false
related:
  - blink
confidence: high
---

# v1: BListGroup Migration

## Summary

Migration notes for BListGroup from BootstrapVue to BootstrapVueNext.

## Affected APIs

- BListGroup
- BListGroupItem

## Breaking Change

See [BLink](/docs/migration-guide/v1/components/blink) for changes to link and router behavior.

The `append`, `exact`, `exact-path` and `exact-path-active-class` router props are removed from `BListGroupItem`, as they are from [BLink](/docs/migration-guide/v1/components/blink).

## Migration Notes

- Extracted from the canonical BootstrapVue → BootstrapVueNext migration guide.
- Review related migrations for shared prop, event, and slot changes.

## Safe Automatic Rewrite

Yes. This entry is mostly mechanical and can usually be rewritten automatically when the surrounding code matches the documented patterns.

## Related Migrations

- [blink](/docs/migration-guide/v1/components/blink)
