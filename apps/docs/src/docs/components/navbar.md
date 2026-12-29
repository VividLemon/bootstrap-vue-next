---
title: Navbar
description: "The component `BNavbar` is a wrapper that positions branding, navigation, and other elements into a concise header. Its `expand` prop switches the layout between a row and a collapsed toggle based on the navbar's own width."
---

<<< DEMO ./demo/NavbarOverview.vue#template{vue-html}

## Color schemes

Color the navbar background with the `color` prop's `bg` key (for example `:color="{ bg: 'primary' }"`, `:color="{ bg: '1' }"`, or `:color="{ bg: 'subtle-primary' }"`). The `theme` key does **not** color the background: it sets `.theme-*`, which tints the brand, active links and links in navbar text. See [Color Themes](/docs/reference/color-variants).

On dark backgrounds, set `data-bs-theme="dark"` on the navbar so the link, brand and toggler colors switch to their light variants (it is a plain attribute, so it is in the server-rendered HTML). The [`useBootstrapColorMode`](/docs/composables/useBootstrapColorMode) composable can set it reactively.

<<< DEMO ./demo/NavbarColorMode.vue#template{vue-html}

`BNavbar` conforms to the current color mode if the `color` prop is not set.

### Translucent

Set `translucent` to render `.navbar-translucent`: the background becomes 80% opaque with a backdrop blur, for navbars that sit over content (usually together with `fixed` or `sticky`).

```vue-html
<BNavbar sticky="top" translucent :color="{ bg: '1' }">…</BNavbar>
```

## Placement

Control the placement of the navbar by setting one of two props:

| prop     | type                                    | default     | description                                                                                                                        |
| -------- | --------------------------------------- | ----------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `fixed`  | `Extract<Placement, 'top' \| 'bottom'>` | `undefined` | Set to `top` for fixed to the top of the viewport, or `bottom` for fixed to the `bottom` of the viewport.                          |
| `sticky` | `Extract<Placement, 'top' \| 'bottom'>` | `undefined` | Set to `top` or `bottom` to make the navbar stick to the top or bottom of the viewport (or of its scrolling parent) when scrolled. |

Notes:

- Fixed positioning uses CSS `position: fixed`. You may need to adjust your document top/bottom padding or margin.
- CSS `position: sticky` (used for `sticky`) is not fully supported in every browser. For browsers that do not support `position: sticky`, it will fallback natively to `position: relative`.

## Supported content

Navbars come with built-in support for a handful of sub-components. Choose from the following as needed:

