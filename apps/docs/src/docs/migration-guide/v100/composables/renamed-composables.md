---
id: v100-renamed-composables
title: 'v100: Renamed composables'
description: 'Composables that shared a name with VueUse or `@nuxtjs/color-mode` are renamed. There are no aliases for the old names.'
category: composables
components: []
match:
  - 'useColorMode'
  - 'useToggle'
  - 'useScrollLock'
tags:
  - migration
  - composables
  - bootstrap-6
safeRewrite: false
migrationType: version-upgrade
introducedIn: v100
manualReviewRequired: true
related:
  - 'v100-use-dialog'
confidence: high
---

# v100: Renamed composables

## Summary

Composables that shared a name with VueUse or `@nuxtjs/color-mode` are renamed. There are no aliases for the old names.

## Changes

| Change                                                               | v1                                                                                          | v100                                                                                                                   | Migration                                                                                   |
| -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| Color mode composable renamed                                        | `useColorMode` from `bootstrap-vue-next` or `bootstrap-vue-next/composables/useColorMode`   | `useBootstrapColorMode` (short alias `useBvColorMode`), subpath `bootstrap-vue-next/composables/useBootstrapColorMode` | Rename                                                                                      |
| Show/hide registry toggle renamed                                    | `useToggle` from `bootstrap-vue-next` or `bootstrap-vue-next/composables/useToggle`         | `useComponentToggle`, subpath `bootstrap-vue-next/composables/useComponentToggle`                                      | Rename                                                                                      |
| Shared scroll lock removed                                           | `useScrollLock` from `bootstrap-vue-next` or `bootstrap-vue-next/composables/useScrollLock` | — (removed). `BDialog` locks page scroll itself (`dialog-open` on `<html>`)                                            | Removed: use VueUse `useScrollLock` (wrap it in `createSharedComposable` to share one lock) |
| Composable option keys (`ComposableType`, Nuxt `composables` option) | `useColorMode`, `useToggle`, `useScrollLock`, `useModal`                                    | `useBootstrapColorMode`, `useBvColorMode`, `useComponentToggle`, `useDialog`; `useScrollLock` removed                  | Rename                                                                                      |
| Nuxt auto-import with `@nuxtjs/color-mode` installed                 | BootstrapVueNext's color mode composable was not auto-imported (name clash)                 | `useBootstrapColorMode` / `useBvColorMode` are auto-imported next to `@nuxtjs/color-mode`'s `useColorMode`             | Behavior: explicit imports can be removed                                                   |

## Related Migrations

- [v100: useModal → useDialog](/docs/migration-guide/v100/composables/use-dialog)
