---
id: bcard
title: 'v1: BCard Migration'
description: 'Migration notes for BCard from BootstrapVue to BootstrapVueNext.'
category: components
components:
  - BCard
  - BCardImg
  - BCardBody
  - BCardHeader
  - BCardFooter
  - BCardTitle
  - BCardText
  - BCardSubTitle
  - BCardSubtitle
match:
  - BCard
  - img-placement
  - BCardImg
  - card-img-end
  - card-img-start
  - sub-title
  - sub-title-tag
  - sub-title-text-variant
  - subtitle-tag
  - subtitle-text-variant
  - footer-bg-variant
  - BCardBody
  - BCardHeader
  - BCardFooter
  - BCardTitle
  - BCardText
  - BCardSubTitle
  - BCardSubtitle
  - body-tag
  - header-tag
  - footer-tag
tags:
  - migration
  - components
  - bcard
safeRewrite: true
migrationType: component-migration
introducedIn: v1
manualReviewRequired: false
related:
  - v-html-props
confidence: high
---

# v1: BCard Migration

## Summary

Migration notes for BCard from BootstrapVue to BootstrapVueNext.

## Affected APIs

- BCard
- BCardImg
- BCardBody
- BCardHeader
- BCardFooter
- BCardTitle
- BCardText
- BCardSubTitle
- BCardSubtitle

## Breaking Change

Image placement is accomplished by the single `img-placement` prop, which takes the values
`top`, `bottom`, `start`, `end`, or `overlay`. This allows us to deprecate the `imgBottom`,
`imgEnd`, `imgLeft`, `imgRight`, `imgStart`, and `imgTop` props from `BCard`.

<DeprecatedFeature :reason="DeprecationReason.BOOTSTRAP_DEPRECATED" what="`top`, `bottom`, `left`, and `right` props on `BCardImg`" :plural="true">
  Use a single `placement` prop that takes the values `top` or `bottom` instead.
  Note that `end` and `start` placements are not yet fully implemented as Bootstrap 5 does not provide the necessary CSS classes (`card-img-end` and `card-img-start`).
  If these placements are needed, custom CSS will be required.
</DeprecatedFeature>

On `BCard` and `BCardBody`, the `sub-title`, `sub-title-tag` and `sub-title-text-variant` props have been renamed to
`subtitle`, `subtitle-tag` and `subtitle-text-variant`, respectively.

The `BCardSubTitle` component has been renamed to `BCardSubtitle` (lower-case "t"). Its props have been renamed too:

| `BCardSubTitle`          | `BCardSubtitle` |
| ------------------------ | --------------- |
| `sub-title`              | `text`          |
| `sub-title-tag`          | `tag`           |
| `sub-title-text-variant` | `text-variant`  |

<DeprecatedFeature :reason="DeprecationReason.VUE3_BOOTSTRAP5_CHANGES" what="Component-specific variant props (e.g. `footer-bg-variant`)" :plural="true">
  For `BCardBody`, `BCardHeader`, `BCardFooter`, `BCardTitle`, and `BCardText` components, the component name specific
  props are replaced by the generalized props. For example `footer-bg-variant` is replaced by `bg-variant`.
  This is true for all of the `body-*`, `header-*`, and `footer-*` props on these components. Note
  that the specific props are still retained on the main `BCard` component. These renames are simple prop-to-prop mappings.

Similarly the `text-tag` and `title-tag` props have been replaced by `tag` on the `BCardText`
and `BCardTitle` components.
</DeprecatedFeature>

The other props on the header, footer and body components change as follows. `BCard` itself keeps the `header-*`, `footer-*` and `body-*` props.

| Component     | BootstrapVue   | BootstrapVueNext                  |
| ------------- | -------------- | --------------------------------- |
| `BCardHeader` | `header`       | `text`, or the default slot       |
| `BCardHeader` | `header-tag`   | `tag`                             |
| `BCardHeader` | `header-class` | A normal `class` on the component |
| `BCardFooter` | `footer`       | `text`, or the default slot       |
| `BCardFooter` | `footer-tag`   | `tag`                             |
| `BCardFooter` | `footer-class` | A normal `class` on the component |
| `BCardBody`   | `body-tag`     | `tag`                             |
| `BCardBody`   | `body-class`   | A normal `class` on the component |

See the [v-html](/docs/migration-guide/v1/patterns/v-html-props) section for information on deprecation of the `footer-html` and `header-html` props on
`BCard` and the `html` props on `BCardFooter` and `BCardHeader`.

The values `left` and `right` of the `align` prop on `BCard` are now `start` and `end`. `center` is unchanged.

## Migration Notes

- Extracted from the canonical BootstrapVue → BootstrapVueNext migration guide.
- Review related migrations for shared prop, event, and slot changes.

## Safe Automatic Rewrite

Yes. This entry is mostly mechanical and can usually be rewritten automatically when the surrounding code matches the documented patterns.

## Related Migrations

- [v-html-props](/docs/migration-guide/v1/patterns/v-html-props)

<script setup lang="ts">
import {DeprecationReason} from '../../../../types/deprecation'
</script>
