---
id: v100-use-scrollspy
title: 'v100: useScrollspy'
description: '`useScrollspy` is rebuilt on the Bootstrap 6 Scrollspy algorithm.'
category: composables
components: []
match:
  - 'useScrollspy'
tags:
  - migration
  - composables
  - bootstrap-6
safeRewrite: false
migrationType: version-upgrade
introducedIn: v100
manualReviewRequired: true
related:
  - 'v100-removed-directives'
confidence: high
---

# v100: useScrollspy

## Summary

`useScrollspy` is rebuilt on the Bootstrap 6 Scrollspy algorithm.

## Changes

| Change                 | v1                                                                                  | v100                                                                                                      | Migration                                          |
| ---------------------- | ----------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| Sections               | from `contentQuery` (default `:scope > [id]`)                                       | from the target's `[href]` links                                                                          | Manual: the nav's links must point at the sections |
| Options removed        | `contentQuery`, `targetQuery`, `root`, `manual`                                     | — (removed; the root is the content when its `overflow-y` isn't `visible`, else the viewport)             | Removed                                            |
| Classes on links       | `.active` (and dropdown / nav parents) written to the links unless `manual`         | nothing written; bind `:active` / `aria-current` from `current` / `activeIds`                             | Manual                                             |
| Observer defaults      | `rootMargin: '0px 0px -25%'`, `threshold: [0.1, 0.5, 1]`, direction-based selection | `topMargin: '12%'`, `rootMargin: null`, `threshold: [0]`, deepest crossing section plus a bottom sentinel | Behavior                                           |
| Markup                 | nothing added                                                                       | an empty `aria-hidden` sentinel `<div>` appended to the content                                           | Behavior: tests counting children may change       |
| `list`                 | `{id, el, visible, text}[]`                                                         | `sections`: `{id, el, link}[]`                                                                            | Rename (no `text` / `visible`)                     |
| `content` / `target`   | `Ref<HTMLElement \| undefined>`                                                     | `Readonly<Ref<HTMLElement \| null>>`                                                                      | Rewrite                                            |
| Scrolling to a section | `scrollIntoView(event)`                                                             | `scrollTo(idOrEvent, {smooth?})` (sets the hash, focuses the section)                                     | Rename                                             |
| Refresh / cleanup      | `updateList()` / `cleanup()`                                                        | `refresh()` / `dispose()` (also on scope dispose)                                                         | Rename                                             |
| `target`               | required                                                                            | optional (falls back to `document.body`)                                                                  | Behavior                                           |

## Related Migrations

- [v100: Removed directives](/docs/migration-guide/v100/directives/removed-directives)
