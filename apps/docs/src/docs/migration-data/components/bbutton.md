---
id: bbutton
title: BButton Migration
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
introducedIn: bootstrap-vue-next
manualReviewRequired: false
confidence: high
---

# BButton Migration

## Summary

Migration notes for BButton from BootstrapVue to BootstrapVueNext.

## Affected APIs

- BButton
- BLink

## Breaking Change

<DeprecatedFeature :reason="DeprecationReason.BOOTSTRAP_DEPRECATED" what="`block` prop on `BButton`">
  See our <BLink :href="withBase('/docs/components/button#block-level-buttons')">`BButton` documentation</BLink>
  and <BLink href="https://getbootstrap.com/docs/5.3/components/buttons/#block-buttons">Bootstrap's documentation</BLink> for
  details on creating block-level buttons with utility classes such as `d-grid` or width utilities.
</DeprecatedFeature>

## Migration Notes

- Extracted from the canonical BootstrapVue → BootstrapVueNext migration guide.
- Bootstrap v6 (no code change): `.btn` is now `display: inline-flex` with `align-items: center`, `justify-content: center` and a `gap` (`--bs-btn-gap`). Icons and text inside a button are spaced by the gap, so spacing utilities you added between them (for example `me-1` on an icon) now add to it: remove them or set `--bs-btn-gap`. Buttons with `w-100` or other block layouts still center their content.
- Bootstrap v6 (no code change): the default button radius is `--bs-radius-5` (0.5rem; v5 used 0.375rem).

## Safe Automatic Rewrite

Yes. This entry is mostly mechanical and can usually be rewritten automatically when the surrounding code matches the documented patterns.

## Related Migrations

- None

<script setup lang="ts">
import { withBase } from 'vitepress'
import {DeprecationReason} from '../../../types/deprecation'
</script>
