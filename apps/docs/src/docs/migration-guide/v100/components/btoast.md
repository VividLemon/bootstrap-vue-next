---
id: v100-btoast
title: 'v100: BToast'
description: 'What changes for `BToast`.'
category: components
components:
  - 'BToast'
match:
  - 'BToast'
tags:
  - migration
  - components
  - bootstrap-6
safeRewrite: false
migrationType: version-upgrade
introducedIn: v100
manualReviewRequired: true
related:
  - 'v100-orchestrators'
confidence: high
---

# v100: BToast

## Summary

What changes for `BToast`.

## Changes

| Change                                                                                                                                                                                          | v1                                                             | v100                                                                               | Migration                                                         |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- | ---------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| Root color props merged into `color`                                                                                                                                                            | `variant="success"`, `bg-variant`, `text-variant`              | `:color="{theme: 'success', bg, fg}"`                                              | Rewrite                                                           |
| Toast color class                                                                                                                                                                               | `.text-bg-{variant}` / `.bg-*` / `.text-*`                     | `.theme-{theme}` / `.bg-*` / `.fg-*`                                               | Behavior: update custom CSS                                       |
| Root class prop                                                                                                                                                                                 | `toast-class`                                                  | `:toast-attrs="{class}"`                                                           | Rewrite                                                           |
| Header class prop                                                                                                                                                                               | `header-class`                                                 | `:header-attrs="{class}"`                                                          | Rewrite                                                           |
| Body class prop                                                                                                                                                                                 | `body-class`                                                   | `:body-attrs="{class}"`                                                            | Rewrite                                                           |
| Close button props grouped into `close`                                                                                                                                                         | `close-class`, `close-content`, `close-label`, `close-variant` | `:close="{attrs: {class}, content, label, color, variant}"`                        | Rewrite                                                           |
| Close button `label` also applies to a button filled by `content` or the `close` slot                                                                                                           | `close-label` was ignored when the button had content          | `close.label` is its `aria-label`; without a `label`, the content names the button | Behavior: drop `label` where the content already names the button |
| Close button color: `closeVariant` splits into color + button style                                                                                                                             | `close-variant="danger"`                                       | `:close="{color: {theme: 'danger'}}"` (`variant` defaults to `'solid'`)            | Rewrite                                                           |
| `solid` removed; translucency is opt-in                                                                                                                                                         | `solid`                                                        | `translucent` (adds `.toast-translucent`)                                          | Manual: drop `solid`; old non-solid look = `translucent`          |
| Countdown bar is now opt-in (was shown by default for a numeric `v-model`)                                                                                                                      | shown unless `no-progress`; options via `progress-props`       | hidden unless `:progress="true"` or `:progress="{color, …}"`                       | Rewrite: add `progress` to keep the bar; drop `no-progress`       |
| `noProgress` removed                                                                                                                                                                            | `no-progress`                                                  | — (removed) (omit `progress`)                                                      | Rewrite                                                           |
| `progressProps` replaced                                                                                                                                                                        | `:progress-props="{variant, …}"`                               | `:progress="{color, …}"`                                                           | Rewrite                                                           |
| `showOnPause` removed (never had an effect)                                                                                                                                                     | `show-on-pause`                                                | — (removed)                                                                        | Removed: no behavior change                                       |
| `noFade` / `noAnimation` renamed                                                                                                                                                                | `no-fade`, `no-animation`                                      | `no-transition` (adds `.toast-instant`)                                            | Rename                                                            |
| `transProps` removed                                                                                                                                                                            | `trans-props`                                                  | — (removed)                                                                        | Removed                                                           |
| Link props (see BLink): `opacityHover`, `underlineOffset*`, `underlineOpacity*`, `underlineVariant`                                                                                             | `opacity-hover`, `underline-*`                                 | `opacity: HoverState`, `underline` object                                          | Rewrite: see [BLink](/docs/migration-guide/v100/components/blink) |
| `.show` drives the fade; no `fade` class; inline `style="display: block"` removed; old opacity overrides removed from `_toast.scss`                                                             | `.toast.fade.show`, inline `display: block`                    | `.toast.show` (v6 display), `@starting-style` fade-in                              | Behavior                                                          |
| Nothing renders while hidden (was kept in DOM with `v-show`)                                                                                                                                    | hidden toast stays in DOM                                      | not rendered                                                                       | Behavior                                                          |
| `shown` / `hidden` fire when the CSS transition ends                                                                                                                                            | Vue `<Transition>` hooks                                       | `transitionend` (bounded by a timeout)                                             | Behavior                                                          |
| Changing a numeric `v-model` while shown no longer emits an extra `show`; countdown restarts on every show                                                                                      | `show` emitted on each numeric model change                    | `show` only on actual show                                                         | Behavior                                                          |
| Orchestrated toasts (`useToast().create`) inherit all BToast prop changes (e.g. `progress` opt-in, `close`, `toastAttrs`, `translucent`); list enter/leave no longer fades (toast fades itself) | `.b-list-enter-from` / `.b-list-leave-to` opacity              | toast's own `.show` fade                                                           | Rewrite / behavior                                                |
| ARIA attributes while hidden                                                                                                                                                                    | `role` / `aria-live` / `aria-atomic` removed while not visible | always rendered (the toast is unmounted while hidden)                              | Behavior                                                          |
| No `tabindex` on the root (v6 toasts do not take focus)                                                                                                                                         | `tabindex="0"`                                                 | none                                                                               | Behavior: pass `toast-attrs` with a `tabindex` to keep it         |
| Slot scope: `active` renamed (the countdown is running)                                                                                                                                         | `#default="{ active }"` (`ShowHideSlotsData`)                  | `#default="{ countdownActive }"` (`DismissibleSlotsData`)                          | Rename, in every slot; a leftover `active` is `undefined`         |

## Related Migrations

- [v100: useDialog, useToast and usePopover](/docs/migration-guide/v100/composables/orchestrators)
