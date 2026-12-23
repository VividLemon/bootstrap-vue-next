# Connecting `BFormDatalist` to its input without a hand-written id

Investigation H4 (follows decision D8: `id` does not become required). Checked on `bootstrap-v6` at `378ec1035`, 2026-12-23. No library code was changed.

## Recommendation

Add one optional slot to `BFormDatalist`, `#input`, that hands the generated id to the input. Add a development warning for a datalist that has neither an `id` nor that slot.

```vue
<BFormDatalist :options="fruits">
  <template #input="{ props }">
    <BFormInput v-model="fruit" v-bind="props" />
  </template>
</BFormDatalist>
```

`props` is `{ list: string }`. This is the pattern `BPopover` `#activator="{ props }"` and `BFormField` `#default="{ props }"` already use. Code that passes `id` and `list` by hand keeps working.

## The problem today

```vue
<BFormInput v-model="fruit" />
<BFormDatalist :options="fruits" />
```

This renders `<input>` with no `list` and `<datalist id="BootstrapVueNext__ID__v-2__datalist___">`. In Chromium the input's DOM property `input.list` is `null` and its accessibility role is `textbox`. With matching ids, `input.list` is the datalist and the role is `combobox`. Nothing warns.

BootstrapVue 2 declared the datalist's `id` as a required prop, so Vue warned when it was missing. BootstrapVueNext generates an id instead, which hides the mistake.

## How the pieces work together

| Component       | What it does about the datalist                                                                                                                             |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `BFormDatalist` | Typed wrapper around `BFormDatalistBase`, which renders `<datalist :id>` with `useId(() => props.id, 'datalist')`. The id is not in a slot scope or exposed |
| `BFormInput`    | Renders the `list` prop as the attribute, except for `type="password"`. Has no slots; its root is the `<input>`. `caret` only adds a class                  |
| `BFormField`    | Generates the control id and passes `{id, 'aria-describedby'}` as `props` to its default slot. Knows nothing about datalists                                |
| `BFormAdorn`    | Provides a flag that makes the input a borderless `.form-ghost`. No ids. A datalist can sit inside it                                                       |
| `BInputGroup`   | Provides a flag; the datalist then adds `.input-group-ignore` so it doesn't affect the joined corners                                                       |
| `BFormRange`    | The one component that already solves this: `ticks` renders its own `<datalist>` and sets `list` to an id derived from the input's id                       |

All four docs demos write the ids by hand:

- `FormDataHelper.vue`, `DatalistTypeSafeBasic.vue` and `TypeSafeDatalist.vue`: `BFormInput list` + `BFormDatalist id`.
- `FormInputDatalist.vue`: `BFormInput list` + a native `<datalist id>`.

The four playground examples (`TForm.vue`) do the same. `form-input.md` explains the id for a native `<datalist>`; `form.md` never says that `BFormDatalist` needs one.

## Options

### A. `#input` slot on `BFormDatalist` (recommended)

```vue
<BFormField label="Fruit">
  <template #default="{ props: field }">
    <BFormDatalist :options="fruits">
      <template #input="{ props: datalist }">
        <BFormInput v-model="fruit" v-bind="{ ...field, ...datalist }" />
      </template>
    </BFormDatalist>
  </template>
</BFormField>
```

The slot renders before the `<datalist>`, with no wrapper element, so both stay direct children of the field, input group or adorn. An explicit `id` on the datalist is what the slot hands out.

### B. Datalist nested in `BFormInput`

```vue
<BFormInput v-model="fruit">
  <BFormDatalist :options="fruits" />
</BFormInput>
```

The shortest version that keeps `BFormDatalist`. The input provides the id and the datalist injects it.

The cost is in `BFormInput`. An `<input>` can't have children, so the datalist becomes a second root element. In the prototype, `class` and directives such as `v-b-tooltip` stopped reaching the input, **even when no datalist was passed**, because Vue treats the component as having several roots. Avoiding that takes two root branches (`v-if` / `v-else`) or an inner base component, and directives would still fail on inputs that do have a datalist. An `id` on the nested datalist could also disagree with the input.

### C. `options` prop on `BFormInput`

```vue
<BFormInput v-model="fruit" :options="fruits" />
```

The least to write, and close to `BFormRange` `ticks`. But `BFormInput` would also need `fields`, the generic option types, and the `option` / `first` slots, which duplicates `BFormDatalist`. It has the same second-root problem as B.

### D. Connection through a shared parent (`BFormField`)

```vue
<BFormField label="Fruit">
  <template #default="{ props }">
    <BFormInput v-model="fruit" v-bind="props" />
    <BFormDatalist :options="fruits" />
  </template>
</BFormField>
```

No extra code for the user, but it only works inside `BFormField`, so the silent failure stays everywhere else. On the server the input renders before the datalist registers, so either the `list` is missing from the HTML or every input in a field gets a `list`, usually pointing at nothing. Two inputs in one field are ambiguous.

### E. Read the generated id from a template ref

```vue
<BFormInput v-model="fruit" :list="datalist?.id" />
<BFormDatalist ref="datalist" :options="fruits" />
```

Needs `id` in `defineExpose`. It works after mounting; the server HTML has no `list`. It is longer than F and does less.

