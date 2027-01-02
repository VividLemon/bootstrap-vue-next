---
id: v100-baspect
title: 'v100: BAspect'
description: 'What changes for `BAspect`.'
category: components
components:
  - 'BAspect'
match:
  - 'BAspect'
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

# v100: BAspect

## Summary

What changes for `BAspect`.

## Changes

| Change                                             | v1                                                                                          | v100                                                                                                                                                                 | Migration                                                      |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| Content utility class                              | `.b-aspect-content … mw-100`                                                                | `.b-aspect-content … max-w-100`                                                                                                                                      | Behavior                                                       |
| Rebuilt on v6 ratio utilities (CSS `aspect-ratio`) | `div.b-aspect.d-flex` > `div.b-aspect-sizer` (padding-bottom hack) + `div.b-aspect-content` | one element: `.ratio-1x1` / `.ratio-4x3` / `.ratio-16x9` / `.ratio-21x9` / `.ratio-auto`, or `.ratio-custom` + inline `--bs-ratio`; the slot renders directly inside | Behavior: update CSS / test selectors that target `.b-aspect*` |
| `aspect="auto"`                                    | not supported (fell back to 1:1)                                                            | `.ratio-auto`                                                                                                                                                        | Behavior                                                       |
