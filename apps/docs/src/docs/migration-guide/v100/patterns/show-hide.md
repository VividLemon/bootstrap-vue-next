---
id: v100-show-hide
title: 'v100: Show and hide'
description: 'Components that show and hide no longer use the Vue `<Transition>` component. CSS runs the motion, and the events and promises have clearer timing.'
category: patterns
components:
  - 'BCollapse'
  - 'BAlert'
  - 'BToast'
  - 'BModal'
  - 'BOffcanvas'
  - 'BPopover'
  - 'BTooltip'
  - 'BDropdown'
  - 'BOverlay'
match:
  - 'trans-props'
  - 'no-fade'
  - 'no-animation'
  - 'bv-toggle'
tags:
  - migration
  - patterns
  - bootstrap-6
safeRewrite: false
migrationType: version-upgrade
introducedIn: v100
manualReviewRequired: true
related:
  - 'v100-global'
confidence: high
---

# v100: Show and hide

## Summary

Components that show and hide no longer use the Vue `<Transition>` component. CSS runs the motion, and the events and promises have clearer timing.

## Changes

| Change                                                                             | v1                                                                                       | v100                                                                                                                          | Migration                                                                                                                  |
| ---------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Transition opt-out props merged                                                    | `noFade`, `noAnimation` (both accepted via `ShowHideProps`)                              | `noTransition`                                                                                                                | Rename                                                                                                                     |
| Custom Vue transition props removed                                                | `transProps`                                                                             | — (removed)                                                                                                                   | Removed: style motion with CSS (`--bs-<component>-transition-*` tokens, rules on `.show`) or the `transition-none` utility |
| `ShowHideProps` type                                                               | `{noAnimation?, noFade?, transProps?: TransitionProps, ...}`                             | `{noTransition?, ...}`                                                                                                        | Rename                                                                                                                     |
| `BTransitionProps` type                                                            | `{appear?, mode?, noFade?, transProps?}`                                                 | `{appear?, mode?, noTransition?}`                                                                                             | Rename                                                                                                                     |
| Trigger state classes removed (`v-b-toggle`, `v-b-modal` and `useToggle` triggers) | `.collapsed` / `.not-collapsed` toggled on the trigger                                   | only `aria-expanded` is set                                                                                                   | Behavior: restyle on `[aria-expanded="false"]` / `[aria-expanded="true"]`                                                  |
| No Vue `<Transition>`                                                              | `<Transition>` enter/leave hooks, `.fade` / `.showing` enter classes                     | state class (`.show`) toggled on the element; CSS owns the motion; `{component}-instant` (or `transition-none`) while instant | Behavior                                                                                                                   |
| `shown` / `hidden` timing                                                          | emitted from `<Transition>` `after-enter` / `after-leave` (`shown` a frame + tick later) | emitted when the element's own CSS transition ends; an interrupted (replaced) transition never emits its `shown` / `hidden`   | Behavior                                                                                                                   |
| `shown` / `hidden` when the page is not rendering                                  | could stall until the tab rendered again                                                 | wait is bounded: fires at remaining duration + 100 ms                                                                         | Behavior                                                                                                                   |
| `update:modelValue` on show                                                        | written on `nextTick` after a `requestAnimationFrame`                                    | written synchronously when the state class flips (state first, then `update:modelValue`)                                      | Behavior                                                                                                                   |
| `await show()` vs `shown`                                                          | promise resolved before `shown` was emitted (code after `await show()` ran first)        | promise resolved, then `shown` emitted synchronously, so code after `await show()` runs after `shown` listeners               | Behavior                                                                                                                   |
| `hide()` while a show is in progress                                               | the show's promise was shared and resolved with the hide trigger                         | `show()` promise resolves `false` (replaced); `hide()` has its own promise                                                    | Behavior                                                                                                                   |
| `show()` while a hide is in progress                                               | hide promise could stay pending                                                          | hide promise resolves `false`; the transition reverses from where it is                                                       | Behavior                                                                                                                   |
| `show(true)` when the component unmounts                                           | resolves `false`                                                                         | resolves `'dispose'`                                                                                                          | Behavior                                                                                                                   |
| `show(true)` while already shown                                                   | resolves `true` at once                                                                  | stays pending and resolves with the trigger of the next hide                                                                  | Behavior                                                                                                                   |
| `show()` / `hide()` / `toggle()` after unmount                                     | emitted events on the unmounted component                                                | resolve `false`, no events                                                                                                    | Behavior                                                                                                                   |
| `toggle` listener that calls `show()` / `hide()`                                   | toggle still ran afterwards (e.g. `@toggle="hide()"` hid, then reversed)                 | the listener's request replaces the toggle; `toggle()` returns its result                                                     | Behavior                                                                                                                   |
| Trigger `aria-expanded` source                                                     | followed `modelValue`                                                                    | follows the state class (`visible`), so it flips after any `delay`, not on the model write                                    | Behavior                                                                                                                   |
| `bv-toggle` DOM event on the component element                                     | `el.dispatchEvent(new Event('bv-toggle'))` toggled the model                             | not handled                                                                                                                   | Removed: call `toggle()` / `useComponentToggle(id).toggle()`                                                               |

## Related Migrations

- [v100: Changes across components](/docs/migration-guide/v100/patterns/global)
