---
title: Popover
description: >
  The Popover feature, which provides a tooltip-like behavior, can be easily applied to any
  interactive element via the `<BPopover>` component. Popovers can also be created and
  programmatically controlled via the composable
  [`usePopover`](/docs/composables/usePopover)
---

<<< DEMO ./demo/PopoverOverview.vue#template{vue-html}

## Overview

Things to know when using the popover component:

- Popovers rely on the 3rd party library [floating-ui](https://floating-ui.com/) for positioning.
- Use `teleportTo` and `teleportDisabled` to control where in the DOM the popover is rendered. See the [Vue.js Docs](https://vuejs.org/guide/built-ins/teleport.html) for details. `teleportTo` defaults to `undefined`.
- Triggering popovers on hidden elements will not work.
- Popovers for `disabled` elements must be triggered on a wrapper element.
- When triggered from hyperlinks that span multiple lines, popovers will be centered. Set the `inline` prop to improve the positioning see the [Floating UI docs](https://floating-ui.com/docs/inline) for details.

## Activator

The activator is the element (or component) that opens the popover. Render it in the `activator`
slot and bind the slot's `props` on it with `v-bind="props"`:

```vue-html
<BPopover>
  <template #activator="{ props }">
    <BButton v-bind="props">Hover Me</BButton>
  </template>
  Popover content
</BPopover>
```

`props` carries everything the popover needs on that element: a ref to find it, the listeners for
the active triggers, and `aria-describedby` while the popover is on screen. Bind it on exactly one
element (or on a component that passes its attributes to its root element). The slot also receives
`id`, `visible`, `active`, `show`, `hide` and `toggle`.

To keep your own `aria-describedby` ids on the element, merge them with `mergeProps` from `vue`
instead of setting the attribute next to `v-bind="props"`, which would override one or the other.

### With the `activator` prop

You can also give the activator with the `activator` prop. Prefer the slot; use the prop when the
element isn't one you render inside the popover's slot: an element owned by another component or by
third-party code, an element elsewhere in the page, or when you'd rather keep the trigger's markup
separate. The `activator` prop may be any of the following:

- A string identifying the ID of the element (or ID of the root element of a component)
- A querySelector string (i.e. `'#toolbar > div:first-child'`)
- A reference (ref) to an `HTMLElement` or an `SVGElement` via a [Template Ref](https://vuejs.org/guide/essentials/template-refs.html)
- A reference (ref) to a component that has either an `HTMLElement` or `SVGElement` as its root
  element via [Template Ref](https://vuejs.org/guide/essentials/template-refs.html)

<<< DEMO ./demo/PopoverActivatorProp.vue

The element **must** exist in the document before `<BPopover>` is mounted, otherwise the popover
never opens: place `<BPopover>` after the element. The popover adds its id to the element's own
`aria-describedby` while it is on screen, and removes only that id again.

:::info NOTE

`HTMLElement` refers to standard HTML elements such as `<div>`, `<button>`, etc., while `SVGElement`
refers to `<svg>` or supported child elements of SVGs.

:::

## Positioning

Twelve static options are available for the `placement` prop: `top`, `top-start`, `top-end`,
`bottom`, `bottom-start`, `bottom-end`, `left`, `left-start`, `left-end`, `right`, `right-start`, `right-end` from
[@floating-ui/vue](https://floating-ui.com/) as well as three [auto placement](https://floating-ui.com/docs/autoplacement)
options `auto`, `auto-start` and `auto-end`.

Positioning is relative to the trigger element. The default is `right`, as in Bootstrap (`BTooltip` defaults to `top`).

<<< DEMO ./demo/PopoverPositioning.vue#template{vue-html}

## Triggers

By default, popovers open and close on a `click` of the activator element, as in Bootstrap (`BTooltip` defaults to hover and focus). The `triggers` prop sets which interactions open the popover: one of `'click'`, `'hover'` and `'focus'`, or a list of them. The list is exactly what is active, in any order.

- **Default**: `'click'`
- **Hover only**: `<BPopover triggers="hover">`
- **Focus only**: `<BPopover triggers="focus">`
- **Several**: `<BPopover :triggers="['click', 'hover', 'focus']">`
- **Manual control**: `<BPopover :triggers="null">` (or `[]`) turns off every automatic trigger, and the automatic closing too (click outside, <kbd>Esc</kbd>, `close-on-hide`)

`BMenu`'s `submenu-triggers` and `BSubmenu`'s `triggers` take the same shape.

<<< DEMO ./demo/PopoverTriggers.vue

### What hid the popover

The `trigger` of the `hide`, `hide-prevented` and `hidden` events says what hid the popover:

| `trigger`         | What happened                                                                     |
| ----------------- | --------------------------------------------------------------------------------- |
| `'toggle'`        | The activator was clicked (`'click'` in `triggers`)                               |
| `'hover'`         | The pointer left the activator and the popover (`'hover'` in `triggers`)          |
| `'focus'`         | The activator lost focus (`'focus'` in `triggers`)                                |
| `'click-outside'` | A click outside the popover and its activator                                     |
| `'esc'`           | The <kbd>Esc</kbd> key                                                            |
| `'close-on-hide'` | The reference was scrolled out of view, with `close-on-hide`                      |
| anything          | The argument of `hide(trigger)`; `'modelValue'` when `v-model` was set to `false` |

The exported type `BPopoverHideTrigger` lists the known names.

To take finer control of popover visibility, you can use the [useComponentToggle](/docs/composables/useComponentToggle) or
[usePopover](/docs/composables/usePopover). Alternatively, you can set `:triggers="null"`
and use the [`v-model`](#programmatic-control-via-v-model) or
[exposed functions](#exposed-functions) to control visibility.

## Content

The title and body content of a popover can be set via the `title` and `body` props or the `title`
and `default` slots. Slots allow you to include HTML markup and Vue components.

<<< DEMO ./demo/PopoverContent.vue#template{vue-html}

:::tip
For reactive or complex content, always use slots instead of props. Slots provide greater control and support for HTML markup and interactive components.
:::

## Custom Classes and Colors

Attributes, including custom classes, can be applied to the popover's title `<div>` with the `title-attrs` prop and to
the popover's body `<div>` with the `body-attrs` prop. `class` and `style` are merged with the component's own:

<<< FRAGMENT ./demo/PopoverCustomClass.vue#template{vue-html}

Similarly, use Bootstrap v6's `.theme-*` classes and the `.bg-*` / `.fg-*` utilities
(for example `bg-subtle-primary fg-emphasis-primary`) to change the color of the popover.
See [Color Themes](/docs/reference/color-variants) for the available values.

<<< DEMO ./demo/PopoverVariant.vue#template{vue-html}

`body-attrs` and `title-attrs` are reactive and can be changed while the popover is open.

For finer control, use Bootstrap's `--bs-popover-*` CSS variables to apply styles directly.

<<< DEMO ./demo/PopoverStyles.vue#template{vue-html}

## Programmatic control via v-model

You can manually control the visibility of a popover via the v-model. Setting it to true will show the popover,
while setting it to false will hide the popover.

<<< DEMO ./demo/PopoverModel.vue

To make the popover shown on initial render, simply add prop `show` to `<BPopover>`:

<<< DEMO ./demo/PopoverStartOpen.vue{vue-html}

Popovers can also be controlled via [Exposed functions](#exposed-functions).

## Delay

You can control the delay for showing and hiding popovers using the `delay` prop. It accepts either a number (in milliseconds) that applies to both show and hide, or an object with separate `show` and `hide` values. The default is `0`, as in Bootstrap.

<<< DEMO ./demo/PopoverDelay.vue#template{vue-html}

## Boundary

The `boundary` prop determines the container that constrains the popover visually. The `boundary-padding` prop specifies the minimum distance (in pixels) between the popover and the boundary edges.

<<< DEMO ./demo/PopoverBoundary.vue

Valid `boundary` values include:

- `'clippingAncestors'` (default) - constrained by scrollable ancestors
- `'viewport'` - constrained by the browser viewport
- An HTML element reference - constrained by a specific element

## Close on Hide

The `close-on-hide` prop can be used to have the popover automatically close
when the activator is scrolled out of view. The `boundary` and `boundary-padding`
props can be used to control what's considered clipping.

<<< DEMO ./demo/PopoverCloseOnHide.vue

## Disabled State

You can programmatically disable a popover using `v-model` combined with `triggers` set to `null`. While disabled, the popover does not respond to trigger events, but can still be controlled programmatically.

<<< DEMO ./demo/PopoverDisabled.vue

## Exposed functions

`BPopover` exposes functions through template refs. See the [Component Reference Exposed section](#comp-reference-bpopover-exposed) for details.

<<< DEMO ./demo/PopoverExposed.vue

## Interactive Content

You can create popovers with interactive content such as forms and buttons. When using interactive content:

- Use the `click` trigger (`triggers="click"`, avoid `hover` or `focus`)
- Keep interactive content minimal for better mobile experience
- Manage focus properly - move focus into the popover when shown and return it when hidden
- Consider using `<BDialog>` for complex interactive content with extensive form controls

<<< DEMO ./demo/PopoverInteractive.vue

:::warning Important
The maximum width of popovers is constrained by Bootstrap's CSS (276px by default). For more complex interactive forms with multiple controls, consider using a modal dialog instead.
:::

## Accessibility

For information on managing ARIA attributes for popover triggers, see the [ARIA Trigger Registration for Component Visibility](/docs/reference/accessibility#aria-trigger-registration-for-component-visibility) section in the Accessibility reference.

### Making popovers work for keyboard and assistive technology users

To allow keyboard users to activate your popovers, you should only add them to HTML elements that
are traditionally keyboard-focusable and interactive (such as links or form controls). Although
arbitrary HTML elements (such as `<span>`s) can be made focusable by adding the `tabindex="0"`
attribute, this will add potentially annoying and confusing tab stops on non-interactive elements
for keyboard users. Most assistive technologies currently do not announce the popover's content
in this situation.

Additionally, do not rely solely on `hover` as the trigger for your popovers, as
this will make them impossible to trigger for keyboard users.

### Dismissing with the keyboard

Pressing <kbd>Esc</kbd> hides an open popover (trigger `'esc'` on the `hide` and `hidden` events), wherever focus is. The key press is consumed, so a popover inside a dialog closes first and the next <kbd>Esc</kbd> closes the dialog. Only a popover on screen takes the key: during the show `delay`, <kbd>Esc</kbd> cancels the show and still reaches the dialog, and a popover hidden because its reference is scrolled out of view ignores it. Popovers with `triggers` set to `null` (or `[]`) or `no-auto-close` are left open.

### Transitions

Popovers fade with Bootstrap's CSS transition: `shown` and `hidden` are emitted when it ended. `no-transition` adds the `popover-instant` class, which skips it. Duration and easing come from the `--bs-popover-transition-duration` and `--bs-popover-transition-timing` CSS variables.

### Content Considerations

While a popover is shown, its id is added to the trigger element's `aria-describedby`
attribute (other ids in the attribute are kept) and removed again once it is hidden. As a result, the entirety of the popover's content will be announced to assistive
technology users as one long, uninterrupted stream. Keep content concise and well-structured.

When including interactive controls (such as form elements or links) in popovers, be aware that:

- Keyboard focus remains on the triggering element when the popover opens
- The popover may not immediately follow the trigger in the document's tab order
- Moving forward with <kbd>Tab</kbd> may not move a keyboard user into the popover
- Interactive controls may be unreachable for keyboard users

**For complex interactive content, use `<BDialog>` instead of popovers** to ensure proper keyboard navigation and focus management.

:::info Note
The animation effect of popovers is dependent on the `prefers-reduced-motion` media
query. See the [reduced motion section of our accessibility documentation](/docs/reference/accessibility) for
additional details.
:::
