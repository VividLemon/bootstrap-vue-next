---
id: v100-boverlay
title: 'v100: BOverlay'
description: 'What changes for `BOverlay`.'
category: components
components:
  - 'BOverlay'
match:
  - 'BOverlay'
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

# v100: BOverlay

## Summary

What changes for `BOverlay`.

## Changes

| Change                         | v1                                                                                                 | v100                                                                                                                                                                                                | Migration                                                                                                                                   |
| ------------------------------ | -------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Fade opt-out                   | `noFade`                                                                                           | `noTransition`                                                                                                                                                                                      | Rename                                                                                                                                      |
| CSS background                 | `bgColor`                                                                                          | `bgCss`                                                                                                                                                                                             | Rename                                                                                                                                      |
| Background variant             | `variant: BgColorVariant \| 'white' \| 'transparent' \| null`                                      | `color: {bg} \| null`                                                                                                                                                                               | Rewrite: `variant="white"` → `:color="{bg: 'white'}"`                                                                                       |
| Default background             | `variant: 'light'` → `bg-light`                                                                    | `color.bg` default `'body'` → `bg-body`                                                                                                                                                             | Behavior                                                                                                                                    |
| Spinner props                  | `spinnerType`, `spinnerSmall`, `spinnerVariant`                                                    | `spinner: {type, small, color}` (`color` is a `BSpinner` color object)                                                                                                                              | Rewrite                                                                                                                                     |
| Per-side rounding              | `roundedTop`, `roundedBottom`, `roundedStart`, `roundedEnd`                                        | `roundedSides: {top, bottom, start, end}`                                                                                                                                                           | Rewrite                                                                                                                                     |
| `overlay` slot scope           | `#overlay="{type, variant, small}"`                                                                | `#overlay="{props}"` with `props: {type, color, small}`                                                                                                                                             | Rewrite: `<BSpinner :type :variant :small />` → `<BSpinner v-bind="props" />`; for one value use `props.type`, `props.color`, `props.small` |
| Motion                         | Vue `<Transition>` fade: `.fade.showing` on the overlay while it entered / left                    | `.fade` on the overlay, `.show` while shown; duration and timing from `--bs-transition-fade-duration` / `--bs-transition-fade-timing`; a freshly mounted overlay fades in through `@starting-style` | Behavior: update custom CSS that targets `.showing`                                                                                         |
| `shown` timing                 | emitted on `<Transition>` `after-enter`; not emitted for an overlay initially rendered with `show` | emitted when the fade-in transition ends; also emitted once after mount when `show` is initially `true`; not emitted when `show` turns `false` before the fade-in ended                             | Behavior                                                                                                                                    |
| `hidden` timing                | emitted on `<Transition>` `after-leave`                                                            | emitted when the fade-out transition ends, right before the overlay is removed; not emitted when `show` turns `true` again before the fade-out ended (the fade reverses)                            | Behavior                                                                                                                                    |
| Markup while hidden            | overlay element not rendered (`v-if`)                                                              | unchanged: not rendered. While fading out it stays rendered with `.fade` and without `.show` until `hidden`                                                                                         | Behavior: no change needed                                                                                                                  |
| `noTransition` markup          | `<Transition>` with empty enter/leave classes (`.showing` still toggled)                           | no `.fade` class (v6 has no `fade-instant`); `.show` while shown; `shown` / `hidden` on the next frame                                                                                              | Behavior                                                                                                                                    |
| Initially shown overlay markup | rendered without fade classes                                                                      | rendered with `.show` and without `.fade` (also on the server); `.fade` is added after mount                                                                                                        | Behavior                                                                                                                                    |
