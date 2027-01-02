---
id: bcollapse
title: 'v1: BCollapse Migration'
description: 'Migration notes for BCollapse from BootstrapVue to BootstrapVueNext.'
category: components
components:
  - BCollapse
  - BAccordion
  - BLink
match:
  - BCollapse
  - BootstrapVue
  - Bootstrap4
  - BootstrapVueNext
  - Bootstrap5
  - BAccordion
  - $root
  - 'bv::collapse::state'
  - 'bv::toggle::collapse'
  - <BCollapse>
tags:
  - migration
  - components
  - bcollapse
safeRewrite: true
migrationType: component-migration
introducedIn: v1
manualReviewRequired: true
related:
  - show-hide
  - v-b-toggle
confidence: high
---

# v1: BCollapse Migration

## Summary

Migration notes for BCollapse from BootstrapVue to BootstrapVueNext.

## Affected APIs

- BCollapse
- BAccordion
- BLink

## Breaking Change

<DeprecatedFeature :reason="DeprecationReason.BOOTSTRAP_DEPRECATED" what="`accordion` prop on `BCollapse`">
  In `BootstrapVue`/`Bootstrap4`, accordions are implemented via `BCollapse`.
  In `BootstrapVueNext`/`Bootstrap5` accordions are first class citizens, so please use the
  <BLink href="https://bootstrap-vue-next.github.io/bootstrap-vue-next/docs/components/accordion">`BAccordion`</BLink> component instead.
</DeprecatedFeature>

The prop `toggle` has replaced the prop `appear` with slightly different semantics. In order to create a
collapse that is closed and transitions to open on the initial mount, set `visible` to false and `toggle` to true.

The `close` function in the default slot scope has been replaced by `hide` for consistency with the other props and
events on this component. `visible` is unchanged, and the scope now also has `show`, `toggle`, `active` and `id`.

`$root` instance events `bv::collapse::state` and `bv::toggle::collapse` are deprecated. See [v-b-toggle](/docs/migration-guide/v1/directives/v-b-toggle) for replacements.

See [Show and Hide](/docs/migration-guide/v1/patterns/show-hide) shared properties.

## Migration Notes

- Extracted from the canonical BootstrapVue → BootstrapVueNext migration guide.
- Review related migrations for shared prop, event, and slot changes.

## Safe Automatic Rewrite

Yes. This entry is mostly mechanical, but review the result when surrounding behavior or adjacent props may affect the final markup.

## Related Migrations

- [v-b-toggle](/docs/migration-guide/v1/directives/v-b-toggle)
- [show-hide](/docs/migration-guide/v1/patterns/show-hide)

<script setup lang="ts">
import {DeprecationReason} from '../../../../types/deprecation'
</script>
