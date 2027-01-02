---
id: v100-bapp
title: 'v100: BApp'
description: 'What changes for `BApp` and `BOrchestrator`.'
category: components
components:
  - 'BApp'
  - 'BOrchestrator'
match:
  - 'BApp'
  - 'BOrchestrator'
tags:
  - migration
  - components
  - bootstrap-6
safeRewrite: false
migrationType: version-upgrade
introducedIn: v100
manualReviewRequired: true
related:
  - 'v100-orchestrators'
confidence: high
---

# v100: BApp

## Summary

What changes for `BApp` and `BOrchestrator`.

## Changes

| Change                                                                                               | v1                                                                                                                                  | v100                                                                                                                                                                | Migration                                                                                                  |
| ---------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Object-prop defaults are not deep-merged                                                             | — (no object color props in v1)                                                                                                     | a `defaults` object prop (e.g. `color`, `close`) is replaced as a whole when the prop is passed; built-in component defaults still merge per key                    | Behavior                                                                                                   |
| `BOrchestrator` (and `BApp`'s orchestrator) dialog filter prop                                       | `noModals`                                                                                                                          | `noDialogs`                                                                                                                                                         | Rename                                                                                                     |
| Orchestrator markup                                                                                  | every orchestrated item wrapped in a `<span>` inside a `<TransitionGroup>`                                                          | dialogs, popovers and tooltips render without `<span>` or `<TransitionGroup>` (they animate themselves); toasts keep `<TransitionGroup name="b-list">` and `<span>` | Behavior: update CSS / tests targeting the wrapper `span`                                                  |
| Orchestrator store group                                                                             | `store.value.modal` (`useOrchestratorRegistry().store`, items passed to `BOrchestrator` `filter`)                                   | `store.value.dialog`                                                                                                                                                | Rename                                                                                                     |
| Store items                                                                                          | `item.options` (the `options` passed in `create()`)                                                                                 | — (removed): options are the second argument of `create()` and are not stored                                                                                       | Removed                                                                                                    |
| `rtl` prop removed                                                                                   | `<BApp :rtl="{rtlInitial: true, localeInitial: 'ar'}">`                                                                             | — (removed); `<html dir="rtl" lang="ar">` plus `:defaults="{BFormRating: {locale: 'ar'}, BFormSpinbutton: {locale: 'ar'}}"`                                         | Manual: see [Global](/docs/migration-guide/v100/patterns/global)                                           |
| Default slot no longer receives `BApp`'s attributes                                                  | `<BApp class="app" #default="attrs"><main v-bind="attrs">` (the flat, untyped `$attrs`); without a scope they were dropped silently | — (removed): the scope is empty, and Vue warns in development about attributes and listeners on `<BApp>`                                                            | Rewrite: set them on the element inside, `<BApp><main class="app">`                                        |
| Type of the component defaults (`BApp` `defaults` / `mergeDefaults`, `createBootstrap` `components`) | `Partial<BvnComponentProps>`: each component took its full props type                                                               | `BvnComponentDefaults`: each component takes any subset of its props                                                                                                | Behavior: types only; in your own annotations (e.g. a `mergeDefaults` function) use `BvnComponentDefaults` |

## Related Migrations

- [v100: useDialog, useToast and usePopover](/docs/migration-guide/v100/composables/orchestrators)
