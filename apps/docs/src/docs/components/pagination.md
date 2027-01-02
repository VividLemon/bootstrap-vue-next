---
title: Pagination
description: >
  Quick first, previous, next, last, and page buttons for pagination control of another component
  (such as `BTable` or lists).
---

## Overview

`<BPagination>` is a custom input component that provides a current page number input control. The
value should be bound via `v-model` in your app. Page numbers are indexed from 1. The number of
pages is computed from the provided prop values for `total-rows` and `per-page`.

**Example Usage with `<BTable>`:**

<<< DEMO ./demo/PaginationOverview.vue

## Customizing appearance

`BPagination` supports several props/slots that allow you to customize the appearance. All
`*-text` props are text-only and strip out HTML, but you can use their equally named slot
counterparts for that.

### Limiting the number of displayed buttons

To restrict the number of page buttons (including the ellipsis, but excluding the first, prev, next,
and last buttons) shown, use the `limit` prop to specify the desired number of page buttons
(including the ellipsis, if shown). The default `limit` is `5`. The minimum supported value is `3`.
When `limit` is set to `3`, no ellipsis indicators will be shown for practical purposes.

The `first` and `last` buttons can be optionally hidden by setting the `hide-goto-end-buttons` prop.

The showing of the `ellipsis` can be optionally disabled by setting the `hide-ellipsis` prop.

#### Small screen support

On smaller screens (i.e. mobile), some of the `BPagination` buttons will be hidden to minimize
the potential of the pagination interface wrapping onto multiple lines:

- The ellipsis indicators will be hidden on screens `xs` and smaller
- Page number buttons will be limited to a maximum of 3 visible on `xs` screens and smaller

This ensures that no more than 3 page number buttons are visible, along with the goto _first_,
_prev_, _next_, and _last_ buttons.

### Button content

