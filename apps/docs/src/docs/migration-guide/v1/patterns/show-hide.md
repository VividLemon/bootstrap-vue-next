---
id: show-hide
title: 'v1: Show and Hide Prop Migration'
description: 'BootstrapVueNext standardizes visibility control around `v-model` and `no*`-prefixed rendering props.'
category: patterns
components:
  - BCollapse
  - BModal
  - BPlaceholder
  - BToast
match:
  - visible
  - show
  - hide-
  - no-
  - noAnimation
  - v-model
tags:
  - migration
  - visibility
  - props
  - events
safeRewrite: false
migrationType: pattern-migration
introducedIn: v1
manualReviewRequired: true
confidence: high
---

# v1: Show and Hide Prop Migration

## Summary

BootstrapVueNext standardizes visibility control around `v-model` and `no*`-prefixed rendering props.

## Affected APIs

- BCollapse
- BModal
- BPlaceholder
- BToast

## Breaking Change

We have made an effort to standardize the names and behaviors of props that are related to the showing
and hiding of components and sub-components.

The primary reactive way to control the visibility of a component is generally by use of the `v-model` rather
than `visible` as in `BCollapse`, `BModal`, `BToast`. Note that `show` and `visible` are still supported for
specifying the initial visibility of these components.

Rather than using `hide` as a prefix to specify that you don't want a sub-component to be rendered, we've moved to using `no`
as the prefix. For instance in `BModal`, `hide-header` becomes `no-header`.

The `skip-animation` and `skip-wrapper` props in the table below were never part of BootstrapVue. They are the names that
early BootstrapVueNext releases used for `no-animation` and `no-wrapper`.

The properties and components that are affected by this change are shown in the following table:

| Prop                  | Old Prop                | Description                                                                                                                                                                  | Components                                                                                                                             |
| --------------------- | ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `initial-animation`   | `appear`                | When set, enables the initial animation on mount                                                                                                                             | `BAccordion`, `BAccordionItem`, `BCollapse`, `BDropdown`, `BModal`, `BNavItemDropdown`, `BOffcanvas`, `BPopover`, `BToast`, `BTooltip` |
| `lazy`                | `lazy`                  | When set, the content will not be mounted until opened                                                                                                                       | `BAccordion`, `BAccordionItem`, `BCollapse`, `BDropdown`, `BModal`, `BNavItemDropdown`, `BOffcanvas`, `BPopover`, `BToast`, `BTooltip` |
| `model-value`         | `visible`               | Controls the visibility of the component                                                                                                                                     | `BCollapse`, `BDropdown`, `BModal`, `BNavItemDropdown`, `BOffcanvas`, `BPopover`, `BToast`, `BTooltip`                                 |
| `no-animation`        | `skip-animation`        | When set, disables the animation                                                                                                                                             | `BCollapse`, `BDropdown`, `BModal`, `BNavItemDropdown`, `BOffcanvas`, `BPopover`, `BToast`, `BTooltip`                                 |
| `no-backdrop`         | `hide-backdrop`         | Disables rendering of the backdrop                                                                                                                                           | `BModal`, `BOffcanvas`                                                                                                                 |
| `no-ellipsis`         | `hide-ellipsis`         | Do not show ellipsis buttons                                                                                                                                                 | `BPagination`                                                                                                                          |
| `no-fade`             | `skip-animation`        | Alias for `noAnimation`                                                                                                                                                      | `BCollapse`, `BDropdown`, `BModal`, `BNavItemDropdown`, `BOffcanvas`, `BPopover`, `BToast`, `BTooltip`                                 |
| `no-goto-end-buttons` | `hide-goto-end-buttons` | Hides the go to first and go to last page buttons                                                                                                                            | `BPagination`                                                                                                                          |
| `no-header`           | `hide-header`           | Disables rendering of the header                                                                                                                                             | `BModal`, `BOffcanvas`, `BPlaceholderCard`, `BPlaceholderTable`                                                                        |
| `no-header-close`     | `hide-header-close`     | Disables rendering of the header close button                                                                                                                                | `BModal`, `BOffcanvas`                                                                                                                 |
| `no-wrapper`          | `skip-wrapper`          | Do not render the dropdown wrapper element                                                                                                                                   | `BDropdown`, `BNavItemDropdown`                                                                                                        |
| `show`                |                         | When set, and prop 'visible' is false on mount, will animate from closed to open on initial mount. Mainly to help with template show. Use model-value for reactive show/hide | `BCollapse`, `BDropdown`, `BModal`, `BNavItemDropdown`, `BOffcanvas`, `BPopover`, `BToast`, `BTooltip`                                 |
| `trans-props`         |                         | Transition properties                                                                                                                                                        | `BCollapse`, `BDropdown`, `BModal`, `BNavItemDropdown`, `BOffcanvas`, `BPopover`, `BToast`, `BTooltip`                                 |
| `unmount-lazy`        | `lazy`                  | When set and `lazy` is true, the content will be unmounted when closed                                                                                                       | `BAccordion`, `BAccordionItem`, `BCollapse`, `BDropdown`, `BModal`, `BNavItemDropdown`, `BOffcanvas`, `BPopover`, `BToast`, `BTooltip` |
| `visible`             | `visible`               | When 'true', open without animation                                                                                                                                          | `BCollapse`, `BDropdown`, `BModal`, `BNavItemDropdown`, `BOffcanvas`, `BPopover`, `BToast`, `BTooltip`                                 |

## Migration Notes

- Extracted from the canonical BootstrapVue → BootstrapVueNext migration guide.

## Safe Automatic Rewrite

No. This entry includes behavioral or structural changes and should be reviewed manually before applying automated transforms.

## Related Migrations

- None
