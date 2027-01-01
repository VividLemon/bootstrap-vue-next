---
id: v100-bimg
title: 'v100: BImg'
description: 'What changes for `BImg`.'
category: components
components:
  - 'BImg'
match:
  - 'BImg'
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

# v100: BImg

## Summary

What changes for `BImg`.

## Changes

| Change                        | v1                                                              | v100                                         | Migration |
| ----------------------------- | --------------------------------------------------------------- | -------------------------------------------- | --------- |
| Per-side radius props grouped | `rounded-top`, `rounded-bottom`, `rounded-start`, `rounded-end` | `:rounded-sides="{top, bottom, start, end}"` | Rewrite   |

## Notes

The `rounded` values `sm`, `md` and `lg` are removed. See [Corner radius](/docs/migration-guide/v100/patterns/global#corner-radius).
