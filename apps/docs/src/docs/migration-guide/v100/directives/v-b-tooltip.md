---
id: v100-v-b-tooltip
title: 'v100: v-b-tooltip'
description: '`v-b-tooltip` is removed. Use `<BTooltip>` with the trigger in its `activator` slot.'
category: directives
components:
  - 'BTooltip'
match:
  - 'v-b-tooltip'
  - 'vBTooltip'
tags:
  - migration
  - directives
  - bootstrap-6
safeRewrite: false
migrationType: version-upgrade
introducedIn: v100
manualReviewRequired: true
related:
  - 'v100-bpopover'
confidence: high
---

# v100: v-b-tooltip

## Summary

`v-b-tooltip` is removed. Use `<BTooltip>` with the trigger in its `activator` slot.

## Example

```vue-html
<!-- v1 -->
<BButton v-b-tooltip.hover.top="'Text'">Save</BButton>

<!-- v100 -->
<BTooltip title="Text" placement="top" triggers="hover">
  <template #activator="{ props }">
    <BButton v-bind="props">Save</BButton>
  </template>
</BTooltip>
```

## Modifiers

| v1                                   | v100                                                   |
| ------------------------------------ | ------------------------------------------------------ |
| `.hover`, `.focus`, `.click`         | `triggers`: `'hover'`, `'focus'`, `'click'`, or a list |
| `.manual`                            | `:triggers="null"`, with `v-model`                     |
| `.top`, `.bottom`, `.left`, `.right` | `placement`                                            |
| `.body`                              | `teleport-to="body"`                                   |
| `.inline`, `.realtime`, `.lazy`      | `inline`, `realtime`, `lazy`                           |
| `delay`                              | `delay`                                                |

The value of the directive becomes the `title` of the component.

## Elements you do not render

Pass the element as the `activator` prop of `<BTooltip>`, or call `usePopover().tooltip({activator})`. `usePopover()` needs a `BApp` or a `BOrchestrator`.

## Related Migrations

- [v100: BPopover and BTooltip](/docs/migration-guide/v100/components/bpopover)
