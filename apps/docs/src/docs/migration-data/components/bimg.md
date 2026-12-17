---
id: bimg
title: BImg Migration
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
tags:
  - migration
  - components
  - bimg
safeRewrite: true
migrationType: component-migration
introducedIn: bootstrap-vue-next
manualReviewRequired: false
related:
  - rounded-radius-element
confidence: high
---

# BImg Migration

## Summary

Migration notes for BImg from BootstrapVue to BootstrapVueNext.

## Affected APIs

- BImg
- BImgLazy
- BCardImgLazy

## Breaking Change

See the [Rounding](/docs/migration-data/props/rounded-radius-element) section.

Lazy loading is now achieved through the native `loading` attribute rather than a separate component.

<DeprecatedFeature :reason="DeprecationReason.BOOTSTRAP_NATIVE" what="`BImgLazy` and `BCardImgLazy` components" :plural="true">
  Use the native <code>loading="lazy"</code> attribute on <code>&lt;BImg&gt;</code> and <code>&lt;BCardImg&gt;</code> instead.
</DeprecatedFeature>

## Migration Notes

- Extracted from the canonical BootstrapVue → BootstrapVueNext migration guide.
- Review related migrations for shared prop, event, and slot changes.
- Bootstrap v6: the radius scale changed, and `RadiusElement` follows it. `sm`, `md` and `lg` are removed; `rounded` and each `rounded-sides` key take `true`, `circle`, `pill`, `none` or a step from `0` to `9` (`rounded-0`–`rounded-9`), as a number or a string (`rounded="7"` and `:rounded="7"` are the same). `true` renders the default `rounded` (0.5rem, the same as step `5`). Replace `md` with `true`, and `sm` / `lg` with a number: `3` for v5's small radius (0.25rem), `5` for v5's large radius (0.5rem). This applies to `BImg`, `BCardImg` and `BOverlay`. In v6, `.rounded-1` is 0.125rem, so classes you set yourself also need new numbers (for example `rounded-1` → `rounded-3`).

## Safe Automatic Rewrite

Yes. This entry is mostly mechanical and can usually be rewritten automatically when the surrounding code matches the documented patterns.

## Related Migrations

- [rounded-radius-element](/docs/migration-data/props/rounded-radius-element)

<script setup lang="ts">
import {DeprecationReason} from '../../../types/deprecation'
</script>
