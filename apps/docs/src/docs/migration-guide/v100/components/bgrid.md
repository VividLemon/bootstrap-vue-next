---
id: v100-bgrid
title: 'v100: BContainer, BRow and BCol'
description: 'Props per breakpoint are now one object per prop, with `xs` for the smallest size.'
category: components
components:
  - 'BContainer'
  - 'BRow'
  - 'BCol'
match:
  - 'BContainer'
  - 'BRow'
  - 'BCol'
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

# v100: BContainer, BRow and BCol

## Summary

Props per breakpoint are now one object per prop, with `xs` for the smallest size.

## Example

```vue-html
<!-- v1 -->
<BCol cols="12" md="6" offset-lg="2">…</BCol>

<!-- v100 -->
<BCol :cols="{xs: 12, md: 6}" :offset="{lg: 2}">…</BCol>
```

## BContainer

| Change                                          | v1                            | v100                                                      | Migration                |
| ----------------------------------------------- | ----------------------------- | --------------------------------------------------------- | ------------------------ |
| `gutterX` / `gutterY` become responsive objects | `gutter-x="3"`                | `:gutter-x="{xs: 3}"` (`Responsive<GutterNumbers>`, 0–12) | Rewrite                  |
| `fluid` breakpoint class                        | `fluid="md"` → `container-md` | `fluid="md"` → `md:container`                             | Behavior (markup class)  |
| Gutter values use v6 spacing scale              | `gx-3` = v5 step 3            | `gx-3` = v6 step 3 (no remap)                             | Behavior: verify spacing |

## BRow

| Change                                           | v1                                                     | v100                                                                           | Migration |
| ------------------------------------------------ | ------------------------------------------------------ | ------------------------------------------------------------------------------ | --------- |
| Breakpoint row-cols props removed                | `cols-sm`, `cols-md`, `cols-lg`, `cols-xl`, `cols-xxl` | `:cols="{sm: …, md: …, '2xl': …}"`                                             | Rewrite   |
| `cols` becomes responsive object; values limited | `cols="3"` (`ColsNumbers` 1–12)                        | `:cols="{xs: 3}"` (`RowColsNumbers` 1–6 \| `'auto'`)                           | Rewrite   |
| `gutterX` / `gutterY` responsive                 | `gutter-x="2"`                                         | `:gutter-x="{xs: 2}"`                                                          | Rewrite   |
| `alignV` / `alignH` / `alignContent` responsive  | `align-h="center"`                                     | `:align-h="{xs: 'center'}"` (also per breakpoint: `md:justify-content-center`) | Rewrite   |
| `'fill'` alignment value removed                 | `align-v="fill"` etc.                                  | —                                                                              | Removed   |
| Prefix classes                                   | `row-cols-md-3`                                        | `md:row-cols-3`                                                                | Behavior  |

## BCol

| Change                                     | v1                                                  | v100                                                                                         | Migration |
| ------------------------------------------ | --------------------------------------------------- | -------------------------------------------------------------------------------------------- | --------- |
| Breakpoint size props removed              | `sm`, `md`, `lg`, `xl`, `xxl` (e.g. `md="6"`, `lg`) | `:cols="{md: 6, lg: true}"`                                                                  | Rewrite   |
| `col` prop removed                         | `col` (equal-width)                                 | `:cols="{xs: true}"` (or no `cols`: bare `.col` is the fallback)                             | Rewrite   |
| `cols` responsive                          | `cols="6"` / `cols="auto"`                          | `:cols="{xs: 6}"` / `:cols="{xs: 'auto'}"` (`Responsive<ColsValue>`)                         | Rewrite   |
| Offset props removed / `offset` responsive | `offset="2"`, `offset-sm`…`offset-xxl`              | `:offset="{xs: 2, md: 1}"`; max 11                                                           | Rewrite   |
| Order props removed / `order` responsive   | `order="first"`, `order-sm`…`order-xxl`             | `:order="{xs: 'first', lg: 2}"` (also allows `0`)                                            | Rewrite   |
| `alignSelf` responsive; `'fill'` removed   | `align-self="center"`                               | `:align-self="{xs: 'center'}"`                                                               | Rewrite   |
| Rendered classes                           | `col-md-6`, `offset-lg-2`, `order-md-first`         | `md:col-6`, `lg:offset-2`, `md:order-first`; bare `.col` only when no size at any breakpoint | Behavior  |
