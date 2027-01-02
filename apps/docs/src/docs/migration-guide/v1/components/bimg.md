---
id: bimg
title: 'v1: BImg Migration'
description: 'Migration notes for BImg from BootstrapVue to BootstrapVueNext.'
category: components
components:
  - BImg
  - BImgLazy
  - BCardImgLazy
match:
  - BImg
  - BImgLazy
  - BCardImgLazy
  - <BImg>
  - placement
tags:
  - migration
  - components
  - bimg
safeRewrite: true
migrationType: component-migration
introducedIn: v1
manualReviewRequired: false
related:
  - rounded-radius-element
confidence: high
---

# v1: BImg Migration

## Summary

Migration notes for BImg from BootstrapVue to BootstrapVueNext.

## Affected APIs

- BImg
- BImgLazy
- BCardImgLazy

## Breaking Change

See the [Rounding](/docs/migration-guide/v1/props/rounded-radius-element) section.

The `left`, `center` and `right` props have been replaced by a single `placement` prop:

| BootstrapVue | BootstrapVueNext     |
| ------------ | -------------------- |
| `left`       | `placement="start"`  |
| `center`     | `placement="center"` |
| `right`      | `placement="end"`    |

Lazy loading is now achieved through the native `loading` attribute rather than a separate component.

<DeprecatedFeature :reason="DeprecationReason.BOOTSTRAP_NATIVE" what="`BImgLazy` and `BCardImgLazy` components" :plural="true">
  Use the native <code>loading="lazy"</code> attribute on <code>&lt;BImg&gt;</code> and <code>&lt;BCardImg&gt;</code> instead.
</DeprecatedFeature>

## Migration Notes

- Extracted from the canonical BootstrapVue → BootstrapVueNext migration guide.
- Review related migrations for shared prop, event, and slot changes.

## Safe Automatic Rewrite

Yes. This entry is mostly mechanical and can usually be rewritten automatically when the surrounding code matches the documented patterns.

## Related Migrations

- [rounded-radius-element](/docs/migration-guide/v1/props/rounded-radius-element)

<script setup lang="ts">
import {DeprecationReason} from '../../../../types/deprecation'
</script>
