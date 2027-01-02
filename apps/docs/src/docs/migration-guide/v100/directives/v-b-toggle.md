---
id: v100-v-b-toggle
title: 'v100: v-b-toggle'
description: '`v-b-toggle` is removed. Call `useComponentToggle` with the id of the target and bind the `props` it returns on the trigger.'
category: directives
components:
  - 'BCollapse'
  - 'BModal'
  - 'BOffcanvas'
match:
  - 'v-b-toggle'
  - 'vBToggle'
tags:
  - migration
  - directives
  - bootstrap-6
safeRewrite: false
migrationType: version-upgrade
introducedIn: v100
manualReviewRequired: true
related:
  - 'v100-v-b-modal'
  - 'v100-renamed-composables'
confidence: high
---

# v100: v-b-toggle

## Summary

`v-b-toggle` is removed. Call `useComponentToggle` with the id of the target and bind the `props` it returns on the trigger.

## Example

```vue-html
<!-- v1 -->
<BButton v-b-toggle.my-collapse>Toggle</BButton>

<!-- v100 -->
<!-- const {props: toggle} = useComponentToggle('my-collapse') -->
<BButton v-bind="toggle">Toggle</BButton>
```

## Notes

- For several targets, pass an array of ids or a space-separated string.
- Triggers for the same target can share one call and bind the same `props`.
- The `collapsed` and `not-collapsed` classes are gone. Style the trigger with `[aria-expanded="true"]` and `[aria-expanded="false"]`.
- A trigger inside an open `BDialog` closes that dialog and opens its target. Use `v-model` or `useDialog().show(id)` to open on top of it instead.

## Related Migrations

- [v100: v-b-modal](/docs/migration-guide/v100/directives/v-b-modal)
- [v100: Renamed composables](/docs/migration-guide/v100/composables/renamed-composables)
