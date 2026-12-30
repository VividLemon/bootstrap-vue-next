---
id: bnav
title: BNav Migration
description: 'Migration notes for BNav from BootstrapVue to BootstrapVueNext.'
category: components
components:
  - BNav
  - BDropdown
  - BNavItem
  - BNavItemDropdown
  - BNavForm
  - BNavText
match:
  - BNav
  - BDropdown
  - <BNav>
  - BNavItem
  - BNavItemDropdown
  - BNavForm
  - BNavText
  - link-classes
tags:
  - migration
  - components
  - bnav
safeRewrite: true
migrationType: component-migration
introducedIn: bootstrap-vue-next
manualReviewRequired: false
related:
  - bdropdown
  - v-html-props
  - blink
confidence: high
---

# BNav Migration

## Summary

Migration notes for BNav from BootstrapVue to BootstrapVueNext.

## Affected APIs

- BNav
- BDropdown
- BNavItem
- BNavItemDropdown
- BNavForm
- BNavText

## Breaking Change

`align` prop now takes values from [`AlignmentJustifyContent`](/docs/types#alignment): `start`, `center`, `end`, `between`, `around`, and `evenly`

### BNavItemDropdown

See [`BDropdown`](/docs/migration-data/components/bdropdown) for details

See the [v-html](/docs/migration-data/patterns/v-html-props) section for information on deprecation of the `html` prop.

### BNavItem

`link-classes` has been renamed to `link-class`.

The `append`, `exact`, `exact-path` and `exact-path-active-class` router props are removed from `BNavItem`, as they are from [BLink](/docs/migration-data/components/blink).

### BNavForm and BNavText

`BNavForm` no longer uses the Bootstrap 4 `form-inline` class. The form is a flex container (`d-flex`), so check the spacing between controls.
`BNavText` is unchanged.

## Migration Notes

- Extracted from the canonical BootstrapVue → BootstrapVueNext migration guide.
- Review related migrations for shared prop, event, and slot changes.

## Safe Automatic Rewrite

Yes. This entry is mostly mechanical and can usually be rewritten automatically when the surrounding code matches the documented patterns.

## Related Migrations

- [blink](/docs/migration-data/components/blink)
- [bdropdown](/docs/migration-data/components/bdropdown)
- [v-html-props](/docs/migration-data/patterns/v-html-props)
