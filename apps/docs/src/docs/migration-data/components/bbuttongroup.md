---
id: bbuttongroup
title: BButtonGroup Migration
description: 'Migration notes for BButtonGroup and BButtonToolbar from BootstrapVue to BootstrapVueNext.'
category: components
components:
  - BButtonGroup
  - BButtonToolbar
match:
  - BButtonGroup
  - BButtonToolbar
  - aria-role
  - <BButtonGroup>
tags:
  - migration
  - components
  - bbuttongroup
safeRewrite: false
migrationType: component-migration
introducedIn: bootstrap-vue-next
manualReviewRequired: true
confidence: high
---

# BButtonGroup Migration

## Summary

Migration notes for BButtonGroup and BButtonToolbar from BootstrapVue to BootstrapVueNext.

## Affected APIs

- BButtonGroup
- BButtonToolbar

## Breaking Change

### BButtonGroup

The `aria-role` prop is removed. The role is `group` by default. Set a normal `role` attribute to change it.

There is a new `aria-label` prop. It defaults to `Group`, so set it to a text that describes the buttons.

### BButtonToolbar

The `justify` and `key-nav` props are unchanged. There are new `role` and `aria-label` props. `aria-label` defaults to `Group`.

## Migration Notes

- Checked against BootstrapVue 2.23.1 and BootstrapVueNext 1.5.1.

## Safe Automatic Rewrite

No. This entry includes behavioral or structural changes and should be reviewed manually before applying automated transforms.

## Related Migrations

- None