For a full list of all available slots see the [Slots](#comp-reference-bpagination-slots) section below.

<<< DEMO ./demo/PaginationButtonContent.vue

These slots fill the built-in buttons, so don't put a whole button in them. To use your own elements, see
[Your own buttons and links](#your-own-buttons-and-links).

The slot `page` is always scoped, while the slots `first`, `prev`, `next` and
`last` are optionally scoped. The `ellipsis` slot is not scoped.

**Scoped variables properties available to the `page` slot:**

| Property   | Type    | Description                                          |
| ---------- | ------- | ---------------------------------------------------- |
| `page`     | Number  | Page number (from `1` to `numberOfPages`)            |
| `index`    | Number  | Page number (indexed from `0` to `numberOfPages -1`) |
| `active`   | Boolean | If the page is the active page                       |
| `disabled` | Boolean | If the page button is disabled                       |
| `content`  | String  | Page number as a string                              |

**Scoped variables properties available to the `first`, `prev`, `next` and
`last` slots:**

| Property   | Type    | Description                                          |
| ---------- | ------- | ---------------------------------------------------- |
| `page`     | Number  | Page number (from `1` to `numberOfPages`)            |
| `index`    | Number  | Page number (indexed from `0` to `numberOfPages -1`) |
| `disabled` | Boolean | If the page button is disabled                       |

### Your own buttons and links

To replace a control instead of filling it, use `first-wrapper`, `prev-wrapper`, `page-wrapper`,
`next-wrapper` or `last-wrapper`, and bind the slot's `props` to your element. They select the page on
click, style the element, and set the ARIA attributes and the disabled state. The rest of the scope is
the same as in the slot that fills the button.

`ellipsis-wrapper` replaces the ellipsis, for example with a button that jumps to a page. Its `props`
only have the class.

<<< DEMO ./demo/PaginationWrapperSlots.vue

- `aria-label` comes from the `labels` prop ("Go to next page"). If your element has a different text, set that label to match
  it, or to an empty string so that the text names the element.
- Use an element that the keyboard can reach and activate: a `<button>`, or a link with an `href`.
- On a link, the click selects the page and then follows the `href`. Add `@click.prevent` to stay on the
  page.

### Goto first/last button type

If you prefer to have buttons with the first and last page number to go to the corresponding page,
set the `number` key of the `first` and `last` props, for example `:first="{ number: true }"`.

<<< DEMO ./demo/PaginationFirstLast.vue

### Button size

Optionally change from the default button size by setting the `size` prop to either `'sm'` for
smaller buttons or `'lg'` for larger buttons.

<<< DEMO ./demo/PaginationButtonSize.vue

### Pill style

Easily switch to pill style buttons by setting the `pills` prop.

<<< DEMO ./demo/PaginationPillStyle.vue

**Note:** Pill styling requires bootstrap-vue-next's custom CSS/SCSS. Bootstrap v6 has no pill
pagination of its own.

### Theme

Set the `color` prop's `theme` key to apply one of the theme colors (`theme-*` class) to the pagination. Bootstrap
v6 uses it for the active page and the hover and focus states.

<<< DEMO ./demo/PaginationTheme.vue

### Alignment

By default, the pagination component is left aligned. Change the alignment to `center`, `end`
or `fill` by setting the prop `align` to the appropriate value.

<<< DEMO ./demo/PaginationAlignment.vue

## Preventing a page from being selected

You can listen for the `page-click` event, which provides an option to prevent the page from being
selected. The event is emitted with two arguments:

- `BvEvent`: The `BvEvent` object. Call `BvEvent.preventDefault()` to cancel page selection
- `page`: Page number to select (starting with `1`)

For accessibility reasons, when using the `page-click` event to prevent a page from being selected,
you should provide some means of notification to the user as to why the page is not able to be
selected. It is recommended to use the `disabled` attribute on the `BPagination` component
instead of using the `page-click` event (as `disabled` is more intuitive for screen reader users).

## Accessibility

The `BPagination` component provides many features to support assistive technology users, such as
`aria-` attributes and keyboard navigation.

### `aria-controls`

When pagination is controlling another component on the page (such as `BTable`), set the
`aria-controls` prop to the `id` of the element it is controlling. This will help non-sighted users
know what component is being updated/controlled.

### ARIA labels

`BPagination` provides a `labels` prop whose keys set the `aria-label`
attributes on the various elements within the component as well as the common `aria-label` prop
on the outer container, which will help users of assistive technology.

| Prop or key        | `aria-label` content default                   |
| ------------------ | ---------------------------------------------- |
| `labels.firstPage` | "Go to first page"                             |
| `labels.prevPage`  | "Go to previous page"                          |
| `labels.nextPage`  | "Go to next page"                              |
| `labels.lastPage`  | "Go to last page"                              |
| `labels.page`      | "Go to page", appended with the page number    |
| `aria-label`       | "Pagination", the name of the `<nav>` landmark |

The `labels.page` key will optionally accept a function to generate the aria-label. The function is
passed a single argument which is the page number (indexed from 1 to number of pages).

You can remove any label by setting its key to an empty string (`''`), although this is not
recommended unless the content of the button textually conveys its purpose.

### Markup and keyboard navigation

`BPagination` renders Bootstrap v6's markup: a `<nav>` landmark named by `aria-label` (default
`"Pagination"`), holding `ul.pagination` with an `li.page-item` per control and a `.page-link`
button in each. The current page's button has `aria-current="page"`. Disabled controls render as a
`<span>` with `aria-disabled="true"`, so they are not focusable.

Every enabled button is in the tab order: <kbd>Tab</kbd> and <kbd>Shift</kbd>+<kbd>Tab</kbd> move
between them, and <kbd>Enter</kbd> or <kbd>Space</kbd> selects the focused one. There is no arrow-key
navigation and no menubar role (v1 used the roving tabindex pattern).

Selecting the first or the last page disables the controls that go there. Focus then moves to the button of the
selected page, so it is not lost. This includes elements from the `*-wrapper` slots.

Attributes on `BPagination` land on the `<nav>`; use `list-attrs` for the `<ul>`.

## Internationalization

<Internationalization />
