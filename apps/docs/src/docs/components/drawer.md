---
title: Drawer
description: >
  Drawers slide in from an edge of the viewport for navigation, menus or details. They are built on the native <dialog> element, can render inline above a breakpoint, and replace the offcanvas of earlier versions.
migrationGuide: 'v100-boffcanvas'
---

## Usage

<<< DEMO ./demo/DrawerBasic.vue

## Overview

`<BDrawer>` renders Bootstrap's Drawer on a native `<dialog class="drawer">` element:

- It opens with `showModal()` by default, so the browser puts it in the top layer above the rest of
  the page, draws the `::backdrop`, keeps focus inside, makes the rest of the page inert and handles
  <kbd>Esc</kbd>. Page scrolling is locked while it is open.
- It renders where you place it. There is no teleport and no `z-index` to manage: the top layer
  stacks open drawers and dialogs above everything else, and the same markup renders on the server
  and the client.
- The slide-in and slide-out are CSS transitions on the element (`[open]` and `.hiding`). Set
  `no-transition` to render `.drawer-instant` and skip them.
- On touch screens, a swipe towards the edge the drawer came from dismisses it. A `fullscreen`
  drawer takes a swipe to the left (to the right in right-to-left documents), as in Bootstrap.

The content goes in the default slot. The header holds a title (`title` prop or `title` slot) and a
close button; a footer is rendered when the `footer` slot is used.

## Toggle drawer visibility

- `v-model` shows and hides the drawer.
- Binding the `props` of [`useComponentToggle`](/docs/composables/useComponentToggle) on a trigger
  is the preferred way to _open_ a drawer: it sets `aria-controls`, registers the trigger, and the
  drawer keeps the trigger's `aria-expanded` in sync. Most examples on this page use it.
- The exposed `show()`, `hide()` and `toggle()` methods (through a template ref), and the `show`,
  `hide` and `toggle` functions of the slot scope. `hide('close')` does what the header close button
  does.

Several drawers can be open at once: unlike with Bootstrap's toggle button, opening one does not
close another.

