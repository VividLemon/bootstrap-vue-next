---
title: Menu
description: 'Menus are toggleable overlays for lists of links, actions and free content, positioned next to their toggle with Floating UI.'
migrationGuide: 'v100-bdropdown'
---

`BMenu` renders Bootstrap's Menu: a toggle button and a `.menu` panel next to it. The menu opens on click (or with the arrow keys), not on hover, and is positioned with [Floating UI](https://floating-ui.com/). It replaces the `BDropdown` component of earlier versions.

<<< DEMO ./demo/MenuOverview.vue#template{vue-html}

The component has no wrapper element: it renders the toggle and the `.menu` as siblings, exactly like Bootstrap's markup. Attributes that are not props (`class`, `style`, `aria-*`, listeners) go to the toggle, and `menu-attrs` targets the menu. There is no caret on the toggle; add an icon in the `button-content` slot if you want one.

## Toggle content

Use the `text` prop for plain text, or the `button-content` slot for icons and markup.

<<< DEMO ./demo/MenuToggleContent.vue#template{vue-html}

## Items

`BMenuItem` renders a `<button type="button" class="menu-item">`, or a link when `href` or `to` is set (it takes every [`BLink`](/docs/components/link) prop). Use `active` for the current item (it adds `aria-current="true"`), `disabled` for unavailable ones, and `color` (`{ theme }`) to theme an item.

<<< DEMO ./demo/MenuItems.vue#template{vue-html}

Clicking an item emits `click` and closes the menu, unless `auto-close` is `false` or `'outside'`.

### Icons

Put an icon in the item's `icon` slot and bind the slot's `props` on it, which adds the
`menu-item-icon` class and `aria-hidden`.

<<< DEMO ./demo/MenuIcons.vue#template{vue-html}

### Descriptions

The `description` prop (or slot) adds secondary text below the content.

<<< DEMO ./demo/MenuDescriptions.vue#template{vue-html}

### Selected

Setting `selected` to a boolean renders a check mark that is visible while it is `true`. Use it for single or multiple choice menus; leave it unset on items that are never selectable.

<<< DEMO ./demo/MenuSelected.vue

## Headers and dividers

`BMenuHeader` labels a group of items (an `<h6>` by default, see the `tag` prop) and `BMenuDivider` renders an `<hr class="menu-divider">`. Groups are a header followed by its items; there is no group wrapper.

<<< DEMO ./demo/MenuHeaders.vue#template{vue-html}

## Text

`BMenuText` places free-flowing text in the menu.

<<< DEMO ./demo/MenuText.vue#template{vue-html}

## Forms

Put a [`BForm`](/docs/components/form) in the menu. Clicks on form controls, and on anything inside a form in the menu, never close it. Use `auto-close="outside"` so the submit button keeps the menu open too.

<<< DEMO ./demo/MenuForm.vue#template{vue-html}

## Submenus

`BSubmenu` nests a menu inside a menu: a trigger item (the `text` prop or the `button-content` slot) and a nested `.menu` with its default slot. Submenus nest to any depth, open to the end side of their trigger (and flip when there is no room) and close together with the menu. Opening a submenu closes the open submenus next to it, and clicking an item inside one closes the whole menu like any other item.

<<< DEMO ./demo/MenuSubmenu.vue#template{vue-html}

