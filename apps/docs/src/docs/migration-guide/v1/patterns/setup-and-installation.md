---
id: setup
title: 'v1: Setup and Installation Migration'
description: 'How to replace the BootstrapVue packages, plugin, styles, configuration and type names with their BootstrapVueNext versions.'
category: patterns
components:
  - BApp
  - BOrchestrator
  - createBootstrap
  - BootstrapVueNextResolver
match:
  - Vue.use(BootstrapVue
  - IconsPlugin
  - BootstrapVueIcons
  - BVConfigPlugin
  - bootstrap-vue/dist/bootstrap-vue.css
  - bootstrap-vue/src/index.scss
  - bootstrap-vue/nuxt
  - $bvModal
  - $bvToast
  - BvTableFieldArray
tags:
  - migration
  - setup
  - installation
  - typescript
safeRewrite: false
migrationType: pattern-migration
introducedIn: v1
manualReviewRequired: true
related:
  - component-aliases
  - bmodal
  - btoast
confidence: high
---

# v1: Setup and Installation Migration

## Summary

How to replace the BootstrapVue packages, plugin, styles, configuration and type names with their BootstrapVueNext versions.

## Affected APIs

- BApp
- BOrchestrator
- createBootstrap
- BootstrapVueNextResolver

## Breaking Change

### Packages

- Replace `bootstrap-vue` with `bootstrap-vue-next`.
- Update `bootstrap` to `^5.3.0` and `vue` to `^3.5.13`.
- Remove `popper.js`, `portal-vue` and `vue-functional-data-merge` if only BootstrapVue used them.
- In Nuxt, replace `bootstrap-vue/nuxt` with [`@bootstrap-vue-next/nuxt`](https://bootstrap-vue-next.github.io/bootstrap-vue-next/docs/nuxt). It needs Nuxt 3 or later.

`vue-router` and `@internationalized/date` are optional. Install them only if you use router links or the date and time components.

### Styles

| BootstrapVue                           | BootstrapVueNext                                 |
| -------------------------------------- | ------------------------------------------------ |
| `bootstrap-vue/dist/bootstrap-vue.css` | `bootstrap-vue-next/dist/bootstrap-vue-next.css` |
| `bootstrap-vue/src/index.scss`         | `bootstrap-vue-next/src/styles/styles.scss`      |

Of BootstrapVue's own `$b-*` Sass variables, only `$b-avatar-*` and `$b-table-sort-icon-*` remain. The dark sort icon variables now end in
`-dark`, for example `$b-table-sort-icon-bg-ascending-dark`. The other variables have no replacement.

### App setup

::: warning Required
You need either the `BApp` component or the `createBootstrap` plugin. Without one, modals, toasts and popovers created from code,
`v-b-toggle` and right-to-left support do not work.
:::

**Before (BootstrapVue):**

```js
// main.js
import Vue from 'vue'
import { BootstrapVue } from 'bootstrap-vue'
import 'bootstrap/dist/css/bootstrap.css'
import 'bootstrap-vue/dist/bootstrap-vue.css'
import App from './App.vue'

Vue.use(BootstrapVue)
new Vue({ render: (h) => h(App) }).$mount('#app')
```

**After (BootstrapVueNext):**

```ts
// main.ts
import { createApp } from 'vue'
import 'bootstrap/dist/css/bootstrap.css'
import 'bootstrap-vue-next/dist/bootstrap-vue-next.css'
import App from './App.vue'

createApp(App).mount('#app')
```

```vue
<!-- App.vue -->
<template>
  <BApp>
    <RouterView />
  </BApp>
</template>

<script setup lang="ts">
import { BApp } from 'bootstrap-vue-next'
</script>
```

If you use the plugin instead of `BApp`, add one `<BOrchestrator />` to your root component. The plugin does not render it for you.
Without it, `useModal().create()` and `usePopover().create()` throw an error, and toasts from `useToast()` do not show.

```ts
// main.ts
import { createApp } from 'vue'
import { createBootstrap } from 'bootstrap-vue-next/plugins/createBootstrap'
import App from './App.vue'

createApp(App).use(createBootstrap()).mount('#app')
```

```vue
<!-- App.vue -->
<template>
  <BOrchestrator />
  <RouterView />
</template>

<script setup lang="ts">
import { BOrchestrator } from 'bootstrap-vue-next'
</script>
```

### `$bvModal` and `$bvToast`

Use the `useModal` and `useToast` composables. Call them in the `setup` of a component inside `<BApp>`, not in the component that renders `<BApp>`.
See [BModal](/docs/migration-guide/v1/components/bmodal) and [BToast](/docs/migration-guide/v1/components/btoast) for each method.

### Component registration

`Vue.use(BootstrapVue)` registered every component and directive. BootstrapVueNext does not. Import each one where you use it, or let
`unplugin-vue-components` do it with the [`BootstrapVueNextResolver`](/docs#automatic-registering-of-components). The resolver can also keep your
old [alias tags](/docs/migration-guide/v1/patterns/component-aliases) working.

The plugins for single components and directives, such as `ModalPlugin`, `BVToastPlugin` and `VBTogglePlugin`, are gone. There is nothing to `app.use()` per component.

### Configuration

Default prop values move from the second argument of `Vue.use` to the `defaults` prop of `BApp`:

```js
// BootstrapVue
Vue.use(BootstrapVue, { BButton: { variant: 'primary' } })
```

```vue-html
<!-- BootstrapVueNext -->
<BApp :defaults="{BButton: {variant: 'primary'}}">
  <RouterView />
</BApp>
```

With the plugin, use `createBootstrap({components: {BButton: {variant: 'primary'}}})`. The special key `global` sets a prop on every component that has it.

The `breakpoints` option has no replacement.

### Icons

`IconsPlugin`, `BootstrapVueIcons`, `BIcon`, `BIconstack` and the `<b-icon-*>` components are not included. See [Icons](https://bootstrap-vue-next.github.io/bootstrap-vue-next/docs/icons).

### TypeScript names

| `bootstrap-vue`                     | `bootstrap-vue-next`                  |
| ----------------------------------- | ------------------------------------- |
| `BvTableField`, `BvTableFieldArray` | `TableField<T>`, `TableFieldRaw<T>[]` |
| `BvTableCtxObject`                  | `BTableProviderContext`               |
| `BvTableProviderCallback`           | `BTableProvider<T>`                   |
| `BvTableFormatterCallback`          | `TableFieldFormatter<T>`              |
| `BvTableSortCompareCallback`        | `TableField<T>['sortCompare']`        |
| `BvTableFilterCallback`             | `BTableFilterFunction<T>`             |
| `BvTableVariant`                    | `ColorVariant` (it has no `active`)   |
| `BvModalEvent`                      | `BvTriggerableEvent`                  |
| `BvEvent`                           | `BvEvent`                             |
| `BvMsgBoxOptions`                   | `ModalOrchestratorCreateParam`        |
| `BvToastOptions`                    | `ToastOrchestratorCreateParam`        |

These are the closest types, not copies. Several of them have different fields or function arguments.

## Migration Notes

- Checked against BootstrapVue 2.23.1 and BootstrapVueNext 1.5.1.

## Safe Automatic Rewrite

No. This entry includes behavioral or structural changes and should be reviewed manually before applying automated transforms.

## Related Migrations

- [component-aliases](/docs/migration-guide/v1/patterns/component-aliases)
- [bmodal](/docs/migration-guide/v1/components/bmodal)
- [btoast](/docs/migration-guide/v1/components/btoast)
