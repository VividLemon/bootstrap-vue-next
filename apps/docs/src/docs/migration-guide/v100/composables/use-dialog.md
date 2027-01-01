---
id: v100-use-dialog
title: 'v100: useModal → useDialog'
description: '`useModal` is replaced by `useDialog`.'
category: composables
components:
  - 'BModal'
match:
  - 'useModal'
tags:
  - migration
  - composables
  - bootstrap-6
safeRewrite: false
migrationType: version-upgrade
introducedIn: v100
manualReviewRequired: true
related:
  - 'v100-bmodal'
  - 'v100-orchestrators'
confidence: high
---

# v100: useModal → useDialog

## Summary

`useModal` is replaced by `useDialog`.

## Changes

| Change                                   | v1                                                                                                                     | v100                                                                                                                                                                        | Migration                                                                                                                       |
| ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Composable renamed                       | `useModal` from `bootstrap-vue-next` or `bootstrap-vue-next/composables/useModal`                                      | `useDialog`, subpath `bootstrap-vue-next/composables/useDialog`                                                                                                             | Rename                                                                                                                          |
| Return value                             | `{show, hide, hideAll, get, current, create, store, _isOrchestratorInstalled}`                                         | `{create, show, hide, hideAll, get, current}`                                                                                                                               | Manual: read the store through `useOrchestratorRegistry().store`                                                                |
| `show()` result                          | `BvTriggerableEvent` (`trigger`, `ok`, `eventType`, `defaultPrevented`, ...) + `Symbol.asyncDispose`                   | plain `DialogResult` `{trigger, ok, value?}` + `Symbol.asyncDispose`; `value` from `ok(value)`, `hide(trigger, value)` or a `<form method="dialog">` submitter              | Rewrite: `result.trigger` / `result.ok` are unchanged; code reading other event fields must change                              |
| Prevented show                           | `show()` resolved with the `show-prevented` event (`eventType === 'show-prevented'`)                                   | resolves `{trigger: 'show-prevented', ok: null}`                                                                                                                            | Rewrite: `result.eventType === 'show-prevented'` → `result.trigger === 'show-prevented'`                                        |
| `create()` before an orchestrator mounts | threw `BApp component must be mounted to use the modal controller`                                                     | no throw: a dev warning is logged once in total, and the dialog renders once a `BOrchestrator` (or `BApp`) mounts                                                           | Behavior: remove `try` / `catch` around early `create()` calls                                                                  |
| `create()` options                       | `create({...props, options: {resolveOnHide}})`                                                                         | `create(props, {resolveOnHide})`; `controller.show({resolveOnHide})` overrides it per show. A key named `options` in the first argument is now an ordinary prop             | Rewrite                                                                                                                         |
| `create()` `component` / `slots`         | `create({...props, component, slots})`                                                                                 | `create(props, {component, slots})`, read once. A key named `component` or `slots` in the first argument is now an ordinary prop. `markRaw` around them is no longer needed | Rewrite: move both keys into the second argument; manual review where code swapped them through a ref first argument or `set()` |
| `get(id)`                                | `{modal, show(), hide(trigger?)}`; `modal` was the store item or the component instance                                | `{id, show(), hide(trigger?, value?)}` or `null`                                                                                                                            | Manual                                                                                                                          |
| `current()`                              | `{modal (computed BModal proxy), show(), hide(trigger?)}`, found by walking the component tree when called             | `{id, show(), hide(trigger?, value?)}` of the nearest `BDialog` around the component that called `useDialog()`, or `null`                                                   | Manual                                                                                                                          |
| `hideAll()` order                        | open dialogs in the order they opened                                                                                  | topmost first                                                                                                                                                               | Behavior                                                                                                                        |
| `show()` / `hide()` without an id        | acted on the last dialog in the stack                                                                                  | act on the topmost open dialog (unchanged in practice)                                                                                                                      | Behavior                                                                                                                        |
| Types                                    | `ModalOrchestratorCreateParamBase`, `ModalOrchestratorCreateParam`, `ModalOrchestratorArrayValue`, `OrchestratedModal` | `DialogOrchestratorCreateParamBase`, `DialogOrchestratorCreateParam`, `DialogOrchestratorArrayValue`, `OrchestratedDialog`; new `DialogResult`                              | Rename                                                                                                                          |

## Related Migrations

- [v100: BModal → BDialog](/docs/migration-guide/v100/components/bmodal)
- [v100: useDialog, useToast and usePopover](/docs/migration-guide/v100/composables/orchestrators)
