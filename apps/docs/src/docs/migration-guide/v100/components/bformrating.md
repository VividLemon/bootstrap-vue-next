---
id: v100-bformrating
title: 'v100: BFormRating'
description: 'What changes for `BFormRating`.'
category: components
components:
  - 'BFormRating'
match:
  - 'BFormRating'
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

# v100: BFormRating

## Summary

What changes for `BFormRating`.

## Changes

| Change                                                       | v1                                                                                                                            | v100                                                                                                                                                                     | Migration                                                                                         |
| ------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------- |
| `variant` replaced by `color` object                         | `variant?: 'primary' \| … \| string`                                                                                          | `color?: ColorExtendables \| null`                                                                                                                                       | Rewrite: `variant="warning"` → `:color="{theme: 'warning'}"`                                      |
| CSS-string `color` prop removed (name reused for the object) | `color="#ff0"` (`string`)                                                                                                     | — (removed)                                                                                                                                                              | Manual: set CSS `color` via `style` or a class                                                    |
| Icon color class                                             | `.text-{variant}` / inline `style="color: …"`                                                                                 | `.fg-{theme}` (also `.bg-*` / `.fg-*` from `bg` / `fg` keys)                                                                                                             | Behavior                                                                                          |
| Default / readonly colors use v6 tokens                      | `var(--bs-secondary)`, `var(--bs-body-color)`                                                                                 | `var(--bs-secondary-fg)`, `var(--bs-fg-body)`                                                                                                                            | Behavior                                                                                          |
| Direction                                                    | root `dir` from the locale's direction, else the RTL registry (`ltr` by default); mounting wrote `<html dir>` / `<html lang>` | root `dir` only from the locale's direction (`Intl.Locale#textInfo`), absent otherwise (inherits); the arrow keys fall back to `<html dir>`; nothing written to `<html>` | Behavior                                                                                          |
| Global locale                                                | the RTL registry's `localeInitial`                                                                                            | — (removed)                                                                                                                                                              | Rewrite: `components: {BFormRating: {locale}}`                                                    |
| Default slot fills the rating item                           | the slot replaced `.b-form-rating-item`                                                                                       | the slot is inside `.b-form-rating-item`, so custom icons also grow on hover (`scale(1.5)`)                                                                              | Behavior: remove your own hover scale, or reset it with `.b-form-rating-item { transform: none }` |
