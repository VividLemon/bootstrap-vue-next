---
id: bbutton
title: 'v1: BButton Migration'
description: 'Migration notes for BButton from BootstrapVue to BootstrapVueNext.'
category: components
components:
  - BButton
  - BLink
match:
  - BButton
  - <BButton>
tags:
  - migration
  - components
  - bbutton
safeRewrite: true
migrationType: component-migration
introducedIn: v1
manualReviewRequired: false
related:
  - blink
confidence: high
---

# v1: BButton Migration

## Summary

Migration notes for BButton from BootstrapVue to BootstrapVueNext.

## Affected APIs

- BButton
- BLink

## Breaking Change

<DeprecatedFeature :reason="DeprecationReason.BOOTSTRAP_DEPRECATED" what="`block` prop on `BButton`">
  See our <BLink href="https://bootstrap-vue-next.github.io/bootstrap-vue-next/docs/components/button#block-level-buttons">`BButton` documentation</BLink>
  and <BLink href="https://getbootstrap.com/docs/5.3/components/buttons/#block-buttons">Bootstrap's documentation</BLink> for
  details on creating block-level buttons with utility classes such as `d-grid` or width utilities.
</DeprecatedFeature>

The `append`, `exact`, `exact-path` and `exact-path-active-class` router props are removed from `BButton`, as they are from [BLink](/docs/migration-guide/v1/components/blink).

## Migration Notes

- Extracted from the canonical BootstrapVue → BootstrapVueNext migration guide.

## Safe Automatic Rewrite

Yes. This entry is mostly mechanical and can usually be rewritten automatically when the surrounding code matches the documented patterns.

## Related Migrations

- [blink](/docs/migration-guide/v1/components/blink)

<script setup lang="ts">
import {DeprecationReason} from '../../../../types/deprecation'
</script>
