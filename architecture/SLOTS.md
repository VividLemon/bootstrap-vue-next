# Slots

The standard for every slot in the library, approved by the maintainer on 2026-12-24. [`WRAP_OR_FILL_SLOTS.md`](./WRAP_OR_FILL_SLOTS.md) lists every component against it.

## The two kinds of slot

| Kind             | Name             | What it does                                                                         |
| ---------------- | ---------------- | ------------------------------------------------------------------------------------ |
| **Content slot** | `#close`         | Fills the element. Our element stays, with its behavior and accessibility attributes |
| **Wrapper slot** | `#close-wrapper` | Replaces the element and everything in it, including the content slot                |

```vue-html
<template #close>Dismiss</template>
<template #close-wrapper="{ props }"><MyButton v-bind="props">Dismiss</MyButton></template>
```

- A slot is a content slot unless its name ends in `-wrapper`. The [exceptions](#exceptions) are the only others.
- A wrapper slot is always named after its content slot, plus `-wrapper`.
- If a user passes both, the wrapper slot wins.
- Add a wrapper slot only when there is a real need for it. Most content slots have none.
- Never use `-content`, `-button` or `-element` to tell the two apart in new slots.

## `props`: everything the user binds

This holds for wrapper slots, the [exceptions](#exceptions) (`activator`, icons, images) and any other slot where the user renders an element we have something for. If that element needs attributes, a class, listeners or a ref from us, the scope has a typed `props` object. The user puts it on their element with `v-bind="props"`.

- **Only what is bound:** state, data and actions (`visible`, `item`, `hide()`) stay flat next to `props`. A slot with nothing to bind gets no empty `props`.
- **What we lose, we pass:** if the slot replaces a built-in element, `props` has what that element had and the user can't know or shouldn't repeat: a Bootstrap class, `aria-*`, an `id` that something points to.
- **One of our components:** when the user is expected to render one, `props` holds its props (`BOverlay` `#overlay` and `BButton` `#loading-spinner`: `<BSpinner v-bind="props" />`).
- **A part the slot doesn't own:** state, actions and bindings of one thing inside a bigger slot go in a named group at the root of the scope. Its bindings are still called `props`. A `BTable` `cell()` fills our `<td>`, so the button that expands the row gets `expansion: {props, toggle, visible}` and is bound with `v-bind="expansion.props"`. Name the group after the exposed one if there is one.
- **Several elements in the slot:** `props` is for the one the component depends on. `#header` of `BDialog` replaces the title and the close button, and its `props` go on the title.

- **Name:** always `props`, and never flat in the scope. See [Slot props for elements the component controls](./BOOTSTRAP_V6_MIGRATION.md#slot-props-for-elements-the-component-controls).
- **Next to it, in a wrapper slot:** the same scope as the content slot.
- **What goes in:** what makes the element work and puts it in the right place. For a button, that includes `type: 'button'`. Looks (button variant, size) stay out, and so do the options for the built-in element (`close.attrs`).
- **Disabled states:** the listeners check them too, because the user's element may not be a native button.
- **`aria-label`:** leave it out when the user's own text can name the element. The close buttons only pass it when the `label` option is set, so "Dismiss" isn't announced as "Close". `BFormSpinbutton` always passes its `labels`, because `+` and `-` are not names.

## Adding state or functions to a scope

Add a field only when the parent can't easily get it another way. The bar, and the fields already rejected, are in [`SLOT_SCOPES_REVIEW.md`](./SLOT_SCOPES_REVIEW.md).

## In a component

Put the content slot inside the wrapper slot's fallback. The wrapper then wins with no extra check:

```vue-html
<slot name="increment-wrapper" :has-focus="focused" :props="wrapperProps">
  <button v-bind="wrapperProps" :class="buttonClasses">
    <slot name="increment" :has-focus="focused"><DefaultIcon /></slot>
  </button>
</slot>
```

Type both slots in `ComponentSlots.ts`, and export the type of `props`. Test that the content slot fills, that the wrapper replaces and wins, and that an element bound to `props` works.

## Documenting a content slot

If the element is a button, say that a whole button must not go in the slot: that gives a button inside a button, which is invalid HTML.

## Exceptions

These keep their plain name although they don't fill an element:

| Slots                                                                                                                             | Why                                                                                                                                     |
| --------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `activator`                                                                                                                       | An element the user supplies                                                                                                            |
| Icons and images: `icon`, `caret`, `img`, `dismiss-icon`, `more-icon`, `icon-clear`, `loading-spinner`                            | The slot is the picture itself                                                                                                          |
| `BCombobox` `#chip`, `BCarousel` `#controls`, `BPlaceholderTable` `#thead` / `#tfoot` / default (`<thead>`, `<tfoot>`, `<tbody>`) | They replace the whole part                                                                                                             |
| `BFormDatalist` `#input`                                                                                                          | The input the user supplies, added before the `<datalist>`                                                                              |
| `BInputGroup` `#prepend` / `#append`                                                                                              | They add anything at that position, mostly buttons. The `prepend` / `append` props put text in an `.input-group-text` box there instead |

`#button-content` and `#back-content` on the menus are existing names that already fill. They stay.

A slot that adds something at a position (`BNavItem` `#after`, `BTabs` `#tabs-start`, a select's `#first`) has no built-in element, so there is nothing to replace.
