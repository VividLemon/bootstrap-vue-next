---
id: bprogressbar
title: 'v1: BProgressBar Migration'
description: 'Migration notes for BProgressBar from BootstrapVue to BootstrapVueNext.'
category: components
components:
  - BProgressBar
  - BProgress
match:
  - BProgressBar
  - label-html
  - <BProgressBar>
  - BProgress
tags:
  - migration
  - components
  - bprogressbar
safeRewrite: true
migrationType: component-migration
introducedIn: v1
manualReviewRequired: false
related:
  - v-html-props
confidence: high
---

# v1: BProgressBar Migration

## Summary

Migration notes for BProgressBar from BootstrapVue to BootstrapVueNext.

## Affected APIs

- BProgressBar
- BProgress

## Breaking Change

See the [v-html](/docs/migration-guide/v1/patterns/v-html-props) section for information on deprecation of the `label-html` prop.

The props of `BProgress` are unchanged.

## Migration Notes

- Extracted from the canonical BootstrapVue → BootstrapVueNext migration guide.
- Review related migrations for shared prop, event, and slot changes.

## Safe Automatic Rewrite

Yes. This entry is mostly mechanical and can usually be rewritten automatically when the surrounding code matches the documented patterns.

## Related Migrations

- [v-html-props](/docs/migration-guide/v1/patterns/v-html-props)