- `BNavbarBrand` for your company, product, or project name.
- `BNavbarToggle` to open and close the navbar's drawer (or other collapsible content).
- `BNavbarDrawer` (or a `BDrawer`) for the content that collapses into a drawer while the navbar is collapsed and shows inline once it is expanded. See [Responsive drawer](#responsive-drawer).
- `BNavbarNav` for a full-height and lightweight navigation (including support for menus). The following sub-components inside `BNavbarNav` are supported:
  - `BNavItem` for link (and router-link) action items
  - `BNavItemMenu` for nav menus
  - `BNavText` for adding vertically centered strings of text.
  - `BNavForm` for any form controls and actions.

### `BNavbarBrand`

The `BNavbarBrand` generates a link if `href` is provided, or a `RouterLink` if `to` is provided. If neither is given it renders as a `<div>` tag. You can override the tag type by setting the tag prop to the element you would like rendered:

<<< DEMO ./demo/NavbarBrandLink.vue#template{vue-html}

<<< DEMO ./demo/NavbarBrandHeading.vue#template{vue-html}

Adding images to the `BNavbarBrand` will likely always require custom styles or utilities to properly size. Here are some examples to demonstrate:

<<< DEMO ./demo/NavbarBrandImage.vue#template{vue-html}

<<< DEMO ./demo/NavbarBrandImageText.vue#template{vue-html}

### `BNavbarNav`

Navbar navigation links build on the `BNavbarNav` parent component. It is a column while the navbar is collapsed and a row once the navbar is expanded (see [Expanding](#expanding)).

`BNavbarNav` supports the following child components:

- `BNavItem` for link (and router-link) action items
- `BNavText` for adding vertically centered strings of text.
- `BNavItemMenu` for navbar menus
- `BNavForm` for adding simple forms to the navbar.

### `BNavItem`

`BNavItem` is the primary link (and `RouterLink`) component. Providing a to prop value will generate a `RouterLink` while providing an href prop value will generate a standard link.

Set the `BNavItem` active prop will highlight the item as being the active page, Disable a `BNavItem` by setting the prop disabled to true.

Handle click events by specifying a handler for the `@click` event on `BNavItem`.

### `BNavText`

Navbars may contain bits of text with the help of `BNavText`. This component adjusts vertical alignment and horizontal spacing for strings of text. It renders an `<li>`, so place it inside `BNavbarNav`; outside a nav, use a plain `<span class="navbar-text">`.

<<< DEMO ./demo/NavbarText.vue#template{vue-html}

### `BNavItemMenu`

`BNavItemMenu` renders Bootstrap's navbar menu markup: an `li.nav-item` holding a `button.nav-link` toggle and a [`BMenu`](./menu.md) `.menu`. It takes `BMenu`'s props, slots (except `activator`) and events (see the [nav docs](./nav.md#menus)), so items, headers, dividers and [submenus](./menu.md#submenus) work the same way. Use `placement="bottom-end"` for a menu at the end of the navbar.

<<< DEMO ./demo/NavbarItemMenu.vue#template{vue-html}

Positioning is the same as for any other menu: Floating UI places it against the toggle, whether the navbar is expanded or collapsed into a drawer. Bootstrap 6's Menu docs say Floating UI isn't used in navbars, but its 6.0.0-alpha.2 JavaScript positions navbar menus like any other menu and has no navbar exception, so `BNavItemMenu` does the same. Set `display="static"` to turn positioning off and lay the menu out yourself.

Inside a drawer:

- The menu stays inside the drawer's `<dialog>` (don't set `teleport-to`): an open drawer is in the browser's top layer, and a menu moved out of it would render behind the drawer.
- Below 576px, Bootstrap's CSS keeps a menu that contains submenus in the drawer's flow, so it scrolls with the drawer body, and shows its submenus in place.
- Choosing a menu item closes the menu, not the drawer. To close the drawer when the user navigates, call its `hide()` (see [`BNavbarToggle`](#bnavbartoggle)).

#### Dark menus

Menus follow the navbar's color mode. In a navbar with `data-bs-theme="dark"`, the menu inherits it and renders dark too, with no extra attribute:

<<< DEMO ./demo/NavbarItemMenuDark.vue#template{vue-html}

To use a dark menu in a light navbar, put `data-bs-theme="dark"` on the `BNavItemMenu` (it falls through to the `li.nav-item` that wraps the toggle and the menu).

### `BNavForm`

Use `BNavForm` inside `BNavbarNav` to place inline form controls into your navbar (it renders an `<li>`). See [`BNavForm`](./nav#nav-inline-forms) docs for details. Outside a nav, use a plain `BForm` (for example `<BForm class="hstack gap-2" role="search">`).

<<< DEMO ./demo/NavbarForm.vue#template{vue-html}

Input Groups work as well:

<<< DEMO ./demo/NavbarInlineGroup.vue#template{vue-html}

## Expanding

The `expand` prop controls when the navbar lays its content out in a row:

| `expand`         | Class                | Layout                                                                     |
| ---------------- | -------------------- | -------------------------------------------------------------------------- |
| `true` (default) | `navbar-expand`      | Always expanded: `BNavbarNav` is a row, toggles hidden, the drawer inline  |
| `'sm'` … `'2xl'` | `{bp}:navbar-expand` | Expanded once the navbar is at least that breakpoint wide                  |
| `false`          | —                    | Always collapsed: `BNavbarNav` is a column, the drawer opens from a toggle |

Breakpoints are **container queries on the navbar's own width**, not media queries on the viewport: `.navbar` sets `container-type: inline-size`. `expand="md"` expands when the navbar itself is at least 768px wide, so a navbar inside a narrow sidebar stays collapsed even on a wide screen. Both navbars below use `expand="md"` with a [drawer](#responsive-drawer); the second one is 400px wide, so it stays collapsed and shows the toggle:

<<< DEMO ./demo/NavbarExpand.vue#template{vue-html}

Notes:

- Because of `container-type: inline-size`, the navbar's width cannot come from its content. Don't place it in a shrink-to-fit parent (an `inline-flex` box, a float, or an absolutely positioned box without a width); it would collapse to zero width. `fixed` and `sticky` navbars are fine.
- Bootstrap 6.0.0-alpha.2 applies the expanded row layout only to a `.container` or `.container-fluid` child. With a breakpoint `container` (for example `container="md"`, which renders `md:container`), the inner container keeps wrapping when expanded.

## Responsive drawer

In Bootstrap v6 the collapsible part of a navbar is a [drawer](./drawer): a native `<dialog class="drawer">` placed inside the navbar. While the navbar is collapsed, `BNavbarToggle` opens it as a drawer. Once the navbar is expanded, Bootstrap's CSS shows the closed drawer inline in the navbar (static, no header) and hides the toggle. The switch is pure CSS (the navbar's container query), so it renders the same on the server and needs no breakpoint in JavaScript.

### `BNavbarDrawer`

`BNavbarDrawer` is a `BDrawer` with the navbar defaults: a plain `.drawer` (no `responsive`), its content always rendered (no `lazy`, so the expanded navbar shows it, also in server-rendered HTML), and `placement` `'end'`. Without an `id`, it takes the navbar's drawer id, so a `BNavbarToggle` without `target` opens it:

<<< DEMO ./demo/NavbarDrawer.vue#template{vue-html}

All other `BDrawer` props, events, slots and exposed methods work the same (`title`, `placement`, `backdrop`, `v-model`, the `footer` slot, ...).

### With `BDrawer`

A `BDrawer` placed directly inside `BNavbar` gets the same navbar behavior: its content renders eagerly (`lazy` is ignored inside a navbar), and it registers with the navbar, so a `BNavbarToggle` without `target` opens it. When the drawer has its own `id`, set the toggle's `target` to it as well: the toggle renders before the drawer, so only `target` puts the right `aria-controls` in the server-rendered HTML.

<<< DEMO ./demo/NavbarOffcanvas.vue#template{vue-html}

Notes:

- Use a plain drawer inside a navbar: don't set `responsive`. A responsive drawer (`md:drawer`) switches on the **viewport** width, while the navbar expands on **its own** width; the two would disagree.
- The drawer must be a descendant of the navbar for Bootstrap's CSS to apply. `BDrawer` is a native `<dialog>` in the browser's top layer and is never teleported, so this is always the case.
- While the navbar is expanded, the drawer can't be opened (`show-prevented`), and it renders `role="presentation"` instead of the dialog semantics.
- When the navbar becomes expanded while the drawer is open (the window or the navbar's parent got wider), the drawer is hidden with trigger `'resize'`, as Bootstrap does: it watches the navbar with a `ResizeObserver`. If you prevent that `hide` event, the drawer stays open and keeps its dialog semantics (Bootstrap v6 alpha.2 does the same); Bootstrap's expanded-navbar CSS still lays it out inline without its header, so prefer letting it close.

### Closing on navigation

Clicking a link in the drawer doesn't close it (Bootstrap v6 relies on the page load). In a single-page app, close it yourself: bind `v-model` and set it to `false` when a link is clicked,

<<< DEMO ./demo/NavbarDrawerClose.vue#template{vue-html}

or after every route change:

```vue
<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { useRouter } from 'vue-router'

const drawerOpen = ref(false)
const stop = useRouter().afterEach(() => {
  drawerOpen.value = false
})
onBeforeUnmount(stop)
</script>

<template>
  <BNavbar expand="md">
    <BNavbarToggle />
    <BNavbarDrawer v-model="drawerOpen" title="Menu">…</BNavbarDrawer>
  </BNavbar>
</template>
```

[`useComponentToggle`](/docs/composables/useComponentToggle) with the drawer's id works too (`useComponentToggle('my-drawer').hide()`).

## `BNavbarToggle`

`BNavbarToggle` renders Bootstrap's `.btn-icon.navbar-toggler` button with the `.navbar-toggler-icon` hamburger. Inside a navbar it opens and closes the navbar's [drawer](#responsive-drawer) without any props. Set `target` to the id of another show/hide component (`BCollapse`, `BDrawer`, `BDialog`, …), including one outside the navbar. The toggle renders `aria-controls` with that id and `aria-expanded` with its state (also in server-rendered HTML), and hides itself once the navbar is expanded.

`BNavbarToggle` components are left-aligned by default, but should they follow a sibling element like `BNavbarBrand`, they'll automatically be aligned to the far right. Reversing your markup will reverse the placement of the toggler.

A `BCollapse` also works as the toggled content, but Bootstrap's CSS doesn't show a collapse inline when the navbar expands; set `:expand="false"` so the toggle is always shown:

<<< DEMO ./demo/NavbarOverview.vue#template{vue-html}

### Custom navbar toggle

You can supply your own toggle content (such as an icon) via the scoped default slot. The slot scope contains `visible`, which is `true` while the `target` is shown.

<<< DEMO ./demo/NavbarToggle.vue

## See also

- [`BDrawer`](./drawer) component
- `BCollapse` component
- `useComponentToggle` composable
- [Container queries](/docs/reference/container-queries)
- `BNav` documentation for additional components and sub-component aliases
  Refer to the Router support reference page for router-link specific props.

## Internationalization

<Internationalization />
