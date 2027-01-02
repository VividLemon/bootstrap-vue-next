---
id: bavatar
title: 'v1: BAvatar Migration'
description: 'Migration notes for BAvatar from BootstrapVue to BootstrapVueNext.'
category: components
components:
  - BAvatar
  - BLink
match:
  - BAvatar
  - .svg
  - badge-placement
  - badge-top
  - badge-left
  - badge-offset
  - <BAvatar>
tags:
  - migration
  - components
  - bavatar
safeRewrite: true
migrationType: component-migration
introducedIn: v1
manualReviewRequired: true
related:
  - rounded-radius-element
  - blink
confidence: high
---

# v1: BAvatar Migration

## Summary

Migration notes for BAvatar from BootstrapVue to BootstrapVueNext.

## Affected APIs

- BAvatar
- BLink

## Breaking Change

<DeprecatedFeature :reason="DeprecationReason.MODERN_ALTERNATIVE" what="Icon support on `BAvatar`">
  Icons can be implemented using the default slot with either <BLink href="https://bootstrap-vue-next.github.io/bootstrap-vue-next/docs/icons">unplugin-icons</BLink>
  or by embedding an `.svg`. See the <BLink href="https://bootstrap-vue-next.github.io/bootstrap-vue-next/docs/icons">Icons</BLink> guide for the recommended approach.
</DeprecatedFeature>

<<< FRAGMENT ../snippets/AvatarIcon.vue#template{vue-html}

### Badge Positioning

Badge positioning has changed to using a single property `badge-placement` and our
[`CombinedPlacement` utility](https://bootstrap-vue-next.github.io/bootstrap-vue-next/docs/types#combinedplacement) rather than individual properties.

| BootstrapVue                 | BootstrapVueNext                         |
| ---------------------------- | ---------------------------------------- |
| (default)                    | `badge-placement="bottom-end"` (default) |
| `badge-top`                  | `badge-placement="top-end"`              |
| `badge-left`                 | `badge-placement="bottom-start"`         |
| `badge-top` and `badge-left` | `badge-placement="top-start"`            |

This mapping is straightforward and is a good candidate for codemod-style replacement.

<DeprecatedFeature :reason="DeprecationReason.INSUFFICIENT_DEMAND" what="`badge-offset`">
  This property is <BLink href="https://github.com/bootstrap-vue-next/bootstrap-vue-next/pull/2692">significantly more complex</BLink> to implement in BootstrapVueNext (due to Bootstrap 5.0's implementation).
</DeprecatedFeature>

### Rounding Sides

See the [Rounding](/docs/migration-guide/v1/props/rounded-radius-element) section. The directional rounding changes are also straightforward to map automatically.

### Link props

The `append`, `exact`, `exact-path` and `exact-path-active-class` router props are removed from `BAvatar`, as they are from [BLink](/docs/migration-guide/v1/components/blink).

## Migration Notes

- Extracted from the canonical BootstrapVue → BootstrapVueNext migration guide.
- Review related migrations for shared prop, event, and slot changes.

## Safe Automatic Rewrite

Yes. This entry is mostly mechanical, but review the result when surrounding behavior or adjacent props may affect the final markup.

## Related Migrations

- [blink](/docs/migration-guide/v1/components/blink)
- [rounded-radius-element](/docs/migration-guide/v1/props/rounded-radius-element)

<script setup lang="ts">
import {DeprecationReason} from '../../../../types/deprecation'
</script>
