---
id: v100-bavatar
title: 'v100: BAvatar'
description: '`BAvatar` and `BAvatarGroup` are rebuilt on the Bootstrap 6 avatar. Links, buttons, badges and rounding are no longer built in.'
category: components
components:
  - 'BAvatar'
  - 'BAvatarGroup'
match:
  - 'BAvatar'
  - 'BAvatarGroup'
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

# v100: BAvatar

## Summary

`BAvatar` and `BAvatarGroup` are rebuilt on the Bootstrap 6 avatar. Links, buttons, badges and rounding are no longer built in.

## Changes

| Change                         | v1                                                                                        | v100                                                                                                            | Migration                                                    |
| ------------------------------ | ----------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| BAvatar colors                 | `variant` (default `'secondary'`), `bgVariant`, `textVariant`                             | `color: {theme, bg, fg}` (no default)                                                                           | Rewrite                                                      |
| BAvatar color classes          | `text-bg-<v>`, `bg-<v>`, `text-<v>`                                                       | `theme-<t>`, `bg-<b>`, `fg-<f>`                                                                                 | Behavior                                                     |
| Classes renamed to v6          | `.b-avatar`, `.b-avatar-img/-text/-custom`, `.b-avatar-sm/-lg`, `.b-avatar-group(-inner)` | `.avatar`, `.avatar-img`, `.avatar-{xs,sm,lg,xl}`, `.avatar-stack(-{size})`                                     | Behavior: update CSS / test selectors                        |
| Sass removed                   | `$b-avatar-*` variables, `_avatar.scss`                                                   | — (v6 `--bs-avatar-*` CSS variables)                                                                            | Removed                                                      |
| Default color                  | `variant` default `'secondary'`                                                           | no theme (neutral avatar color)                                                                                 | Behavior: pass `:color="{theme: 'secondary'}"` to keep it    |
| Default content                | person icon                                                                               | empty avatar                                                                                                    | Behavior                                                     |
| Slots                          | default slot replaced everything, `src` included                                          | `img` slot for a custom image (wins over `src`); default slot is the text (wins over `text`, loses to an image) | Manual                                                       |
| Link / button props removed    | `href`, `to`, `button`, `buttonType`, `disabled`, all BLink props, `click` event          | — (removed)                                                                                                     | Manual: wrap the avatar in a link / button                   |
| Badge props removed            | `badge`, `badgeColor`, `badgePlacement`, `badgePill`, `badgeDotIndicator`, `badge` slot   | — (removed)                                                                                                     | Manual: use `status`, or a positioned `BBadge`               |
| Rounding props removed         | `rounded`, `roundedSides`, `square` (BAvatar and BAvatarGroup)                            | — (removed)                                                                                                     | Manual: `style="--bs-avatar-border-radius: …"`               |
| `BAvatarGroup` `color` removed | `color`                                                                                   | — (removed)                                                                                                     | Manual: `class="theme-*"` on the group                       |
| `size` type                    | `Size \| Numberish` (`'md'`, numbers → px, any CSS length)                                | `AvatarSize` (`'xs' \| 'sm' \| 'lg' \| 'xl'`)                                                                   | Manual: other sizes via `style="--bs-avatar-size: …"`        |
| `BAvatarGroup` `size`          | set on each avatar (numeric / custom too)                                                 | `.avatar-stack-{size}` only; v6 CSS sizes the children                                                          | Behavior                                                     |
| `overlap`                      | only worked with an explicit `size`                                                       | always applies (`--bs-avatar-stack-spacing`)                                                                    | Behavior                                                     |
| `alt` default                  | `alt="avatar"`                                                                            | `alt=""` (decorative)                                                                                           | Behavior: pass `alt="Jane Doe"` when the avatar stands alone |