For managing ARIA attributes yourself when using `v-model`, see
[ARIA Trigger Registration for Component Visibility](/docs/reference/accessibility#aria-trigger-registration-for-component-visibility).

## Placement

`placement` sets the edge the drawer slides in from: `'start'` (default), `'end'`, `'top'`,
`'bottom'`, or `'fullscreen'`, which covers the viewport and slides in from the bottom. `start` and
`end` follow the reading direction, so they swap sides in right-to-left documents.

<<< DEMO ./demo/DrawerPlacement.vue

## Styling

- `sheet` renders the drawer flush against the edge, without inset or rounded corners
  (`.drawer-sheet`). It is meant for bottom drawers.
- `translucent` gives it a blurred, translucent background (`.drawer-translucent`).
- The size comes from CSS variables: `--bs-drawer-width` (start and end, `400px` by default) and
  `--bs-drawer-height` (top and bottom, `30vh`). Set them through `style` or a class.
- Colors, borders and spacing come from utility classes on the drawer (`class`) or its parts
  (`header-attrs`, `title-attrs`, `body-attrs`, `footer-attrs`). The `class` and `style` in these
  objects are merged with the part's own classes.

<<< DEMO ./demo/DrawerStyles.vue

## Backdrop and page scrolling

`backdrop` and `scroll` decide how the drawer opens, as in Bootstrap:

| `backdrop`          | `scroll`          | Opens as  | Page scrolling | Backdrop click                    |
| ------------------- | ----------------- | --------- | -------------- | --------------------------------- |
| `true` (default)    | `false` (default) | modal     | locked         | hides (trigger `'backdrop'`)      |
| `'static'`          | `false`           | modal     | locked         | bounces, emits `hide-prevented`   |
| `false`             | `false`           | modal     | locked         | ignored                           |
| `true` / `'static'` | `true`            | modal     | allowed        | hides / bounces                   |
| `false`             | `true`            | non-modal | allowed        | — (no backdrop, the page is live) |

A modal drawer is always drawn over a `::backdrop`, even with `backdrop: false`: only a non-modal
drawer has none. To make the backdrop transparent, set `--bs-drawer-backdrop-bg`.

<<< DEMO ./demo/DrawerBackdrop.vue

### Static backdrop

`backdrop="static"` and `:keyboard="false"` keep the drawer open when the backdrop is clicked or
<kbd>Esc</kbd> is pressed. The drawer bounces (`.drawer-static`) and emits the cancelable
`hide-prevented` event (call `preventDefault()` on it to skip the bounce). While open, the drawer
sets the native `closedby` as Bootstrap does: `none` with `keyboard` off (or on a non-modal drawer),
so browsers that support it don't close it on other close requests either, and `closerequest`
otherwise. A `closedby` of your own is restored when the drawer closes.

<<< DEMO ./demo/DrawerStatic.vue

### Back gesture and close requests

- On Android, going back closes an open modal drawer. With `:keyboard="false"`, or on a non-modal
  drawer, it leaves the page instead, with the drawer still open.
- On iOS, swiping back from the edge of the screen leaves the page, and nothing can stop it.
- Preventing `hide` can't keep a drawer open forever: browsers close it on the second close request
  (such as Android back) without a tap in between. That `hide` has the trigger `'native'` and can't
  be prevented.

## Header and footer

The header renders the title and a close button. `no-header-close` removes the button, and the
`header-close` prop (`{ label, attrs }`) sets its `aria-label` and attributes. The `header-close`
slot fills the button, and the `header-close-wrapper` slot replaces it: bind its `props` to your own
button, as in [`BDialog`](/docs/components/dialog#custom-rendering-with-slots). `no-header` removes the header; then label the drawer yourself with `aria-label` or
`aria-labelledby`, and give the user a way to close it (the slot scope's `hide()`).

<<< DEMO ./demo/DrawerNoHeader.vue

The `footer` slot renders a `.drawer-footer`, which lays its content out in a row aligned to the
end.

<<< DEMO ./demo/DrawerFooter.vue

## Lazy rendering

With `lazy`, the content is not rendered until the drawer is first shown. With `unmount-lazy`, it is
also removed again after every hide. The `<dialog>` element itself always stays in the page.

## Responsive

`responsive` takes a breakpoint. Below it, the component is a drawer; at and above it, its body
renders inline, in place, and its header is hidden. It renders `.lg:drawer` instead of `.drawer`
(for `responsive="lg"`), and the switch is pure CSS, so it renders the same on the server and needs
no `<ClientOnly>`.

<<< FRAGMENT ./demo/DrawerResponsive.vue#template{vue-html}

While the drawer renders inline, it is not open: `v-model` stays `false`, a request to show it is
refused (`show-prevented`), and it renders `role="presentation"` without `aria-labelledby`. When the
window is resized so that an open drawer becomes inline, it is hidden with trigger `'resize'`.

Every slot gets `inline` in its scope: `true` while the drawer renders inline, also in an expanded
[`BNavbar`](/docs/components/navbar), which switches at its own width instead of the window's.

<<< DEMO ./demo/DrawerInlineSlot.vue#template{vue-html}

`inline` is `false` on the server and until the drawer is mounted, so large screens render the
drawer version first and then switch. For anything CSS can do, use classes such as `lg:d-none`: they
are right from the first paint. Outside the drawer, use `useMediaQuery` or `useBreakpoints` from
`@vueuse/core`.

The inline body is a flex row (Bootstrap's navbar layout). For a vertical sidebar, add
`flex-column` through `body-attrs`.

## Sidebar

A common use is a table of contents that is a sidebar on large screens and a drawer on small ones,
like the two sidebars of this site:

<<< FRAGMENT ./demo/DrawerSidebar.vue

## Events

| Event                           | When                                                                                       |
| ------------------------------- | ------------------------------------------------------------------------------------------ |
| `show`                          | Before the drawer opens. Cancelable (`show-prevented`)                                     |
| `shown`                         | Once the slide-in transition ended                                                         |
| `hide`                          | Before the drawer closes. Cancelable (`hide-prevented`). `trigger` says what asked for it  |
| `hidden`                        | Once the slide-out transition ended                                                        |
| `hide-prevented`                | A `hide` was prevented, or a static backdrop / disabled <kbd>Esc</kbd> refused to close it |
| `toggle`, `show-prevented`, ... | See the component reference below                                                          |

The `trigger` of `hide` and `hidden` is `'close'` (header button), `'esc'`, `'backdrop'`,
`'swipe'`, `'resize'`, `'submit'` (a `<form method="dialog">` inside the drawer), `'native'` (the
browser closed it), or what you passed to `hide()`. Unlike `BDialog`, the drawer has no `cancel` or
`ok` event.

## Accessibility

- A modal drawer is a modal `<dialog>`: the browser keeps focus inside it, makes the rest of the
  page inert, and moves focus back to the previously focused element when it closes. A non-modal
  drawer (`scroll` without `backdrop`) does neither.
- When it opens, the browser focuses the first element with `autofocus`, or the first focusable
  element. `focus="close"` puts `autofocus` on the header close button.
- The drawer is labelled by its title (`aria-labelledby`) while the header renders. Without a header,
  set `aria-label` or `aria-labelledby`.
- <kbd>Esc</kbd> closes the drawer unless `keyboard` is `false`.

## Migrating from `BOffcanvas`

`BDrawer` replaces `BOffcanvas`. The main changes:

- Rename the component. `placement` gains `'fullscreen'`; `responsive` renders `lg:drawer` instead
  of `offcanvas-lg` and no longer needs `<ClientOnly>`.
- `no-backdrop`, `no-close-on-backdrop`, `no-close-on-esc` and `body-scrolling` become `backdrop`,
  `keyboard` and `scroll` (see [Backdrop and page scrolling](#backdrop-and-page-scrolling)).
- `teleport-to`, `teleport-disabled`, `no-trap`, `backdrop-first`, `shadow` and `width` are removed:
  the top layer, native focus containment, the `::backdrop` and the `--bs-drawer-*` variables replace
  them.
- `header-class`, `body-class` and `footer-class` become `header-attrs`, `body-attrs` and
  `footer-attrs`; `header-close` keeps only `label` and `attrs`.
- The `close`, `esc`, `backdrop` and `breakpoint` events and the `backdrop` slot are removed. Read
  the `trigger` of `hide` instead.

## See also

- [`useComponentToggle`](/docs/composables/useComponentToggle) composable
- [`<BDialog>` component](/docs/components/dialog)
- [`<BCloseButton>` component](/docs/components/button#comp-ref-b-close-button)

## Internationalization

<Internationalization />
