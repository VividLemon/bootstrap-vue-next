---
id: bnavbar
title: 'v1: BNavbar Migration'
description: 'Migration notes for BNavbar from BootstrapVue to BootstrapVueNext.'
category: components
components:
  - BNavbar
  - BNavbarBrand
  - BNavbarNav
  - BNavbarToggle
match:
  - BNavbar
  - v-b-color-mode
  - useColorMode
  - <BNavbar>
  - BNavbarBrand
  - BNavbarNav
  - BNavbarToggle
tags:
  - migration
  - components
  - bnavbar
safeRewrite: true
migrationType: component-migration
introducedIn: v1
manualReviewRequired: false
related:
  - show-hide
  - blink
confidence: high
---

# v1: BNavbar Migration

## Summary

Migration notes for BNavbar from BootstrapVue to BootstrapVueNext.

## Affected APIs

- BNavbar
- BNavbarBrand
- BNavbarNav
- BNavbarToggle

## Breaking Change

The `type` prop is deprecated. Use the `v-b-color-mode` directive or `useColorMode` composable instead. Details in our [docs](https://bootstrap-vue-next.github.io/bootstrap-vue-next/docs/components/navbar#color-schemes)

The `sticky` prop is no longer a boolean. Replace `sticky` with `sticky="top"`. `sticky="bottom"` is new.

### BNavbarNav

`align` prop now takes values from [`AlignmentJustifyContent`](https://bootstrap-vue-next.github.io/bootstrap-vue-next/docs/types#alignment): `start`, `center`, `end`, `between`, `around`, and `evenly`

See [Show and Hide](/docs/migration-guide/v1/patterns/show-hide) shared properties.

### BNavbarBrand

The `append`, `exact`, `exact-path` and `exact-path-active-class` router props are removed from `BNavbarBrand`, as they are from [BLink](/docs/migration-guide/v1/components/blink).

### BNavbarToggle

The props, the `click` event and the default slot are unchanged.

## Migration Notes

- Extracted from the canonical BootstrapVue → BootstrapVueNext migration guide.
- Review related migrations for shared prop, event, and slot changes.

## Safe Automatic Rewrite

Yes. This entry is mostly mechanical and can usually be rewritten automatically when the surrounding code matches the documented patterns.

## Related Migrations

- [blink](/docs/migration-guide/v1/components/blink)
- [show-hide](/docs/migration-guide/v1/patterns/show-hide)