### F. No API: document Vue's `useId()`

```vue
<script setup lang="ts">
import { useId } from 'vue'
const listId = useId()
</script>

<template>
  <BFormInput v-model="fruit" :list="listId" />
  <BFormDatalist :id="listId" :options="fruits" />
</template>
```

Works today; our minimum Vue (3.5.13) has `useId`. It is the right answer when the input and the datalist are far apart. It doesn't fix the silent failure.

### G. Only a development warning

```text
[BootstrapVueNext:BFormDatalist] No `id`, so no input can use these options. ...
```

Ends the silence, but still asks for an id. Useful together with A.

## Comparison

| Option               | Server HTML and hydration    | Native `<input>`      | Several inputs, one datalist | API size                     | Breaks 1.x users                                          |
| -------------------- | ---------------------------- | --------------------- | ---------------------------- | ---------------------------- | --------------------------------------------------------- |
| **A. `#input` slot** | Same id on both sides        | Yes, `v-bind="props"` | Yes, all inside the slot     | 1 slot                       | Almost no: see "Side effect"                              |
| B. nested            | Same id on both sides        | No                    | No, needs ids                | 1 slot + 1 injection key     | Risk: `class`, directives and `$el` on every `BFormInput` |
| C. `options` prop    | Not prototyped; as B         | No                    | No, needs ids                | 2 props, 2 slots, generics   | Same risk as B                                            |
| D. shared parent     | `list` missing or dangling   | No                    | Ambiguous                    | Injection key + registration | No                                                        |
| E. template ref      | `list` missing until mounted | Yes                   | Yes                          | 1 exposed value              | No                                                        |
| F. `useId()`         | Same id on both sides        | Yes                   | Yes                          | None                         | No                                                        |
| G. warning           | No effect                    | No effect             | No effect                    | None                         | No, new console message only                              |

Generated ids match between server and client only under Vue's normal `useId` conditions: the same component tree on both sides, and a distinct `app.config.idPrefix` when a page has several apps.

## Details of A

- **Side effect.** `BFormDatalistBase` gets two root nodes, so it needs `inheritAttrs: false` and `v-bind="$attrs"` on the `<datalist>`. `ref.value.$el` on a `BFormDatalist` then no longer is the `<datalist>`. Someone may use `$el.id` as a workaround today. Two root branches keep `$el` for datalists without the slot; otherwise this needs a row in the breaking changes file.
- **Warning.** Warn once at setup, through the existing `utils/console.ts` helper, when there is no `id` (after `createBootstrap` defaults) and no `#input` slot. It can't detect an `id` whose input forgot `list`.
- **Types.** `BFormDatalistSlots.input?: (scope: { props: { list: string } }) => any`, with a named type for `props`, and the slot forwarded by the typed wrapper.
- **`type="password"`.** `BFormInput` keeps dropping `list`, as today.
- **Docs.** `form.data.ts` (slot), `form.md` and `form-input.md`; switch `FormDataHelper.vue` to the slot and keep one `id` + `list` demo with `useId()`.
- **Order.** Another session is changing the `option` slot scope in the same two files, so this should start after that PR merges.
- **Migration.** Nothing to rewrite.

## Other Vue libraries

I searched the published npm packages for `datalist`. None of these has a datalist component or connects one for the user:

- No mention at all: Vuetify 4.4.2, Quasar 2.37.0, PrimeVue 5.0.6, Nuxt UI 4.13.3, FormKit inputs 2.10.0, Naive UI 2.45.3, Ant Design Vue 4.2.6, Reka UI 2.12.0, Buefy 3.1.1, Oruga 0.14.8, Inkline 4.7.2, Flowbite Vue 0.5.0, Vuestic 1.10.3.
- Element Plus 2.14.10 and Vueform 1.13.13: only as an entry in a list of HTML tag names.
- BootstrapVue 2.23.1: `BFormDatalist` with a required `id`, connected by hand.

So there is no convention to follow. The nearest one is our own `props` slot scope.

## What was checked

Prototypes of A and B, plus today's behavior, E (through `$el.id`) and F, were server-rendered, hydrated and inspected in Chromium 159.

- A linked the input in every case tried: alone, with an explicit `id`, with a `BFormInput` and a native `<input>` sharing it, inside `BFormField` + `BInputGroup`, and inside `BFormAdorn`.
- The server HTML already had the final `list` for A, B and F, and there were no hydration warnings.
- Not checked: Firefox (the installed build would not start with this Playwright version) and Safari, the suggestions popup by eye, and TypeScript types. C and D were reasoned through, not built.

The prototype is in the shared notes folder, `datalist-id-prototype/`. To run it, copy it to `packages/bootstrap-vue-next/__scratch_datalist` and run `node run.mjs` there.

## Questions for the maintainer

1. **Add the `#input` slot (A)?** Recommended: yes. The alternative is B, which is shorter to write but changes the root of every `BFormInput`.
2. **Warn in development when a `BFormDatalist` has neither `id` nor `#input`?** Recommended: yes. Without it, `<BFormDatalist :options="fruits" />` next to an input still fails silently.
3. **Is `input` the right slot name?** Recommended: yes. `activator` is the name `BPopover` uses for the same job, but here nothing is opened by it.
