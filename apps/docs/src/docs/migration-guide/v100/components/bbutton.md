---
id: v100-bbutton
title: 'v100: BButton'
description: 'What changes for `BButton` and its related components.'
category: components
components:
  - 'BButton'
  - 'BButtonGroup'
  - 'BButtonToolbar'
match:
  - 'BButton'
  - 'BButtonGroup'
  - 'BButtonToolbar'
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

# v100: BButton

## Summary

What changes for `BButton` and its related components.

## Example

```vue-html
<!-- v1 -->
<BButton variant="outline-danger">Delete</BButton>

<!-- v100 -->
<BButton variant="outline" :color="{theme: 'danger'}">Delete</BButton>
```

## BButton

| Change                                                | v1                                                              | v100                                                                                                            | Migration                                                            |
| ----------------------------------------------------- | --------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| `variant` split into style + color                    | `variant="primary"` / `variant="outline-danger"`                | `:color="{theme: 'primary'}"` / `variant="outline" :color="{theme: 'danger'}"`                                  | Rewrite                                                              |
| `variant` values                                      | theme colors, `outline-<theme>`, `link`, `link-<theme>`         | `'solid' \| 'outline' \| 'subtle' \| 'text' \| 'link'`                                                          | Rewrite: `link-danger` → `variant="link" :color="{theme: 'danger'}"` |
| Default classes                                       | `btn btn-secondary`                                             | `btn btn-solid theme-secondary` (`variant` default `'solid'`, `color.theme` default `'secondary'`)              | Behavior: update CSS/tests                                           |
| `variant=null`                                        | removed `btn-<v>` class                                         | removes `btn-solid` only; theme still `theme-secondary` unless `:color="{theme: null}"`                         | Behavior                                                             |
| `routerTag` removed                                   | `router-tag`                                                    | —                                                                                                               | Removed                                                              |
| Link props (when `variant="link"` or `href`/`to`)     | `opacity`/`opacityHover`, `underline*`, `noPrefetch`            | `opacity` HoverState, `underline` object, `prefetch` (see [BLink](/docs/migration-guide/v100/components/blink)) | Rewrite                                                              |
| Loading spinner class (via BSpinner small)            | `spinner-border-sm`                                             | `spinner-sm`                                                                                                    | Behavior                                                             |
| Bootstrap 6 `.btn` styling                            | v5 `.btn`                                                       | v6 `.btn` is `inline-flex` with a gap (Bootstrap CSS)                                                           | Behavior: verify icon/text layout                                    |
| Buttons inside a `BInputGroup` get `.input-group-btn` | no extra class                                                  | `.input-group-btn` (v6 input-group stacking)                                                                    | Behavior                                                             |
| Disabled link button (`href` + `disabled`)            | `href` kept, no `tabindex`, `aria-disabled` only for `href="#"` | no `href`, `tabindex="-1"`, `aria-disabled="true"` (as BLink)                                                   | Behavior                                                             |

## BButtonGroup

| Change                      | v1                   | v100            | Migration                                               |
| --------------------------- | -------------------- | --------------- | ------------------------------------------------------- |
| `ariaLabel` default removed | `aria-label="Group"` | no `aria-label` | Behavior: pass an `aria-label` that describes the group |

## BButtonToolbar

| Change                                     | v1                                       | v100            | Migration                                                 |
| ------------------------------------------ | ---------------------------------------- | --------------- | --------------------------------------------------------- |
| Bootstrap 6 `.btn-toolbar` has its own gap | spacing via margin utilities on children | v6 adds a gap   | Behavior: remove extra `me-*`/`mb-*` on groups if doubled |
| `ariaLabel` default removed                | `aria-label="Group"`                     | no `aria-label` | Behavior: pass an `aria-label` that describes the toolbar |

## Notes

- Icons and text inside a button are spaced by a gap (`--bs-btn-gap`). Remove spacing utilities you added between them, such as `me-1` on an icon.
- The default button radius is `--bs-radius-5` (0.5rem). It was 0.375rem.

## Related Migrations

- [v100: BLink and link props](/docs/migration-guide/v100/components/blink)
