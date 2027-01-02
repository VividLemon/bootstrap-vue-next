---
id: v100-bprogress
title: 'v100: BProgress'
description: 'What changes for `BProgress` and `BProgressBar`.'
category: components
components:
  - 'BProgress'
  - 'BProgressBar'
match:
  - 'BProgress'
  - 'BProgressBar'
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

# v100: BProgress

## Summary

What changes for `BProgress` and `BProgressBar`.

## Changes

| Change                                   | v1                                                                   | v100                                                                                                      | Migration                                                              |
| ---------------------------------------- | -------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| Color props → `color`                    | `variant`, `bg-variant`, `text-variant`                              | `:color="{theme, bg, fg}"` (BProgress forwards it to its bar)                                             | Rewrite                                                                |
| Rendered class                           | `text-bg-<v>` / `bg-<v>` / `text-<v>`                                | `theme-<v>` / `bg-<v>` / `fg-<v>`                                                                         | Behavior                                                               |
| Several bars: v6 `.progress-stacked`     | `div.progress[role=progressbar][aria-value*]` > `div.progress-bar`×n | `div.progress-stacked` (no role) > (`div.progress[role=progressbar][aria-value*]` > `div.progress-bar`)×n | Behavior: update CSS / test selectors; name each bar with `aria-label` |
| Slotted `BProgressBar` fallthrough attrs | on the `.progress-bar`                                               | on its `.progress` wrapper (the progressbar)                                                              | Manual: move bar classes to the `color` / `striped` / `animated` props |
