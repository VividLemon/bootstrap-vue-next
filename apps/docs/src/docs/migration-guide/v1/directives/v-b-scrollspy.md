---
id: v-b-scrollspy
title: 'v1: v-b-scrollspy Migration'
description: 'Migration notes for v-b-scrollspy from BootstrapVue to BootstrapVueNext.'
category: directives
components: []
match:
  - v-b-scrollspy
  - vBScrollspy
  - 'bv::scrollspy::activate'
  - useScrollspy
tags:
  - migration
  - directives
  - scrollspy
safeRewrite: false
migrationType: directive-migration
introducedIn: v1
manualReviewRequired: true
confidence: high
---

# v1: v-b-scrollspy Migration

## Summary

Migration notes for v-b-scrollspy from BootstrapVue to BootstrapVueNext.

## Affected APIs

- None explicitly listed

## Breaking Change

The directive still goes on the navigation element, and the argument is still the id of the scrolling element. The options are different,
because BootstrapVueNext uses an [`IntersectionObserver`](https://developer.mozilla.org/en-US/docs/Web/API/IntersectionObserver) instead of scroll positions.

<<< FRAGMENT ../snippets/ScrollspyDirectiveMigration.html#before{vue-html}

becomes

<<< FRAGMENT ../snippets/ScrollspyDirectiveMigration.html#after{vue-html}

| BootstrapVue                                                  | BootstrapVueNext                                                                    |
| ------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| No argument or value: uses `<body>`                           | Always name the content element                                                     |
| `element` option                                              | `content` option. `element` still works                                             |
| `offset` option, a number value, or a digit modifier          | No direct replacement. Use `rootMargin` to move the point where a section is active |
| `method` option, or `auto`, `position` and `offset` modifiers | Removed                                                                             |
| `throttle` option                                             | Removed                                                                             |

Modifiers and number values are ignored without a warning.

### Nested sections

BootstrapVue found every section that a link pointed to. By default, BootstrapVueNext only tracks direct children of the content element
that have an `id`. Set `contentQuery` to track deeper elements, for example `contentQuery: '[id]'`.

### $root event

The `bv::scrollspy::activate` event is removed. Use the [`useScrollspy`](https://bootstrap-vue-next.github.io/bootstrap-vue-next/docs/composables/useScrollspy) composable and watch the `current` ref that it returns.

See the [v-b-scrollspy documentation](https://bootstrap-vue-next.github.io/bootstrap-vue-next/docs/directives/BScrollspy) for all options.

## Migration Notes

- Checked against BootstrapVue 2.23.1 and BootstrapVueNext 1.5.1.

## Safe Automatic Rewrite

No. This entry includes behavioral or structural changes and should be reviewed manually before applying automated transforms.

## Related Migrations

- None
