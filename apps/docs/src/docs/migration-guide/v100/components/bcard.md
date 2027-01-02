---
id: v100-bcard
title: 'v100: BCard'
description: 'What changes for `BCard` and its related components.'
category: components
components:
  - 'BCard'
  - 'BCardBody'
  - 'BCardGroup'
  - 'BCardHeader'
  - 'BCardFooter'
  - 'BCardImg'
  - 'BCardSubtitle'
match:
  - 'BCard'
  - 'BCardBody'
  - 'BCardGroup'
  - 'BCardHeader'
  - 'BCardFooter'
  - 'BCardImg'
  - 'BCardSubtitle'
tags:
  - migration
  - components
  - bootstrap-6
safeRewrite: false
migrationType: version-upgrade
introducedIn: v100
manualReviewRequired: true
related: []
confidence: high
---

# v100: BCard

## Summary

What changes for `BCard` and its related components.

## BCard

| Change                              | v1                                                                                    | v100                                                             | Migration                                                    |
| ----------------------------------- | ------------------------------------------------------------------------------------- | ---------------------------------------------------------------- | ------------------------------------------------------------ |
| Root color props → `color`          | `variant`, `bg-variant`, `text-variant`, `border-variant`                             | `:color="{theme, bg, fg, border}"`                               | Rewrite                                                      |
| Header colors → `headerColor`       | `header-variant`, `header-bg-variant`, `header-text-variant`, `header-border-variant` | `:header-color="{theme, bg, fg, border}"`                        | Rewrite                                                      |
| Body colors → `bodyColor`           | `body-bg-variant`, `body-text-variant`, `body-border-variant`                         | `:body-color="{theme, bg, fg, border}"`                          | Rewrite                                                      |
| Footer colors → `footerColor`       | `footer-variant`, `footer-bg-variant`, `footer-text-variant`, `footer-border-variant` | `:footer-color="{theme, bg, fg, border}"`                        | Rewrite                                                      |
| Subtitle color → `subtitleColor`    | `subtitle-text-variant` (default `'body-secondary'`)                                  | `:subtitle-color="{fg}"` (default from BCardSubtitle: `fg: '2'`) | Rewrite                                                      |
| Rendered color classes              | `text-bg-<v>`, `text-<v>`                                                             | `theme-<v>`, `fg-<v>`                                            | Behavior                                                     |
| Horizontal image layout class       | `img-placement="start"` → `flex-row`; `"end"` → `flex-row-reverse`                    | both → `card-row`                                                | Behavior                                                     |
| Empty passed slot keeps its wrapper | an empty `header` / `footer` slot hid the card header / footer                        | rendered when the slot is passed                                 | Behavior                                                     |
| Part class props → part attrs       | `headerClass`, `bodyClass`, `footerClass`                                             | `headerAttrs`, `bodyAttrs`, `footerAttrs`                        | Rewrite: `header-class="x"` → `:header-attrs="{class: 'x'}"` |
| `img-placement="end"` DOM order     | image before the body                                                                 | image after the body                                             | Behavior                                                     |

## BCardBody

| Change                              | v1                                                          | v100                               | Migration |
| ----------------------------------- | ----------------------------------------------------------- | ---------------------------------- | --------- |
| Color props → `color`               | `variant`, `bg-variant`, `text-variant`, `border-variant`   | `:color="{theme, bg, fg, border}"` | Rewrite   |
| Subtitle color                      | `subtitle-text-variant`                                     | `:subtitle-color="{fg}"`           | Rewrite   |
| Empty passed slot keeps its wrapper | an empty `title` / `subtitle` slot hid the title / subtitle | rendered when the slot is passed   | Behavior  |

## BCardGroup

| Change                                             | v1                             | v100      | Migration                        |
| -------------------------------------------------- | ------------------------------ | --------- | -------------------------------- |
| Library `.card-deck` / `.card-columns` CSS removed | classes styled by library SCSS | no styles | Removed: use grid / `BCardGroup` |

## BCardHeader / BCardFooter

| Change                | v1                                                        | v100                               | Migration |
| --------------------- | --------------------------------------------------------- | ---------------------------------- | --------- |
| Color props → `color` | `variant`, `bg-variant`, `text-variant`, `border-variant` | `:color="{theme, bg, fg, border}"` | Rewrite   |
| Rendered class        | `text-bg-<v>`                                             | `theme-<v>`                        | Behavior  |

## BCardImg

| Change                        | v1                                                              | v100                   | Migration |
| ----------------------------- | --------------------------------------------------------------- | ---------------------- | --------- |
| Per-side radius props grouped | `rounded-top`, `rounded-bottom`, `rounded-start`, `rounded-end` | `:rounded-sides="{…}"` | Rewrite   |

## BCardSubtitle

| Change                     | v1                                                    | v100                                           | Migration                               |
| -------------------------- | ----------------------------------------------------- | ---------------------------------------------- | --------------------------------------- |
| `textVariant` → `color.fg` | `text-variant="primary"` (default `'body-secondary'`) | `:color="{fg: 'primary'}"` (default `fg: '2'`) | Rewrite                                 |
| Default classes            | `card-subtitle mb-2 text-body-secondary`              | `card-subtitle fg-2` (`mb-2` removed)          | Behavior: add `mb-2` yourself if needed |

## Notes

- `BCardGroup` uses a container query. Put it in a parent with the `contains-inline` class, otherwise the cards stay stacked.
- Bootstrap 6 has no `.card-link` class. Use a plain link with flex or gap utilities.
