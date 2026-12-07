---
title: useBootstrapColorMode
description: "`useBootstrapColorMode` provides a convenient utility to adjust the global color theme of your application. You can also use it to target specific components by using a [template ref](https://vuejs.org/guide/essentials/template-refs.html#template-refs) or a selector. Bootstrap's default behavior dictates that color modes are applied to all children in the branch. `useBootstrapColorMode` is simply a wrapper for the [vueuse](https://vueuse.org/core/useBootstrapColorMode/#usecolormode) utility."
---

## Demo

<<< DEMO ./demo/UseBootstrapColorModeBasic.vue

## How Bootstrap v6 color modes work

Bootstrap v6 builds its colors with the CSS `light-dark()` function, and `:root` declares
`color-scheme: light dark`. So with no attribute at all, a page already follows the visitor's
system preference (`prefers-color-scheme`), with no JavaScript.

`data-bs-theme` forces a mode on an element and its children:

| `data-bs-theme` | Result                                                                |
| --------------- | --------------------------------------------------------------------- |
| _(not set)_     | Follows the system preference (or the nearest ancestor that sets one) |
| `"light"`       | `color-scheme: light`: always light                                   |
| `"dark"`        | `color-scheme: dark`: always dark                                     |

Only `light` and `dark` are valid values; Bootstrap v6 has no `data-bs-theme="auto"`. The
`.color-scheme-light`, `.color-scheme-dark` and `.color-scheme-auto` utilities set the same
`color-scheme` without the attribute.

## Modes

`useBootstrapColorMode` writes `data-bs-theme` on `html` by default (pass `selector` for another
element, or a template ref as in the demo). Its value is the mode:

- `'light'` / `'dark'`: written to `data-bs-theme` as is.
- `'auto'`: [vueuse](https://vueuse.org/core/useColorMode/) resolves it from the system preference
  and writes the resolved `light` or `dark`, updating it when the preference changes. To let the
  CSS follow the system on its own instead, leave the attribute unset and don't call the
  composable.

Set `persist: true` to remember the chosen mode in `localStorage`.