By default a submenu opens when its trigger is hovered or clicked. Set `submenu-triggers` on the `BMenu` to `'hover'` or `'click'` to allow only one of them, or to `null` (or `[]`) to open submenus only from the keyboard. It takes the same shape as [`BPopover`'s `triggers`](/docs/components/popover#triggers). A hovered submenu closes `submenu-delay` milliseconds after the pointer leaves it (`{show: 0, hide: 100}` by default; a number sets both delays), and stays open while the pointer moves diagonally toward it. A single `BSubmenu` can override both with its own `triggers` and `delay`.

<<< DEMO ./demo/MenuSubmenuTrigger.vue#template{vue-html}

The nested menu is always in the DOM. To render something only while the submenu is open, use `visible` from its default slot. It turns `false` as soon as the submenu starts to close, so the content goes away before the fade-out ends, and it is mounted again on the next open.

<<< DEMO ./demo/MenuSubmenuVisible.vue#template{vue-html}

`BSubmenu` has no `activator` slot: its trigger is always a `button.menu-item`, which the keyboard navigation and the stacked layout rely on. Change what it shows with the `button-content` slot. Attributes and classes on `BSubmenu` go to the trigger.

### Stacked submenus

Below the `sm` breakpoint, and in a menu that scrolls (`scrollable`, or a menu [sized](#sizing-and-scrolling) to less than its content), there is no room for a submenu beside its parent, so it replaces the parent in place. Its first item is then a Back item (`.menu-back` > `button.menu-item`) that returns to the parent menu, and opening the submenu moves focus to it. <kbd>Esc</kbd> and <kbd>Left</kbd> also go back. Hovering does nothing in this layout, and a click opens even a submenu whose triggers are hover only.

The layout comes from Bootstrap's CSS: it sets `--bs-menu-stack-submenus: 1` on such menus (and `data-bs-menu-stacked` on a menu that scrolls), and `BSubmenu` reads it. The Back item is only shown in this layout. Its label is `back-text` (`'Back'` by default) or the `back-content` slot; set it once for all submenus through the `BSubmenu` component defaults (see [Internationalization](#internationalization)):

<<< DEMO ./demo/MenuSubmenuBack.vue#template{vue-html}

## Placement

`placement` takes a [Floating UI placement](https://floating-ui.com/docs/computePosition#placement): `top`, `bottom`, `left` or `right`, optionally with `-start` or `-end` (for example `bottom-end` or `right-start`). The default is `bottom-start`.

<<< DEMO ./demo/MenuPlacement.vue#template{vue-html}

When there is no room, the menu flips to the opposite side, then tries the other alignment, using Bootstrap's fallback order; when nothing fits it keeps the requested placement. It is also shifted to stay inside `boundary` (`clippingAncestors` by default, with `boundary-padding` around it). `no-flip` and `no-shift` turn those two steps off. The final placement is written to `data-bs-placement` on the menu, which Bootstrap's CSS uses for the opening animation's origin.

### Responsive placement

`responsive-placement` overrides `placement` from a breakpoint up. Resize the window to see this menu move to the side from the `md` breakpoint.

<<< DEMO ./demo/MenuResponsivePlacement.vue#template{vue-html}

### Offset

`offset` is the distance from the toggle in pixels (default `2`), or Floating UI's `{ mainAxis, crossAxis, alignmentAxis }` object.

<<< DEMO ./demo/MenuOffset.vue#template{vue-html}

### Reference, strategy and static display

- `reference` positions the menu against another element instead of the toggle: an id, a selector, an element or a component, as on `BPopover`.
- `strategy="fixed"` uses fixed positioning, which escapes `overflow: hidden` ancestors without moving the menu in the DOM.
- `display="static"` turns positioning off, for menus laid out by their container. Bootstrap 6's own JavaScript positions menus in navbars too, so a navbar does not need it.
- `floating-middleware` replaces the default Floating UI middleware (`offset`, `flip`, `shift`) with your own list.
- The exposed `update()` method recomputes the position of an open menu.

### Teleporting

The menu renders in place, next to its toggle. `teleport-to` moves it to another element (for example `body`) to escape clipping containers.

::: warning
A teleported menu renders **below** an open native dialog (`BDialog`, drawers): those sit in the browser's top layer, which covers everything outside them. Keep menus inside dialogs in place, and use `strategy="fixed"` if they are clipped.
:::

Server-side rendering: the menu renders hidden and is positioned on the client when it opens. An initially open menu (`v-model` or `visible`) renders with `.show` and moves to its computed position after hydration.

## Split button

A split button is a main button with its own action next to a toggle that opens the menu. Compose
it like Bootstrap does: put a `BButton` and a `BMenu` in a
[`BButtonGroup`](/docs/components/button-group), and render the toggle through the `activator` slot
with the `.menu-toggle-split` class (it tightens the padding). Inside a group, `BMenu` renders its
toggle and menu as direct children of the group, which is what `.btn-group` needs.

The main button is an ordinary `BButton`, so `href`, `to`, `type`, `disabled`, `variant` and
`color` work on it as anywhere else. Give the toggle a visually hidden label, since it only shows
an icon. `placement="bottom-end"` lines the menu up with the end of the group.

<<< DEMO ./demo/MenuSplit.vue#template{vue-html}

## Auto close

By default the menu closes on any click, except on its toggle and on form controls in the menu. `auto-close` changes that:

- `true`: any click closes it (default)
- `'inside'`: only clicks inside the menu
- `'outside'`: only clicks outside the menu
- `false`: only the toggle, <kbd>Esc</kbd> and the methods close it

Moving focus out of the menu with <kbd>Tab</kbd> also closes it (except with `false`). <kbd>Esc</kbd> always closes it. A click elsewhere on the page that opens the menu, through `v-model` or its methods, does not close it again. A click that asks to close the menu this way asks once: when your app prevents that `toggle` or `hide`, the menu stays open.

<<< DEMO ./demo/MenuAutoClose.vue#template{vue-html}

`hide` and `hidden` carry what closed the menu in `event.trigger`: `'click-outside'`, `'click-inside'`, `'item'`, `'esc'`, `'tab'`, `'toggle'`, `'disabled'`, or the value passed to `hide()`.

A click on the toggle emits `toggle` before `show` or `hide`, as `toggle()` does. Call `preventDefault()` on it to leave the menu as it is.

## Sizing and scrolling

An open menu is limited to the space left in its `boundary`: Floating UI's `size` step writes it to the `--bs-menu-available-width` and `--bs-menu-available-height` CSS variables, which Bootstrap's CSS uses as the menu's maximum width and height. Long labels wrap instead of overflowing the page, and a menu taller than the space it has gets `data-bs-menu-constrained` and scrolls (and then [stacks its submenus](#stacked-submenus)).

<<< DEMO ./demo/MenuLongContent.vue#template{vue-html}

`scrollable` caps the menu at a fixed height (`80dvh`, or the `--bs-menu-max-height` CSS variable) and always makes it scroll, whatever the room around it; sizing still applies on top, so the smaller of the two limits wins. `translucent` gives the menu a translucent background.

<<< DEMO ./demo/MenuTranslucentScrollable.vue#template{vue-html}

## Dark menus

Bootstrap v6 has no `.menu-dark` class: menus follow the color mode. Set `data-bs-theme="dark"` on the menu through `menu-attrs`, or on any ancestor of the toggle and the menu, for a dark menu on a light page (a [teleported](#teleporting) menu only inherits the attribute from ancestors of its new place):

<<< DEMO ./demo/MenuDark.vue#template{vue-html}

## CSS variables

Bootstrap styles the menu with CSS variables you can override on `.menu` (or through `menu-attrs`' `style`), for example `--bs-menu-bg`, `--bs-menu-color`, `--bs-menu-min-width`, `--bs-menu-max-height`, `--bs-menu-item-hover-bg` and `--bs-menu-item-active-bg`. The item focused from the keyboard (`:focus-visible`) uses `--bs-menu-item-focus-color` and `--bs-menu-item-focus-bg`, a high-contrast pair that follows the color mode; in forced-colors mode it uses the system highlight colors instead. `--bs-menu-available-width` and `--bs-menu-available-height` are written by the component while the menu is open (see [Sizing and scrolling](#sizing-and-scrolling)).

## Styling the toggle

The toggle is a [`BButton`](/docs/components/button): `variant` (default `solid`), `color` (default `{ theme: 'secondary' }`) and `size` style it, and attributes that are not props go to it.

<<< DEMO ./demo/MenuColorVariants.vue#template{vue-html}

<<< DEMO ./demo/MenuSizing.vue#template{vue-html}

## Custom toggle

The `activator` slot replaces the toggle with your own element. Bind the slot's `props` to it with `v-bind="props"`: they wire the click and keyboard handlers, `id`, `aria-expanded`, `aria-controls` and the `show` class.

[`BSubmenu`](#submenus) and [`BNavItemMenu`](/docs/components/nav#menus) have no `activator` slot. Fill their toggle with the `button-content` slot, and set attributes on it directly on `BSubmenu` or with `toggle-attrs` on `BNavItemMenu`.

<<< DEMO ./demo/MenuActivator.vue#template{vue-html}

## v-model and disabled

`v-model` shows and hides the menu. A `disabled` menu disables its toggle, cannot be opened by `v-model`, `show()`, `toggle()` or the keyboard, and renders closed even when `v-model` is true. When it becomes disabled it always closes: that `hide` event (trigger `'disabled'`) cannot be prevented.

<<< DEMO ./demo/MenuModel.vue

## Exposed methods

`show()`, `hide()`, `toggle()` and `update()` are available through a template ref.

<<< DEMO ./demo/MenuMethods.vue

## Lazy

With `lazy`, the menu's content is not rendered until the menu first opens; add `unmount-lazy` to remove it again after it closes. For navigation menus, keep `lazy` off so crawlers can follow the links.

<<< DEMO ./demo/MenuLazy.vue#template{vue-html}

## Accessibility

Menus follow Bootstrap's approach: they are generic disclosure panels, not ARIA menus. The toggle gets `aria-expanded` and `aria-controls` (pointing at the menu's id, `${id}-menu`), and no `menu` / `menuitem` roles are added, because menus often hold content (forms, text) that an ARIA menu cannot contain. Mark the current item with `active` (`aria-current="true"`).

If a menu holds only actions and you want ARIA menu semantics, set `role: 'menu'` in `menu-attrs`. The toggle then gets `aria-haspopup="menu"`, every `BMenuItem` becomes a `menuitem` (a `menuitemcheckbox` with `aria-checked` when it is selectable), and submenu triggers and nested menus get `menuitem` and `menu`. A `role` attribute on an item wins, for example `role="menuitemradio"` for a single choice. An ARIA menu may only hold items, dividers and groups, so leave headers, text and forms out of it:

<<< DEMO ./demo/MenuAriaMenu.vue#template{vue-html}

Submenu triggers always get `aria-haspopup` and `aria-expanded`, and `aria-controls` pointing at their nested menu.

For registering other elements as triggers (with [`useComponentToggle`](/docs/composables/useComponentToggle)), see [ARIA Trigger Registration for Component Visibility](/docs/reference/accessibility#aria-trigger-registration-for-component-visibility).

### Keyboard navigation

| Key                                   | Action                                                                                                    |
| ------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| <kbd>Down</kbd> / <kbd>Up</kbd>       | On the toggle: open the menu and focus the first / last item. In the menu: next / previous item (no wrap) |
| <kbd>Home</kbd> / <kbd>End</kbd>      | First / last item                                                                                         |
| <kbd>Right</kbd>                      | On a submenu trigger: open the submenu and focus its first item (<kbd>Left</kbd> in right-to-left pages)  |
| <kbd>Left</kbd>                       | In a submenu: close it and focus its trigger (<kbd>Right</kbd> in right-to-left pages)                    |
| <kbd>Esc</kbd>                        | Close the innermost open submenu, or the menu, and focus its trigger or toggle                            |
| <kbd>Tab</kbd> / <kbd>Shift+Tab</kbd> | Move through the menu's controls in order; leaving the menu closes it                                     |
| <kbd>Enter</kbd> / <kbd>Space</kbd>   | Activate the focused item, or open the focused submenu and focus its first item                           |

The arrow keys, <kbd>Home</kbd> and <kbd>End</kbd> only act on the toggle and on menu items: they keep their native behavior in inputs, selects, text areas, contenteditable elements and other content in the menu. Keys pressed while an input method (IME) is composing text are left to it. Disabled and hidden items are skipped, and the arrow keys move through one menu level at a time: moving away from an open submenu's trigger closes it. In [stacked submenus](#stacked-submenus) the Back item is the first item of the submenu.

## See also

- [`BNavItemMenu`](/docs/components/nav#menus) for menus inside `BNav` and `BNavbar`
- [Router Link Support](/docs/reference/router-links) for the router props of `BMenuItem`

## Internationalization

<Internationalization />
