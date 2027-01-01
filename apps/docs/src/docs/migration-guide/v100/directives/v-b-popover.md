---
id: v100-v-b-popover
title: 'v100: v-b-popover'
description: '`v-b-popover` is removed. Use `<BPopover>` with the trigger in its `activator` slot.'
category: directives
components:
  - 'BPopover'
match:
  - 'v-b-popover'
  - 'vBPopover'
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

# v100: v-b-popover

## Summary

`v-b-popover` is removed. Use `<BPopover>` with the trigger in its `activator` slot.

## Example

```vue-html
<!-- v1 -->
<BButton v-b-popover.click.top="{title: 'Title', body: 'Text'}">Save</BButton>

<!-- v100 -->
<BPopover title="Title" body="Text" placement="top" triggers="click">
  <template #activator="{ props }">
    <BButton v-bind="props">Save</BButton>
  </template>
</BPopover>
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

The value of the directive becomes the `title` and `body` of the component.

## Elements you do not render

Pass the element as the `activator` prop of `<BPopover>`, or call `usePopover().popover({activator})`. `usePopover()` needs a `BApp` or a `BOrchestrator`.

## Related Migrations

- [v100: BPopover and BTooltip](/docs/migration-guide/v100/components/bpopover)
