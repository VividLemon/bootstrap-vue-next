---
id: balert
title: 'v1: BAlert Migration'
description: 'Migration notes for BAlert from BootstrapVue to BootstrapVueNext.'
category: components
components:
  - BAlert
match:
  - BAlert
  - bootstrap-vue
  - v-model
  - model-value
  - <BAlert>
  - dismissed
  - dismiss-label
  - dismiss-count-down
tags:
  - migration
  - components
  - balert
safeRewrite: false
migrationType: component-migration
introducedIn: v1
manualReviewRequired: true
related:
  - show-hide
confidence: high
---

# v1: BAlert Migration

## Summary

Migration notes for BAlert from BootstrapVue to BootstrapVueNext.

## Affected APIs

- BAlert

## Breaking Change

As in `bootstrap-vue`, a simple `BAlert` is not visible by default. However, the means of showing the alert are different.

The primary way to control alert visibility is via `v-model` (or `model-value` in props). In practice this means a boolean `show.sync` maps to `v-model` (a number does not, see [Auto-dismiss](#auto-dismiss)), while the `show` and `visible` props remain available for controlling initial visibility. See [Show and Hide](/docs/migration-guide/v1/patterns/show-hide) shared properties for details.

<<< FRAGMENT ../snippets/AlertBefore.vue#template{vue-html}

becomes

<<< FRAGMENT ../snippets/AlertAfter.vue#template{vue-html}

For consistency with other component properties, slots, and events, BootstrapVueNext uses the term `close` where BootstrapVue used `dismiss`.

- The `dismiss` slot becomes the `close` slot.
- The `dismiss-label` prop becomes `close-label`.
- `@dismissed` becomes `@hidden`, which fires after every hide, including when the countdown ends. Use `@close` if you only care about the close button.

There is no `closed` event. A `@closed` listener is silently ignored.

### Auto-dismiss

::: warning Seconds are now milliseconds
A numeric `show` was a number of seconds. A numeric `model-value` is a number of milliseconds, so `:show="10"` becomes `:model-value="10000"`.
Without this change the alert closes almost at once.
:::

`@dismiss-count-down` becomes `@close-countdown`. It also reports the time left in milliseconds instead of seconds.

BootstrapVue updated the bound `show` value every second. In BootstrapVueNext the `v-model` keeps its start value until the countdown
ends, and then becomes `0`. Use `@close-countdown` to show the time left.

### Animation

The `fade` prop is removed. BootstrapVue alerts did not fade unless you set `fade`. BootstrapVueNext alerts always fade when they show or hide.
Set `no-animation` (or `no-fade`) to turn this off.

## Migration Notes

- Extracted from the canonical BootstrapVue → BootstrapVueNext migration guide.
- Review related migrations for shared prop, event, and slot changes.

## Safe Automatic Rewrite

No. This entry includes behavioral or structural changes and should be reviewed manually before applying automated transforms.

## Related Migrations

- [show-hide](/docs/migration-guide/v1/patterns/show-hide)
