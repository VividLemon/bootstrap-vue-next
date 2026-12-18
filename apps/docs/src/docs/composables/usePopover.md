---
title: usePopover
description: 'The `usePopover` composable allows you to create and control popovers and tooltips dynamically from anywhere in your application. It provides methods to create, show, hide, and manage both popovers and tooltips programmatically.'
---

## Setup

To use `usePopover`, you need one of the following setup approaches:

### BApp Component (Recommended)

<UseBAppSetup>

<<< FRAGMENT ./demo/OrchestratorSetup.vue

</UseBAppSetup>

### Plugin Setup (Legacy)

Alternatively, you can use the traditional plugin approach.

Note: As of v0.40, there are no separate toast/modal/popover controller plugins. If you stick with plugins, use the single `orchestratorPlugin` (or prefer `BApp`).

<UsePluginAlert />

## Creating Popovers

Popovers and tooltips can be created using the `popover` or `tooltip` methods:

<<< DEMO ./demo/UsePopoverBasic.vue

### Reactivity Within `popover` and `tooltip`

The methods accept reactive properties using `MaybeRef`, allowing dynamic updates to the popover content.

<<< DEMO ./demo/UsePopoverReactive.vue

Pass a `ref` to keep it in step both ways: changing the ref (replacing its value or editing it in
place) updates the popover, and `controller.set()` writes back into it. A plain object is read as
passed, without being made reactive. A `reactive()` object is read until the first change made from
inside (`controller.set()`, the popover closing), which replaces the value the composable reads; after
that, changes to the `reactive()` object are no longer picked up, so prefer a `ref`.

### Advanced Creation

For more control, pass a second argument (read once): `component` renders a custom component, and `slots` defines slot content. It also takes `resolveOnHide`. A custom `component` must render a `BPopover` or `BTooltip`: the controller shows and hides the first show/hide component it renders.

<<< DEMO ./demo/UsePopoverAdvanced.vue

### Return Value

The `popover` and `tooltip` methods return a controller object with instance methods:

- `show: () => Promise<BvTriggerableEvent & AsyncDisposable>`
- `hide: (trigger?: string) => void`
- `toggle: () => void`
- `get: () => PopoverOrchestratorParam | undefined`
- `set: (props: Partial<PopoverOrchestratorParam>) => void`
- `destroy: () => Promise<void>`

### Finding popovers and tooltips

The orchestrator's store is not part of the API. To read the popovers and tooltips made through
the composable, use:

- `get: (id: ControllerKey) => PopoverHandle | null`
- `list: () => PopoverHandle[]`: every popover, then every tooltip, not destroyed yet. Reactive when
  called in an effect

A `PopoverHandle` is a read-only view: `{ id, tooltip, props, show(), hide(trigger?) }`, where
`tooltip` is `true` for an item made with `tooltip()`. Change an item with its controller's
`set()`.

### Lifecycle

By default, the popover is destroyed when the current scope is exited. You can manually destroy it using the `destroy` method.

<<< FRAGMENT ./demo/UsePopoverLifecycleManual.ts#snippet{ts}

Alternatively, use `await using` in TypeScript 5.2+ to automatically destroy the popover when the scope is exited.

<<< FRAGMENT ./demo/UsePopoverLifecycleAwaitUsing.ts#snippet{ts}

<script setup lang="ts">
import UsePluginAlert from '../../components/UsePluginAlert.vue'
import PageHeader from '../../components/PageHeader.vue'

</script>
