---
id: v100-bformspinbutton
title: 'v100: BFormSpinbutton'
description: 'What changes for `BFormSpinbutton`.'
category: components
components:
  - 'BFormSpinbutton'
match:
  - 'BFormSpinbutton'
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

# v100: BFormSpinbutton

## Summary

What changes for `BFormSpinbutton`.

## Changes

| Change                                                                                              | v1                                                                                                          | v100                                                                                                                     | Migration                                                                                                                                                                                        |
| --------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `labelIncrement` / `labelDecrement` grouped into `labels`                                           | `label-increment="Up" label-decrement="Down"`                                                               | `:labels="{increment: 'Up', decrement: 'Down'}"`                                                                         | Rewrite                                                                                                                                                                                          |
| `repeatDelay` / `repeatInterval` / `repeatThreshold` / `repeatStepMultiplier` grouped into `repeat` | `repeat-delay="500" repeat-interval="100" repeat-threshold="10" repeat-step-multiplier="4"`                 | `:repeat="{delay: 500, interval: 100, threshold: 10, stepMultiplier: 4}"`                                                | Rewrite                                                                                                                                                                                          |
| `increment` / `decrement` slots fill the button                                                     | the slot replaced the whole button, and a custom button could not change the value                          | the slot fills the built-in button; new `increment-wrapper` / `decrement-wrapper` slots replace it, with working `props` | Manual: keep only the content (an icon). For a whole button, which would now be a button inside a button: `#increment-wrapper="{ props }"` and `v-bind="props"`, and drop your own click handler |
| SCSS uses v6 tokens; `!important` removed from the focus `box-shadow` override                      | `$input-disabled-bg`, `box-shadow: none !important`                                                         | `var(--bs-control-disabled-bg)`, `box-shadow: none` (in `@layer components`)                                             | Behavior                                                                                                                                                                                         |
| Output `dir`                                                                                        | `<output dir="ltr">` (from the RTL registry, `ltr` by default); mounting wrote `<html dir>` / `<html lang>` | no `dir` on the output (inherits the page's); nothing written to `<html>`                                                | Behavior                                                                                                                                                                                         |
| Global locale                                                                                       | the RTL registry's `localeInitial`                                                                          | — (removed)                                                                                                              | Rewrite: `components: {BFormSpinbutton: {locale}}`                                                                                                                                               |
