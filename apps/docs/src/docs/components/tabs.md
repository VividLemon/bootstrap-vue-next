---
title: Tabs
description: >
  Create a widget of tabbable panes of _local content_. The tabs component is built upon navs and
  cards internally, and provides full keyboard navigation control of the tabs.
---

For navigation based tabs (i.e. tabs that would change the URL), use the
[`<BNav>`](/docs/components/nav) component instead.

## Basic usage

<<< DEMO ./demo/TabsOverview.vue#template{vue-html}

::: info
You should supply each child `<BTab>` component a unique `key` value if dynamically adding
or removing `<BTab>` components (i.e. `v-if` or for loops). The `key` attribute is a special Vue
attribute, see the [Vue docs](https://vuejs.org/api/built-in-special-attributes.html#key) for details.
:::

## Cards integration

Tabs support integrating with Bootstrap cards. Just add the `card` property to `<BTabs>` and place
it inside a `<BCard>` component. Note that you should add the`no-body` prop on the `<BCard>`
component in order to properly decorate the card header and remove the extra padding introduced by
`card-body`.

<<< DEMO ./demo/TabsCards.vue#template{vue-html}

When `<BTabs>` is in `card` mode, each `<BTab>` sub-component will automatically have the
`card-body` class applied (this class provides the padding around the tab content). To disable the
`card-body` class, set the `no-body` prop on the `<BTab>` sub component.

<<< DEMO ./demo/TabsPictures.vue#template{vue-html}

::: tip
Setting the `no-body` prop on `<BTab>` will have no affect when `<BTabs>` is not in
`card` mode (as the `card-body` class is only set when in `card` mode).
:::

Refer to the [Cards documentation](/docs/components/card) for more details on card components.

## Pills variant

Tabs use the `tabs` styling by default. Just add `pills` property to `<BTabs>` for the pill style
variant.

<<< DEMO ./demo/TabsPills.vue#template{vue-html}

## Fill and justify

Force your `<BTabs>` controls to extend the full available width.

### Fill

To proportionately fill all available space with your tab controls, set the `fill` prop. Notice that
all horizontal space is occupied, but not every control has the same width.

<<< DEMO ./demo/TabsFill.vue#template{vue-html}

### Justified

For equal-width controls, use the `justified` prop instead. All horizontal space will be occupied by
the controls, but unlike using `fill` above, every control will be the same width.

<<< DEMO ./demo/TabsJustified.vue#template{vue-html}

## Alignment

To align your tab controls, use the `align` prop. Available values are `start`, `center`, `end`, `between`, `around`, and `evenly`.

<<< DEMO ./demo/TabsAlignment.vue#template{vue-html}

## Bottom placement of tab controls

Visually move the tab controls to the bottom by setting the prop `end`.

<<< DEMO ./demo/TabsBottom.vue#template{vue-html}

::: warning

- Bottom placement visually works best with the `pills` variant. When using the default `tabs`
  variant, you may want to provide your own custom styling classes, as Bootstrap CSS assumes the
  tabs will always be placed on the top of the tabs content.
- To provide a better user experience with bottom placed controls, ensure that the content of each
  tab pane is the same height and fits completely within the visible viewport, otherwise the user
  will need to scroll up to read the start of the tabbed content.

:::

## Vertical tabs

Have the tab controls placed on the lefthand side by setting the `vertical` prop to `true`. Vertical
tabs work with or without `card` mode enabled.

<<< DEMO ./demo/TabsVertical.vue#template{vue-html}

Visually move the tab controls to the right hand side by setting the `end` prop:

<<< DEMO ./demo/TabsVerticalEnd.vue#template{vue-html}

The width of the vertical tab controls will expand to fit the width of the tab title. To control the
width, set a [width utility class](/docs/reference/size-props-and-classes) on the controls wrapper
via the `nav-wrapper-attrs` prop (e.g. `:nav-wrapper-attrs="{class: 'w-25'}"`). You can use values
such as `w-25` (25% width), `w-50` (50% width), etc., or column classes such as `col-2`, `col-3`,
etc.

<<< DEMO ./demo/TabsVerticalWidth.vue#template{vue-html}

Vertical placement visually works best with the `pills` variant, which renders Bootstrap v6's
`nav-pills-vertical` class (every control stretches to the full width of the wrapper). Other
variants stack with `flex-column`. When using the default `tabs` variant, you may want to provide
your own custom styling classes, as Bootstrap CSS assumes the tab controls will always be placed on
the top of the tabs content.

::: info
Overflowing text may occur if your width is narrower than the tab title. You may need
additional custom styling.
:::

## Active attributes

To apply classes (or any other attributes) to the currently active control or tab use the
`active-nav-link-attrs` and `active-tab-attrs` props. The matching `inactive-*-attrs` props target
the inactive ones, and `nav-link-attrs` / `tab-attrs` apply to all of them. `class` and `style`
merge with the component's own.

<<< DEMO ./demo/TabsActive.vue#template{vue-html}

## Fade animation

The newly active tab pane fades in by default, using Bootstrap v6's native CSS transition (the
outgoing pane is hidden at once). Disable it with the `no-transition` prop, which adds the
`tab-pane-instant` class to each pane. Adjust the motion with the `--bs-tab-pane-transition-duration`
and `--bs-tab-pane-transition-timing` CSS variables.

