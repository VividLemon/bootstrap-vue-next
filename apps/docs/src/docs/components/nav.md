---
title: Nav
description: >
  Navigation available in Bootstrap share general markup and styles, from the base `<BNav>` class
  to the `active` and `disabled` states. Swap modifier props to switch between each style.
---

<<< DEMO ./demo/NavOverview.vue#template{vue-html}

## Overview

The base `<BNav>` component is built with flexbox and provides a strong foundation for building all
types of navigation components. It includes some style overrides (for working with lists), some link
padding for larger hit areas, and basic disabled styling. No active states are included in the base
nav.

`<BNav>` supports the following child components:

- `<BNavItem>` for actionable links (or router-links)
- `<BNavItemMenu>` for menus
- `<BNavText>` for plain text content
- `<BNavForm>` for inline forms

Wrap it in `<BNavOverflow>` to move the items that don't fit into a "More" menu (see
[Overflow](#overflow)).

## Link appearance

Two style variations are supported: `tabs` and `pills`, which support `active` state styling. These
variants are mutually exclusive - use only one style or the other.

### Tab style

Make the nav look like tabs by setting the `tabs` prop.

<<< DEMO ./demo/NavTab.vue#template{vue-html}

### Pill style

Use the pill style by setting the `pills` prop.

<<< DEMO ./demo/NavPill.vue#template{vue-html}

### Small

Make the nav smaller by setting the `small` prop.

<<< DEMO ./demo/NavSmall.vue#template{vue-html}

## Fill and justify

Force your `<BNav>` content to extend the full available width.

### Fill

To proportionately fill all available space with your `<BNavItem>` components, set the `fill`
prop. Notice that all horizontal space is occupied, but not every nav item has the same width.

<<< DEMO ./demo/NavFill.vue#template{vue-html}

### Justified

For equal-width elements, set the `justified` prop instead. All horizontal space will be occupied by
nav links, but unlike `fill` above, every `<BNavItem>` will be the same width.

<<< DEMO ./demo/NavJustified.vue#template{vue-html}

## Alignment

To align your `<BNavItem>` components, use the `align` prop. Available values are those from
[`AlignmentJustifyContent`](/docs/types#alignment): `start`, `center`, `end`, `between`, `around`, and `evenly`.

<<< DEMO ./demo/NavAlignment.vue#template{vue-html}

## Vertical variation

By default `<BNav>` appear on a horizontal line. Stack your navigation by setting the `vertical`
prop.

<<< DEMO ./demo/NavVertical.vue#template{vue-html}

Vertical pills render Bootstrap v6's `nav-pills-vertical` class instead of `flex-column`, which
also stretches each item to the full width of the nav:

<<< DEMO ./demo/NavVerticalPills.vue#template{vue-html}

## Menus

Use `<BNavItemMenu>` to place a [menu](/docs/components/menu) in your nav. It renders an
`li.nav-item` with a `button.nav-link` toggle and the `.menu`, and takes the
[`BMenu`](/docs/components/menu) props (`placement`, `auto-close`, `lazy`, `submenu-triggers`, ...),
except the toggle's button styling (`variant`, `color`, `size`), plus its emits, exposed methods and slots
(except `activator`). The `li`, the toggle and the menu get `.show` while the menu is open.

<<< DEMO ./demo/NavMenu.vue#template{vue-html}

`<BNavItemMenu>` has no `activator` slot, unlike `BMenu`: its toggle is always the `button.nav-link`.
Change what it shows with the `button-content` slot, and its attributes with `toggle-attrs`.

Attributes and classes on `BNavItemMenu` go to the `li.nav-item`; use `toggle-attrs` for the
toggle and `menu-attrs` for the menu. The demo above renders HTML similar to:

<<< FRAGMENT ./demo/NavMenu.html#template

Use [`BMenuItem`, `BMenuHeader`, `BMenuText`, `BMenuDivider` and `BSubmenu`](/docs/components/menu)
inside it. The default slot is scoped with `id`, `visible`, `show()`, `hide()` and `toggle()`, and
the `button-content` slot replaces the toggle's text. The keyboard works as in `BMenu`: <kbd>↓</kbd>
or <kbd>↑</kbd> on the toggle opens the menu and focuses its first or last item, and
<kbd>Esc</kbd> closes it and returns focus to the toggle.

With `tabs`, the toggle of an open menu takes the active tab styling:

<<< DEMO ./demo/NavMenuTabs.vue#template{vue-html}

## Overflow

Wrap a `<BNav>` in `<BNavOverflow>` to move the items that don't fit on one line into a "More"
menu at the end of the nav (Bootstrap v6's Nav overflow, the Priority+ pattern). It follows the
wrapper's width, not the viewport's: the wrapper (`div.nav-overflow`) is a container query
container that fills the space it is given, and a `ResizeObserver` on it measures the items again
whenever it resizes. Items leave from the end of the nav and come back as space allows.

<<< DEMO ./demo/NavOverflow.vue#template{vue-html}

The More item is `li.nav-item.nav-overflow-item` with a `button.nav-link.nav-overflow-toggle` and a
`.nav-overflow-menu.menu`, added at the end of the nav once it is mounted and hidden (`.d-none`)
while everything fits. An overflowed item stays in the nav, hidden with `data-bs-nav-overflow="true"`, and a copy of
it renders in the menu: a [`BMenuItem`](/docs/components/menu) with the same link props, `active`
and `disabled` state and content for a `<BNavItem>` (its `click` event still fires), and a
[`BSubmenu`](/docs/components/menu#submenus) for a `<BNavItemMenu>`. `<BNavText>` and `<BNavForm>`
never overflow, and their width is taken off the space for the other items. Attributes and classes
on `<BNavOverflow>` go to the wrapper.

### Nav styles

Tabs, pills and underline navs all work. Active and disabled items keep their state in the menu.

<<< DEMO ./demo/NavOverflowTabs.vue#template{vue-html}

### Keep items visible

Items with `keep` never move to the menu (they get Bootstrap's `.nav-overflow-keep`), and their
width comes off the space first. Use it for the current page or a call to action.

<<< DEMO ./demo/NavOverflowKeep.vue#template{vue-html}

### With menus

An overflowed `<BNavItemMenu>` closes, and its menu content moves into a submenu of the More menu
(its `button-content` slot or `text` is the submenu trigger), nested submenus included. The item's
own menu content is unmounted while it is overflowed, so the content exists once: state inside
it (a form field's value, for example) resets when the item moves in or out. Its default slot
scope is then about the submenu: `visible` is `true` while the submenu is open, and `hide()` closes
only the submenu. A click on a button in the submenu still closes the whole More menu, as in any
menu; use `@click.stop="hide()"` to keep the More menu open.

<<< DEMO ./demo/NavOverflowMenus.vue#template{vue-html}

### In a navbar

`<BNavbarNav>` works the same way, and gets `.nav` inside `<BNavOverflow>`, as Bootstrap's markup
(`ul.nav.navbar-nav`) expects. The wrapper takes the free space next to the brand.

<<< DEMO ./demo/NavOverflowNavbar.vue#template{vue-html}

### Customizing the toggle

`more-text` sets the toggle's text (default `'More'`) and `icon-placement` puts the icon before
(`'start'`, the default) or after it (`'end'`). An empty `more-text` renders the icon only, named
with `aria-label="More"`; name it otherwise with `toggle-attrs` (`{'aria-label': 'Show more links'}`).
The `more-icon` slot replaces the three-dots icon, and the `button-content` slot replaces the whole
toggle content (scoped with `overflowCount`). `menu-placement` (default `'bottom-end'`),
`menu-strategy` (`'fixed'` escapes an ancestor that clips the menu) and `menu-attrs` set up the
menu.

<<< DEMO ./demo/NavOverflowToggle.vue#template{vue-html}

### Minimum visible items and collapse all

`threshold` keeps at least that many items visible (counting from the start, `keep` items
included), even when they don't fit. `collapse-below` moves every item except `keep` ones into the
menu while the wrapper is narrower than a width in pixels or a breakpoint (`'md'` is 768px); above
it, the nav overflows item by item again. As in Bootstrap, the `overflow` event
reports `{overflowCount, visibleCount}` after every measurement that leaves items in the menu, so it
repeats while the wrapper resizes and does not fire when nothing overflows.

<<< DEMO ./demo/NavOverflowCollapse.vue#template{vue-html}

Resizing the wrapper, adding or removing items, and changing `keep`, `threshold` or
`collapse-below` measure again. When an item changes width without any of those (its text changes,
a web font loads), call the exposed `update()`.

### Keyboard and focus

Hidden items are out of the tab order, and the More toggle is in it after the last visible item.
The More menu works as any [menu](/docs/components/menu#keyboard-navigation): <kbd>↓</kbd> / <kbd>↑</kbd> open
it and move between the items, <kbd>→</kbd> (<kbd>←</kbd> in RTL) opens a submenu, <kbd>Esc</kbd>
closes it. Every measurement closes the More menu (as in Bootstrap), and focus stays in the nav: a focused item that moves into the menu hands focus to the More toggle, and a focused copy
whose item comes back hands focus to that item. Right-to-left pages need nothing else: the More
item sits at the inline end and the menu aligns to it.

### Server rendering

The server renders the wrapper without `.nav-overflow-initialized`, no item overflowed and no More
item. Until the client measures (right after mounting), Bootstrap's CSS keeps the nav `visibility: hidden` with
`overflow: clip`, so no item flashes and no scrollbar appears, and hydration matches. The trade-off,
as in Bootstrap, is an empty nav bar until the page hydrates.

::: info Differences from Bootstrap
Bootstrap clones the overflowed links and moves the item's `.menu` into the More menu;
`<BNavOverflow>` re-renders them from the items' props and slots instead, since Vue owns those
nodes. The More toggle is always rendered by the nav (there is no author-written toggle or
`[data-bs-overflow-icon]` element: use the `button-content` and `more-icon` slots), and
`collapse-below` resolves breakpoint names from the library's breakpoints (not the `--bs-breakpoint-*` CSS
variables). A copy of an item without `href` or `to` is a `button`, not a link to `#`. Only one nav
per `<BNavOverflow>` overflows; a second one logs a warning in development. Overflow is not available in
`<BTabs>`.
:::

## Nav text content

Use the `<BNavText>` child component to place plain text content into the nav:

<<< DEMO ./demo/NavText.vue#template{vue-html}

## Nav inline forms

Use the `<BNavForm>` child component to place an _inline_ form into the nav:

<<< DEMO ./demo/NavInlineForm.vue

Refer to the [`<BForm>` inline](/docs/components/form#inline-form) documentation for additional
details on placing form controls.

## Tabbed local content support

See the [`<BTabs>`](/docs/components/tabs) component for creating tabbable panes of local content
(not suited for navigation).

## Card integration

Use a `<BNav>` in a [`<BCard>`](/docs/components/card) header, by enabling the `card-header` prop
on `<BNav>` and setting either the `pills` or `tabs` props. With `tabs` it adds the
`card-header-tabs` class; Bootstrap v6 has no `card-header-pills` class, so pills inside a card
header render with their regular styling:

**Tabs style:**

<<< DEMO ./demo/NavTabCard.vue#template{vue-html}

**Pill style:**

<<< DEMO ./demo/NavPillCard.vue#template{vue-html}

**Plain style:**

The `card-header` prop is only needed when you are applying `tabs` style. Note that Bootstrap
does not have special card header styling for plain style nav items.

<<< DEMO ./demo/NavPlainCard.vue#template{vue-html}

The `card-header` prop has no styling effect if the `<BNav>` is in `vertical` mode.

### Using with Vue Router

Have your card `<BNav>` control vue router nested routes via `<RouterView>` or `<NuxtPage>`
components, to create tabbed content that changes with route URL:

<<< FRAGMENT ./demo/NavRouter.vue#template{vue-html}

::: info
Vue Router does not support defining active routes with hashes (`#`), which is why you must
define the "tab" content as child routes.
:::

**Example router config for above:**

<!-- eslint-disable no-unused-vars, no-undef -->

<<< FRAGMENT ./demo/NavRouter.js

One can also use Vue Router
[named routes](https://router.vuejs.org/guide/essentials/named-routes.html#named-routes) and/or
route params instead of path based routes.

For more details see:

- [Vue Router `<RouterView>`](https://router.vuejs.org/api/#router-view)
- [Nuxt `<NuxtPage>`](https://nuxt.com/docs/api/components/nuxt-page)

## Internationalization

<Internationalization />
