---
id: v100-v-b-modal
title: 'v100: v-b-modal'
description: '`v-b-modal` is removed. Use `useComponentToggle`.'
category: directives
components:
  - 'BModal'
match:
  - 'v-b-modal'
  - 'vBModal'
tags:
  - migration
  - directives
  - bootstrap-6
safeRewrite: false
migrationType: version-upgrade
introducedIn: v100
manualReviewRequired: true
related:
  - 'v100-v-b-toggle'
  - 'v100-bmodal'
confidence: high
---

# v100: v-b-modal

## Summary

`v-b-modal` is removed. Use `useComponentToggle`.

## Changes

| Change                                                                                          | v1                                                                                       | v100                                                                                                                                 | Migration                                                                                       |
| ----------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------- |
| Directive removed                                                                               | `v-b-modal` / `vBModal` (`bootstrap-vue-next/directives/BModal`, an alias of `vBToggle`) | — (removed): `useComponentToggle('id')` with its `props` bound on the trigger; `v-b-toggle` was the replacement untilremoved it too) | Rewrite: `v-b-modal.my-modal` → `const t = useComponentToggle('my-modal')` + `v-bind="t.props"` |
| Directive option keys (`DirectiveType`, Nuxt `directives` option, `directivesWithExternalPath`) | `vBModal`                                                                                | — (removed)                                                                                                                          | Removed                                                                                         |

## Related Migrations

- [v100: v-b-toggle](/docs/migration-guide/v100/directives/v-b-toggle)
- [v100: BModal → BDialog](/docs/migration-guide/v100/components/bmodal)