## Add tabs without content

If you want to add extra tabs that do not have any content, you can put them in `tabs-start` or
`tabs-end` slot(s):

<<< DEMO ./demo/TabsEmpty.vue#template{vue-html}

Use the `tabs-start` slot to place extra tab buttons before the content tab buttons, and use the
`tabs-end` slot to place extra tab buttons after the content tab buttons.

::: info
Extra (contentless) tab buttons should be a `<BNavItem>` or have a root element of
`<li>` and class `nav-item` for proper rendering and semantic markup.
:::

## Add custom content to tab title

If you want to add custom content to tab title, like HTML code, icons, or another non-interactive
Vue component, this possible by using `title` slot of `<BTab>`.

<<< DEMO ./demo/TabsCustom.vue#template{vue-html}

::: warning
**Do not** place interactive elements/components inside the title slot. The tab button is a link
which does not support child interactive elements per the HTML5 spec.
:::

## Apply custom attributes to the generated nav-tabs or pills

The tab selectors are based on Bootstrap's `nav` markup (i.e.
`ul.nav > li.nav-item > button.nav-link`). In some situations, you may want to add classes or other
attributes to the `<li>` (nav-item) and/or the `<button>` (nav-link) on a per tab basis. To do so,
pass an attributes object to the `title-item-attrs` prop (for the `<li>` element) or the
`title-link-attrs` prop (for the `<button>` element), e.g. `:title-link-attrs="{class: 'fw-bold'}"`.
`class` and `style` merge with the component's own.

::: info
The `active` class is automatically applied to the active tab's `<button>` element. You may
need to accommodate your custom classes for this.
:::

<<< DEMO ./demo/TabsCustomLinks.vue{vue-html}

## Lazy loading tab content

Sometimes it's preferred to load components & data only when activating a tab, instead of loading
all tabs (and associated data) when rendering the `<BTabs>` set.

Individual `<BTab>` components can be lazy loaded via the `lazy` prop, which when set doesn't mount
the content of the `<BTab>` until it is activated (shown):

<<< DEMO ./demo/TabsLazy.vue#template{vue-html}

By default, once the tab is activated, the content will remain mounted. To un-mounted the content
when the tab is deactivated (hidden) use the `unmount-lazy` prop.

<<< DEMO ./demo/TabsUnmountLazy.vue#template{vue-html}

One can also make all tab's lazy by setting the `lazy` prop on the parent `<BTabs>` component:

<<< DEMO ./demo/TabsLazyAll.vue#template{vue-html}

## Activating a tab from the URL hash

Set the `hash` prop on `<BTabs>` to activate the tab whose pane `id` is the URL fragment (`#…`),
like Bootstrap's `data-bs-hash`. To opt in only some panes, set `hash` on those `<BTab>` instead.

- The fragment is read after mount and again on every `hashchange` (a link click, back / forward).
  The server render and the first client render never read it, so there is no hydration mismatch.
- It goes through `v-model`: the model updates, and `activate-tab` can still cancel it. Disabled
  tabs are skipped.
- It only reads the URL, unless you set [`hash="write"`](#writing-the-active-tab-to-the-url).
  Activating a tab (by click, keyboard or `v-model`) never changes the fragment, and a fragment that
  names nothing leaves the active tab as it is.
- The tab button is scrolled into view first, then the pane once it is active.

Give each pane an explicit `id`, so the links stay stable.

<<< DEMO ./demo/TabsHash.vue#template{vue-html}

### Writing the active tab to the URL

Set `hash="write"` to also put the active pane's `id` in the URL, so a reload or a copied link opens
the same tab. It works on `<BTabs>` for every pane, or on single `<BTab>`s. Bootstrap's `data-bs-hash`
has no such mode.

<<< DEMO ./demo/TabsHashWrite.vue#template{vue-html}

- Every activation is written: a click, the keyboard, a `v-model` change, or the fallback when the
  active tab is removed. The tab that is selected first is not, so opening a page never changes its
  URL.
- The current history entry is replaced. Choosing tabs adds no steps to the back button, and the page
  does not scroll.
- Activating a tab without an `id`, or one that does not write, removes the fragment if it names a
  writing pane of the same `<BTabs>`. Any other fragment stays.
- A URL has one fragment. When several components on a page write it (`<BTabs>` or
  [`<BCollapse>`](/docs/components/collapse#writing-the-open-collapse-to-the-url)), the last one that
  changed wins, and only that one is restored on reload. The others keep their state.

**With `vue-router`**, the fragment is replaced through the router's history, so the router keeps it
when you navigate away and back. In hash mode (`createWebHashHistory`) it comes after the route:
`#/page#my-tab`. It is not a navigation: no guard or `scrollBehavior` runs, and `route.hash` keeps its
value until the next navigation. To have the tab in the route, bind `v-model` to it instead of using
`hash`.

A `<RouterLink>` to a fragment of the current page fires no `hashchange`, so it does not activate the
tab. Set the `v-model` instead.

## Keyboard navigation

Keyboard navigation is enabled by default for ARIA compliance with tablists when a tab button has
focus.

| Keypress                                                              | Action                                         |
| --------------------------------------------------------------------- | ---------------------------------------------- |
| <kbd>Left</kbd> or <kbd>Up</kbd>                                      | Activate the previous non-disabled tab         |
| <kbd>Right</kbd> or <kbd>Down</kbd>                                   | Activate the next non-disabled tab             |
| <kbd>Shift</kbd>+<kbd>Left</kbd> or <kbd>Shift</kbd>+<kbd>Up</kbd>    | Activate the first non-disabled tab            |
| <kbd>Home</kbd>                                                       | Activate the first non-disabled tab            |
| <kbd>Shift</kbd>+<kbd>Right</kbd> or <kbd>Shift</kbd>+<kbd>Down</kbd> | Activate the last non-disabled tab             |
| <kbd>End</kbd>                                                        | Activate the last non-disabled tab             |
| <kbd>Tab</kbd>                                                        | Move focus to the active tab content           |
| <kbd>Shift</kbd>+<kbd>Tab</kbd>                                       | Move focus to the previous control on the page |

Disable keyboard navigation by setting the prop `no-key-nav`. Behavior will now default to regular
browser navigation with TAB key.

| Keypress                             | Action                                                 |
| ------------------------------------ | ------------------------------------------------------ |
| <kbd>Tab</kbd>                       | Move to the next tab button or control on the page     |
| <kbd>Shift</kbd>+<kbd>Tab</kbd>      | Move to the previous tab button or control on the page |
| <kbd>Enter</kbd> or <kbd>Space</kbd> | Activate current focused button's tab                  |

## Programmatically activating and deactivating tabs

The `<BTabs>` `v-model` holds the active tab's key, and it is the one way to choose a tab: set it to
a tab's key to activate that tab, and compare it with a tab's key to know whether that tab is
active. The key is the tab's `value` prop (a `string` or `number`), else its
`id`. A `<BTab>` with neither gets a generated id, and the `v-model` emits it, so give each tab a
`value` when you want to set the model yourself.

`value` only has to be unique within its `<BTabs>`, while an `id` must be unique in the page. The
`value` never becomes a DOM id: the pane `id`, the button `id`, `aria-controls` / `aria-labelledby`
and the [URL hash](#activating-a-tab-from-the-url-hash) keep using `id`. When two tabs have the same key, the first one is
selected.

- With no `v-model` value, or one that names a disabled tab, the first enabled tab is shown.
- A `v-model` value that no tab has is kept while there are no tabs at all (for example tabs loaded
  asynchronously), and its tab is shown when it arrives. Once there are tabs, an unknown key shows
  the first enabled tab.
- When the active tab is removed or disabled, the first enabled tab becomes active.
- The `v-model` follows the active tab: a generated id or a fallback is emitted. Changing the active
  tab's `value` (or `id`) leaves the model with a key no tab has, so the first enabled tab becomes
  active; update the `v-model` along with the key if that tab should stay active.

There is no index model, and neither `<BTabs>` nor `<BTab>` exposes methods to activate tabs. To
build "previous" / "next" controls, keep the tab values in your own list and set the `v-model` from it
(see the example below). The keyboard moves through the tab buttons as they are shown.

The tab buttons always follow the order the `<BTab>` components are written in, also when tabs are
added, removed, replaced or reordered later (for example with `unshift` or a sort on a `v-for` list),
and when a component of yours renders the `<BTab>`. The keyboard and the fallback to the first enabled
tab use the same order. A change of order alone never changes the active tab or the `v-model`.

With server-side rendering, the server renders the tab panes, with the active one shown, and the
tab buttons render once the tabs exist on the client.

## Preventing a `<BTab>` from being activated

To prevent a tab from activating, simply set the `disabled` prop on the `<BTab>` component.

To react to a click on one tab's button, listen for `click` on its `<BTab>`. Calling
`event.preventDefault()` in a listener keeps the tab from being activated. A keyboard move or a
`v-model` change does not emit it.

Alternatively, you can listen for the `activate-tab` event on `<BTabs>`, which provides an option to prevent the
tab from activating. It is emitted when `<BTabs>` itself activates a tab: a click, the keyboard, or
the URL hash. A `v-model` change from the parent is applied as it is, without the event, and so is
the fallback to the first enabled tab. Its single payload object has the following properties:

- `newValue`: The key of the tab that is going to be activated
- `prevValue`: The key of the currently active tab (`null` when no tab is active)
- `event`: The `BvEvent` object. Call `bvEvent.preventDefault()` to prevent the tab from being
  activated

For accessibility reasons, when using the `activate-tab` event to prevent a tab from activating, you
should provide some means of notification to the user as to why the tab is not able to be activated.
It is recommended to use the `disabled` attribute on the `<BTab>` component instead of using the
`activate-tab` event (as `disabled` is more intuitive for screen reader users).

## Advanced examples

### External controls using `v-model`

<<< DEMO ./demo/TabsModelControl.vue

### Dynamic tabs + tabs-end slot

<<< DEMO ./demo/TabsDynamic.vue
