---
title: Accordion
description: 'Build vertically collapsing accordions on native `<details>` and `<summary>` elements.'
---

## How it works

`BAccordionItem` renders Bootstrap's v6 accordion markup: a native `<details class="accordion-item">`
with a `<summary class="accordion-header">` and a `.accordion-body`. The browser opens and closes
the item; no JavaScript collapse is involved. Items in a `BAccordion` share a `name` attribute, so
opening one closes the others.

<BAlert :color="{ theme: 'info' }" :model-value="true" class="my-5">

The open/close animation uses `interpolate-size` on the `::details-content` pseudo-element and only
runs when the user has no reduced-motion preference. Browsers without `interpolate-size` open and
close items without animation.

</BAlert>

## Example

Click the headers below to expand or collapse the content. `v-model` on `BAccordion` holds the key of
the open item: its `value`, else its `id`.

<<< DEMO ./demo/AccordionOverview.vue

### Flush

Add the `flush` prop to remove the outer borders and rounded corners and render the accordion
edge-to-edge with its parent container.

<<< DEMO ./demo/AccordionFlush.vue#template{vue-html}

### Always open

Add the `free` prop to keep items open when another item opens. Items then get no shared `name`,
and `v-model` holds an array of the open item keys.

<<< DEMO ./demo/AccordionFree.vue#template{vue-html}

### Gap

The `gap` prop separates the items (`.accordion-gap`). Change the distance with the
`--bs-accordion-gap` CSS variable.

<<< DEMO ./demo/AccordionGap.vue#template{vue-html}

### Size

`size="sm"` renders a compact accordion (`.accordion-sm`).

<<< DEMO ./demo/AccordionSize.vue#template{vue-html}

### Color

The `color` prop's `theme` key colors the header and border of open items.

<<< DEMO ./demo/AccordionColor.vue

### Custom title and icon

The `title` slot replaces the `title` prop and the `icon` slot replaces the default chevron. Both
receive `visible`. Bind the `icon` slot's `props` on your icon: its class sizes it, puts it at the end of
the header and turns it over while the item is open.

<<< DEMO ./demo/AccordionIcon.vue#template{vue-html}

## State

- `BAccordion` `v-model` holds the key of the open item (`SelectionKey | undefined`, where
  `SelectionKey` is `string | number`), or an array of keys with `free`. An item's key is its
  `value`, else its `id` (generated when not set). Give items a `value` to control them; it is only a
  key and never becomes the `<details>` id, so fragment links still target the `id`. A key that no
  item has opens nothing. When the last open item closes, the model becomes `undefined`, or `[]` with
  `free`.
- Inside a `BAccordion`, this `v-model` is the only source of truth. It follows changes made by the
  browser (clicks, keyboard, find-in-page, fragment links, and siblings closed through the shared
  `name`). Items have no `v-model` of their own, and their `open` prop has no effect here. To start
  with an item open, start with its key in the model: `const open = ref('first')` and
  `<BAccordion v-model="open">`.
- The `toggle` event is the native `ToggleEvent` of the `<details>`. It fires after the change and
  cannot be canceled. There are no `show`, `shown`, `hide` or `hidden` events.
- Accordion items are not part of the show/hide registry: `v-b-toggle` and `useComponentToggle`
  do not target them. Use the `v-model` of `BAccordion` instead.
- Set `name` on `BAccordion` to override the shared name, for example to make items of two
  accordions close each other.

### Standalone item

An item can be used without `BAccordion`. It is then a plain, uncontrolled `<details>`: it opens and
closes by itself and reports it through `toggle` (`event.newState` is `'open'` or `'closed'`). It has
no `v-model`. Set the `open` prop to start with the item open, also in server-rendered HTML. As on any
`<details>`, the user can still toggle it, and `:open` is applied again only when its value changes.

Bootstrap declares the accordion tokens on `.accordion`, so keep an `.accordion` wrapper.

<<< DEMO ./demo/AccordionStandalone.vue

## Lazy content

Set `lazy` on an item (or on `BAccordion` for all items) to render the body content on its first
open; it then stays rendered. Lazy content is not in the page until opened, so find-in-page cannot
find it.

## Transitions

Set `no-transition` on `BAccordion` or on an item to open and close without animation. It sets the
accordion transition tokens (`--bs-accordion-panel-transition-duration`,
`--bs-accordion-transition-duration`, `--bs-accordion-btn-icon-transition`) inline, because the
`transition-none` utility does not reach `::details-content`.

## Accessibility

`<summary>` is focusable and toggles with <kbd>Enter</kbd> and <kbd>Space</kbd>; assistive
technology announces the expanded state, so no ARIA attributes are needed. Headings placed inside
the `title` slot are not reliably exposed as headings, because `<summary>` has a button role.
