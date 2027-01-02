---
id: bbreadcrumb
title: 'v1: BBreadcrumb Migration'
description: 'Migration notes for BBreadcrumb from BootstrapVue to BootstrapVueNext.'
category: components
components:
  - BBreadcrumb
  - BBreadcrumbItem
match:
  - BBreadcrumb
  - <BBreadcrumb>
  - BBreadcrumbItem
tags:
  - migration
  - components
  - bbreadcrumb
safeRewrite: true
migrationType: component-migration
introducedIn: v1
manualReviewRequired: false
related:
  - v-html-props
  - blink
confidence: high
---

# v1: BBreadcrumb Migration

## Summary

Migration notes for BBreadcrumb from BootstrapVue to BootstrapVueNext.

## Affected APIs

- BBreadcrumb
- BBreadcrumbItem

## Breaking Change

See the [v-html](/docs/migration-guide/v1/patterns/v-html-props) section for information on deprecation of the `html` prop. In most migrations this is a straightforward rewrite from the `html` prop to the default slot using Vue template content.

The `append`, `exact`, `exact-path` and `exact-path-active-class` router props are removed from `BBreadcrumbItem`, as they are from [BLink](/docs/migration-guide/v1/components/blink).

## Migration Notes

- Extracted from the canonical BootstrapVue → BootstrapVueNext migration guide.
- Review related migrations for shared prop, event, and slot changes.

## Safe Automatic Rewrite

Yes. This entry is mostly mechanical and can usually be rewritten automatically when the surrounding code matches the documented patterns.

## Related Migrations

- [blink](/docs/migration-guide/v1/components/blink)
- [v-html-props](/docs/migration-guide/v1/patterns/v-html-props)
