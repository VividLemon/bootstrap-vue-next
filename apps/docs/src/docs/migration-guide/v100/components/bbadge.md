---
id: v100-bbadge
title: 'v100: BBadge'
description: 'What changes for `BBadge`.'
category: components
components:
  - 'BBadge'
match:
  - 'BBadge'
tags:
  - migration
  - components
  - bootstrap-6
safeRewrite: false
migrationType: version-upgrade
introducedIn: v100
manualReviewRequired: true
related:
  - 'v100-blink'
confidence: high
---

# v100: BBadge

## Summary

What changes for `BBadge`.

## Changes

| Change                              | v1                                                   | v100                                                                                                 | Migration                                                  |
| ----------------------------------- | ---------------------------------------------------- | ---------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| Theme color moves to `color`        | `variant="success"`                                  | `:color="{theme: 'success'}"`                                                                        | Rewrite                                                    |
| `variant` repurposed as badge style | `variant: ColorVariant` (default `'secondary'`)      | `variant?: 'subtle' \| 'outline' \| null` (default `null`), renders `badge-subtle` / `badge-outline` | Manual: any old `variant` value must move to `color.theme` |
| `bgVariant` / `textVariant` removed | `bg-variant`, `text-variant`                         | `:color="{bg, fg}"`                                                                                  | Rewrite                                                    |
| Rendered color class                | `text-bg-secondary`                                  | `theme-secondary` (default theme still secondary)                                                    | Behavior                                                   |
| Dot indicator classes               | `p-2 border border-light rounded-circle`             | `p-2 min-h-0 border border-bg rounded-circle`                                                        | Behavior                                                   |
| Link props                          | `opacity`/`opacityHover`, `underline*`, `noPrefetch` | see [BLink](/docs/migration-guide/v100/components/blink)                                             | Rewrite                                                    |

## Notes

`.badge` is now `display: inline-flex` with a `gap` (`--bs-badge-gap`). Remove spacing utilities you added between an icon and the text, or set `--bs-badge-gap`.

## Related Migrations

- [v100: BLink and link props](/docs/migration-guide/v100/components/blink)
