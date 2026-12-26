# Slot scopes review (2026-12-24)

Should any slot expose more in its scope? This review went through every slot of every component: 233 slots in 101 components.

**Result: 3 fields added, everything else rejected. Nothing waits for an open PR.**

| Added                                                 | Slot                                                                    |
| ----------------------------------------------------- | ----------------------------------------------------------------------- |
| [`allRowsSelected: boolean`](#btable-allrowsselected) | `BTable` `#head(key)`, `#head()`, `#foot(key)`, `#foot()`, `#thead-top` |
| [`visible: boolean`](#bsubmenu-visible)               | `BSubmenu` default                                                      |
| [`inline: boolean`](#bdrawer--bnavbardrawer-inline)   | `BDrawer`, `BNavbarDrawer`, all slots                                   |

## The bar

A field is added only if all of these hold. "Might be handy", "another library has it" and "for consistency" are not reasons on their own.

- There is a concrete use, shown by a template that needs it.
- The parent can't easily do the same with `v-model`, props, events, a template ref, CSS or its own data.
- It belongs in this slot, with the name and type other scopes use for the same thing.
- It is worth a stable public field, the extra renders, and any wrong or late values (for example on the server).

15 cases were written first. A reviewer who hadn't written them then tried to reject each one against the code, and looked for missing fields on its own. It found none.

Element attributes, listeners and refs are not part of this review: they go under `props` (see [`SLOTS.md`](./SLOTS.md) and [`SLOT_PROPS_AUDIT.md`](./SLOT_PROPS_AUDIT.md)).

## Added

### `BTable`: `allRowsSelected`

```vue-html
<template #head(selected)="{ allRowsSelected, selectAllRows, clearSelected }">
  <BFormCheckbox
    :model-value="allRowsSelected"
    :indeterminate="!allRowsSelected && selected.length > 0"
    @update:model-value="allRowsSelected ? clearSelected() : selectAllRows()"
  />
</template>
```

- **Use:** the select-all checkbox. The scope already had both actions, but not the state that decides which one to call.
- **Why not the parent:** `selected.length === items.length` is wrong once a filter is set or the selection holds hidden items. The correct version goes through a template ref, compares every exposed item with `selection.has`, needs its own check for an empty table, and is always `false` on the server.
- **Meaning:** `true` when there is at least one item and everything `selectAllRows` selects is selected, on all pages. Selected items that the filter hides don't count. `false` when the table isn't `selectable`. In `single` mode it is `true` only if the table has one row and it is selected. With a provider that does the paging, it covers the loaded page.
- **Cost:** one computed for the whole table, linear in items plus selection, and skipped when the table isn't `selectable` or nothing is selected.

### `BSubmenu`: `visible`

```vue-html
<BSubmenu text="Recent files">
  <template #default="{ visible }"><RecentFiles v-if="visible" /></template>
</BSubmenu>
```

- **Use:** render expensive content only while the submenu is open.
- **Why not the parent:** `BSubmenu` has no `v-model` and no events, and exposes only `show` and `hide`. Nothing tells the parent that it is open.
- **Meaning:** `true` as soon as it opens, `false` as soon as it starts to close, `false` on the server. With `v-if`, the content goes away before the fade-out ends and is mounted again on every open.
- **Cost:** the default slot renders again when the submenu opens or closes. If "render once, on first open" turns out to be the main need, a `lazy` prop would fit better.

### `BDrawer` / `BNavbarDrawer`: `inline`

```vue-html
<BDrawer v-model="show" responsive="lg" title="Filters">
  <template #default="{ inline, close }">
    <BFormCheckbox v-model="inStock">In stock</BFormCheckbox>
    <BButton v-if="!inline" @click="close">Show results</BButton>
  </template>
</BDrawer>
```

- **Use:** content that differs between the drawer and the same content in the page (a `responsive` drawer, or a drawer in an expanded navbar).
- **Why not the parent:** no event or exposed state tells it. In a navbar the switch depends on the navbar's own width, so a media query can be wrong.
- **Meaning:** `true` while the CSS renders the drawer in the page. All slots get it. `false` on the server and until mounted, so a large screen renders the drawer version first and then switches. The docs recommend CSS where it is enough.
- **Decision:** the review found it borderline and recommended leaving it out. The maintainer chose to add it (2026-12-24).
- **Cost:** the slots render again when the drawer switches.

## Rejected

| Slot                                                                       | Field                        | Why                                                                                                                                             |
| -------------------------------------------------------------------------- | ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `BTable` header and footer slots                                           | `someRowsSelected`           | `!allRowsSelected && selected.length > 0`. The name could also be read as "all" included                                                        |
| `BTable` `#head(key)`, `#foot(key)`                                        | `sortOrder`                  | `sortBy.find((s) => s.key === field.key)?.order` with `v-model:sort-by`. The docs demo read `thAttrs['aria-sort']` instead, and now does this   |
| `BTable`, `BTableLite` `#table-caption`                                    | `items`                      | Exposed on the table; for `BTableLite` it is the parent's own prop. With provider paging it would be one page, not the total                    |
| `BTable` `#custom-foot`                                                    | all filtered items           | Exposed as `items`                                                                                                                              |
| `BSubmenu` `#button-content`, `BMenu` and `BNavItemMenu` `#button-content` | `visible`                    | CSS on `aria-expanded` swaps an icon. The menus also have `v-model`                                                                             |
| `BSubmenu` default                                                         | `hide`                       | Exposed. Closing this way doesn't return focus to the trigger either                                                                            |
| `BAlert`, `BToast`                                                         | `remainingMs`                | `@close-countdown`. Every slot would render on each tick, and a changing number inside an assertive live region can be read out again and again |
| `BAlert`, `BToast`                                                         | `pause`, `resume`            | Exposed, and hovering pauses. Leaving the toast resumes it, so a pause button wouldn't hold                                                     |
| `BTab` `#title`                                                            | `active`                     | `v-model` on `BTabs` plus `value`, or CSS on `.active`                                                                                          |
| `BStepperItem` default                                                     | `active`, `current`, `index` | The parent owns the step index                                                                                                                  |
| `BLink`, `BNavItem`, `BListGroupItem` default                              | `isActive`, `isExactActive`  | Only known for router links, so it would be wrong for all others. `useLink`, `useRoute` or CSS on `.router-link-active`                         |
| `BFormFile` `#file-name`                                                   | `remove(index)`              | Filter the `v-model`. The slot also sits inside a control that opens the file dialog on click                                                   |
| `BFormSpinbutton` `#increment`, `#decrement`                               | `atLimit`                    | The parent has the value, `min`, `max`, `step` and `wrap`                                                                                       |
| `BAccordionItem` default                                                   | `open`                       | `v-model`, and `lazy` for content that should wait                                                                                              |
| `BCombobox` `#no-results`                                                  | `hide`                       | Exposed                                                                                                                                         |
| `BCombobox` `#option`                                                      | `query`                      | `v-model:query`                                                                                                                                 |
| `BFormCheckboxGroup`, `BFormRadioGroup` `#option`                          | `selected`                   | `v-model`                                                                                                                                       |

## Found on the way, not fixed here

- **`BTable` can't unselect a row** when `v-model:selected-items` is a plain `ref([])`, the items are not reactive and there is no `primary-key`. `remove` compares with `!==`, and the ref holds reactive proxies of the items, so nothing matches. Clicking a selected row, `selection.unselect` and `selection.toggle` don't remove it, and the rows then show as unselected while the selection still holds them. The select-all demo uses `shallowRef`, which works. Row expansion has the same cause: with a plain `ref([items[2]])`, as in the row details demo, expanding another row collapses the third.
- **`BNavOverflow`:** a `BNavItemMenu` that moves into the More menu gets the More menu's scope in its default slot. `visible` is then `true` while its own submenu is closed, and `hide` closes the whole More menu. `BSubmenu`'s new `visible` makes the first half fixable.
- **`BTable` `#custom-body`:** typed (inherited from `BTableLite`), but `BTable` uses that slot itself and never renders the user's.
- **`BTable` `selectedItems`:** typed as items, but it holds primary keys when `primary-key` is set. A typed `ref<number[]>` then makes TypeScript infer the wrong item type.

## Every slot

"Show / hide scope" is `id, show, hide, toggle, active, visible`. Components with a PR number were checked against that PR's version; the scope shown is the one on this branch. "No candidate" means neither pass found a field with a real use.

| Component                       | Slots                                                            | Scope                                                                               | Verdict                                                                |
| ------------------------------- | ---------------------------------------------------------------- | ----------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| `BAccordion` (#249)             | default                                                          | none                                                                                | No candidate                                                           |
| `BAccordionItem` (#249)         | default                                                          | none                                                                                | Rejected: `open`                                                       |
| `BAccordionItem` (#249)         | `#icon`, `#title`                                                | `open`                                                                              | No candidate                                                           |
| `BAlert`                        | default, `#title`, `#close`                                      | `id, show, hide, toggle, active, visible`                                           | Rejected: `remainingMs`, `pause`, `resume`                             |
| `BAlert`                        | `#close-wrapper`                                                 | `id, show, hide, toggle, active, visible, props`                                    | Rejected: `remainingMs`, `pause`, `resume`                             |
| `BApp` (#264)                   | default                                                          | none                                                                                | No candidate                                                           |
| `BAspect`                       | default                                                          | none                                                                                | No candidate                                                           |
| `BAvatar` (#266)                | default                                                          | none                                                                                | No candidate                                                           |
| `BAvatar` (#266)                | `#img`                                                           | `props`                                                                             | No candidate                                                           |
| `BAvatarGroup`                  | default                                                          | none                                                                                | No candidate                                                           |
| `BBadge`                        | default                                                          | none                                                                                | No candidate                                                           |
| `BBreadcrumb`                   | `#append`, default, `#prepend`, `#divider`                       | none                                                                                | No candidate                                                           |
| `BBreadcrumbDivider`            | default                                                          | none                                                                                | No candidate                                                           |
| `BBreadcrumbItem`               | default                                                          | none                                                                                | No candidate                                                           |
| `BButton`                       | default, `#loading`, `#loading-spinner`                          | none                                                                                | No candidate                                                           |
| `BButtonGroup` (#266)           | default                                                          | none                                                                                | No candidate                                                           |
| `BButtonToolbar` (#266)         | default                                                          | none                                                                                | No candidate                                                           |
| `BCard`                         | default, `#footer`, `#header`, `#img`                            | none                                                                                | No candidate                                                           |
| `BCardBody`                     | default, `#subtitle`, `#title`                                   | none                                                                                | No candidate                                                           |
| `BCardFooter`                   | default                                                          | none                                                                                | No candidate                                                           |
| `BCardGroup`                    | default                                                          | none                                                                                | No candidate                                                           |
| `BCardHeader`                   | default                                                          | none                                                                                | No candidate                                                           |
| `BCardSubtitle`                 | default                                                          | none                                                                                | No candidate                                                           |
| `BCardText`                     | default                                                          | none                                                                                | No candidate                                                           |
| `BCardTitle`                    | default                                                          | none                                                                                | No candidate                                                           |
| `BCarousel` (#249, #250)        | `#controls`                                                      | `prev, next, to, cycle, pause, togglePlay, playing, index, count, canPrev, canNext` | No candidate                                                           |
| `BCarousel` (#249, #250)        | default                                                          | none                                                                                | No candidate                                                           |
| `BCarouselSlide` (#249, #250)   | default, `#img`                                                  | none                                                                                | No candidate                                                           |
| `BChip` (#268)                  | default, `#dismiss-icon`, `#icon`                                | none                                                                                | No candidate                                                           |
| `BChip` (#268)                  | `#img`                                                           | `props`                                                                             | No candidate                                                           |
| `BCol`                          | default                                                          | none                                                                                | No candidate                                                           |
| `BCollapse`                     | default, `#footer`, `#header`                                    | `id, show, hide, toggle, active, visible`                                           | No candidate                                                           |
| `BCombobox` (#268)              | `#dismiss-icon`                                                  | `option, index`                                                                     | No candidate                                                           |
| `BCombobox` (#268)              | `#chip`                                                          | `option, index, selected, remove, props`                                            | No candidate                                                           |
| `BCombobox` (#268)              | `#caret`                                                         | none                                                                                | No candidate                                                           |
| `BCombobox` (#268)              | `#no-results`                                                    | `query`                                                                             | Rejected: `hide`                                                       |
| `BCombobox` (#268)              | `#option`                                                        | `option, selected, active`                                                          | Rejected: `query`                                                      |
| `BCombobox` (#268)              | `#value`                                                         | `selected`                                                                          | No candidate                                                           |
| `BContainer`                    | default                                                          | none                                                                                | No candidate                                                           |
| `BDatepicker` (#265)            | `#activator`                                                     | show / hide scope, props, text                                                      | No candidate                                                           |
| `BDialog`                       | default, `#footer`, `#header`, `#header-close`, `#title`         | show / hide scope, cancel, close, ok                                                | No candidate                                                           |
| `BDialog`                       | `#header-close-wrapper`                                          | show / hide scope, cancel, close, ok, props                                         | No candidate: same as the slot it wraps, plus `props`                  |
| `BDialogActions`                | `#cancel`, `#ok`                                                 | none                                                                                | No candidate                                                           |
| `BDrawer`                       | default, `#footer`, `#header`, `#header-close`, `#title`         | show / hide scope, close, inline, placement                                         | **Added `inline`.**                                                    |
| `BDrawer`                       | `#header-close-wrapper`                                          | show / hide scope, close, inline, placement, props                                  | **Added `inline`.**                                                    |
| `BForm`                         | default                                                          | none                                                                                | No candidate                                                           |
| `BFormAdorn`                    | default, `#end`, `#start`                                        | none                                                                                | No candidate                                                           |
| `BFormCheckbox`                 | default, `#description`                                          | none                                                                                | No candidate                                                           |
| `BFormCheckboxGroup` (#267)     | default, `#first`                                                | none                                                                                | No candidate                                                           |
| `BFormCheckboxGroup` (#267)     | `#option`                                                        | `text, value, disabled`                                                             | Rejected: `selected`                                                   |
| `BFormDatalist` (#267)          | default, `#first`                                                | none                                                                                | No candidate                                                           |
| `BFormDatalist` (#267)          | `#option`                                                        | the option's fields                                                                 | No candidate                                                           |
| `BFormField`                    | `#invalid-feedback`, `#valid-feedback`, `#description`, `#label` | none                                                                                | No candidate                                                           |
| `BFormField`                    | default                                                          | `props, labelId`                                                                    | No candidate                                                           |
| `BFormFile`                     | `#label`, `#placeholder`, `#drop-placeholder`                    | none                                                                                | No candidate                                                           |
| `BFormFile`                     | `#file-name`                                                     | `files, names`                                                                      | Rejected: `remove(index)`                                              |
| `BFormFloatingLabel` (#266)     | default, `#label`                                                | none                                                                                | No candidate                                                           |
| `BFormGroup`                    | default, `#description`, `#label`                                | none                                                                                | No candidate                                                           |
| `BFormInvalidFeedback`          | default                                                          | none                                                                                | No candidate                                                           |
| `BFormRadio`                    | default, `#description`                                          | none                                                                                | No candidate                                                           |
| `BFormRadioGroup` (#267)        | default, `#first`                                                | none                                                                                | No candidate                                                           |
| `BFormRadioGroup` (#267)        | `#option`                                                        | `text, value, disabled`                                                             | Rejected: `selected`                                                   |
| `BFormRating`                   | `#icon-clear`                                                    | none                                                                                | No candidate                                                           |
| `BFormRating`                   | default                                                          | `itemIndex, isFilled, isHalf`                                                       | No candidate                                                           |
| `BFormRow`                      | default                                                          | none                                                                                | No candidate                                                           |
| `BFormSelect` (#267)            | default, `#first`                                                | none                                                                                | No candidate                                                           |
| `BFormSelect` (#267)            | `#option`                                                        | the option's fields                                                                 | No candidate                                                           |
| `BFormSelectOption` (#267)      | default                                                          | none                                                                                | No candidate                                                           |
| `BFormSelectOptionGroup` (#267) | default, `#first`                                                | none                                                                                | No candidate                                                           |
| `BFormSelectOptionGroup` (#267) | `#option`                                                        | the option's fields                                                                 | No candidate                                                           |
| `BFormSpinbutton`               | `#decrement`, `#increment`                                       | `hasFocus`                                                                          | Rejected: `atLimit`                                                    |
| `BFormSpinbutton`               | `#decrement-wrapper`, `#increment-wrapper`                       | `hasFocus, props`                                                                   | No candidate: same as the slot it wraps, plus `props`                  |
| `BFormText`                     | default                                                          | none                                                                                | No candidate                                                           |
| `BFormValidFeedback`            | default                                                          | none                                                                                | No candidate                                                           |
| `BGrid`                         | default                                                          | none                                                                                | No candidate                                                           |
| `BGridItem`                     | default                                                          | none                                                                                | No candidate                                                           |
| `BInputGroup`                   | `#append`, default, `#prepend`                                   | none                                                                                | No candidate                                                           |
| `BInputGroupText`               | default                                                          | none                                                                                | No candidate                                                           |
| `BLink`                         | default                                                          | none                                                                                | Rejected: `isActive`, `isExactActive`                                  |
| `BListGroup`                    | default                                                          | none                                                                                | No candidate                                                           |
| `BListGroupItem`                | default                                                          | none                                                                                | Rejected: `isActive`, `isExactActive`                                  |
| `BMenu` (#265)                  | `#activator`                                                     | show / hide scope, props                                                            | No candidate                                                           |
| `BMenu` (#265)                  | `#button-content`                                                | none                                                                                | Rejected: `visible`                                                    |
| `BMenu` (#265)                  | default                                                          | `id, show, hide, toggle, active, visible`                                           | No candidate                                                           |
| `BMenuHeader`                   | default                                                          | none                                                                                | No candidate                                                           |
| `BMenuItem`                     | default, `#description`, `#icon`                                 | none                                                                                | No candidate                                                           |
| `BMenuText`                     | default                                                          | none                                                                                | No candidate                                                           |
| `BNav`                          | default                                                          | none                                                                                | No candidate                                                           |
| `BNavForm`                      | default                                                          | none                                                                                | No candidate                                                           |
| `BNavItem`                      | default                                                          | none                                                                                | Rejected: `isActive`, `isExactActive`                                  |
| `BNavItem`                      | `#after`                                                         | none                                                                                | No candidate                                                           |
| `BNavItemMenu` (#265)           | `#button-content`                                                | none                                                                                | Rejected: `visible`                                                    |
| `BNavItemMenu` (#265)           | default                                                          | `id, show, hide, toggle, active, visible`                                           | No candidate                                                           |
| `BNavOverflow`                  | default, `#more-icon`                                            | none                                                                                | No candidate                                                           |
| `BNavOverflow`                  | `#button-content`                                                | `overflowCount`                                                                     | No candidate                                                           |
| `BNavText`                      | default                                                          | none                                                                                | No candidate                                                           |
| `BNavbar`                       | default                                                          | none                                                                                | No candidate                                                           |
| `BNavbarBrand`                  | default                                                          | none                                                                                | No candidate                                                           |
| `BNavbarDrawer`                 | default, `#footer`, `#header`, `#header-close`, `#title`         | show / hide scope, close, inline, placement                                         | **Added `inline`.**                                                    |
| `BNavbarDrawer`                 | `#header-close-wrapper`                                          | show / hide scope, close, inline, placement, props                                  | **Added `inline`.**                                                    |
| `BNavbarNav`                    | default                                                          | none                                                                                | No candidate                                                           |
| `BNavbarToggle`                 | default                                                          | `expanded`                                                                          | No candidate                                                           |
| `BOverlay`                      | default                                                          | none                                                                                | No candidate                                                           |
| `BOverlay`                      | `#overlay`                                                       | `type, color, small`                                                                | No candidate                                                           |
| `BPagination`                   | `#page`, `#first`, `#prev`, `#next`, `#last`                     | `disabled, page, index, active, content`                                            | No candidate                                                           |
| `BPagination`                   | `#ellipsis`                                                      | none                                                                                | No candidate                                                           |
| `BPlaceholderCard`              | default, `#footer`, `#header`, `#img`                            | none                                                                                | No candidate                                                           |
| `BPlaceholderTable`             | default, `#tfoot`, `#thead`                                      | none                                                                                | No candidate                                                           |
| `BPlaceholderWrapper`           | default, `#loading`                                              | none                                                                                | No candidate                                                           |
| `BPopover` (#265)               | default, `#title`                                                | `id, show, hide, toggle, active, visible`                                           | No candidate                                                           |
| `BPopover` (#265)               | `#activator`                                                     | show / hide scope, props                                                            | No candidate                                                           |
| `BProgress`                     | default                                                          | none                                                                                | No candidate                                                           |
| `BProgressBar`                  | default                                                          | none                                                                                | No candidate                                                           |
| `BRow`                          | default                                                          | none                                                                                | No candidate                                                           |
| `BSpinner`                      | `#label`                                                         | none                                                                                | No candidate                                                           |
| `BStepper`                      | default                                                          | none                                                                                | No candidate                                                           |
| `BStepperItem`                  | default                                                          | none                                                                                | Rejected: `active`, `current`, `index`                                 |
| `BSubmenu`                      | `#back-content`                                                  | none                                                                                | No candidate                                                           |
| `BSubmenu`                      | `#button-content`                                                | none                                                                                | Rejected: `visible`                                                    |
| `BSubmenu`                      | default                                                          | `visible`                                                                           | **Added `visible`.** Rejected: `hide`                                  |
| `BTab`                          | default                                                          | none                                                                                | No candidate                                                           |
| `BTab`                          | `#title`                                                         | none                                                                                | Rejected: `active`                                                     |
| `BTable`                        | `#thead-top`                                                     | `columns, fields, allRowsSelected, selectAllRows, clearSelected`                    | **Added `allRowsSelected`.** Rejected: `someRowsSelected`              |
| `BTable`                        | `#head(key)`, `#foot(key)`                                       | `label, column, field, isFoot, allRowsSelected, selectAllRows, clearSelected`       | **Added `allRowsSelected`.** Rejected: `someRowsSelected`, `sortOrder` |
| `BTable`                        | `#cell(key)`                                                     | `value, unformatted, index, item, field, items, expansion, selection`               | No candidate                                                           |
| `BTable`                        | `#row-expansion`                                                 | `item, expansion, fields, index, selection`                                         | No candidate                                                           |
| `BTable`                        | `#table-busy`                                                    | none                                                                                | No candidate                                                           |
| `BTable`                        | `#empty-filtered`, `#empty`                                      | `empty, fields, items`                                                              | No candidate                                                           |
| `BTable`                        | `#table-colgroup`                                                | `fields`                                                                            | No candidate                                                           |
| `BTable`                        | `#thead-sub`                                                     | `items, fields, field`                                                              | No candidate                                                           |
| `BTable`                        | `#custom-body`                                                   | `fields, items, columns`                                                            | No candidate                                                           |
| `BTable`                        | `#top-row`, `#bottom-row`                                        | `columns, fields`                                                                   | No candidate                                                           |
| `BTable`                        | `#custom-foot`                                                   | `fields, items, columns`                                                            | Rejected: all filtered items                                           |
| `BTable`                        | `#table-caption`                                                 | none                                                                                | Rejected: `items`                                                      |
| `BTableLite`                    | `#table-colgroup`                                                | `fields`                                                                            | No candidate                                                           |
| `BTableLite`                    | `#thead-top`, `#top-row`, `#bottom-row`                          | `columns, fields`                                                                   | No candidate                                                           |
| `BTableLite`                    | `#head(key)`, `#foot(key)`                                       | `label, column, field, isFoot`                                                      | No candidate                                                           |
| `BTableLite`                    | `#thead-sub`                                                     | `items, fields, field`                                                              | No candidate                                                           |
| `BTableLite`                    | `#custom-body`, `#custom-foot`                                   | `fields, items, columns`                                                            | No candidate                                                           |
| `BTableLite`                    | `#cell(key)`                                                     | `value, unformatted, index, item, field, items, expansion`                          | No candidate                                                           |
| `BTableLite`                    | `#row-expansion`                                                 | `item, expansion, fields, index`                                                    | No candidate                                                           |
| `BTableLite`                    | `#table-caption`                                                 | none                                                                                | Rejected: `items`                                                      |
| `BTableSimple`                  | default                                                          | none                                                                                | No candidate                                                           |
| `BTabs`                         | default, `#empty`, `#tabs-end`, `#tabs-start`                    | none                                                                                | No candidate                                                           |
| `BTbody`                        | default                                                          | none                                                                                | No candidate                                                           |
| `BTd`                           | default                                                          | none                                                                                | No candidate                                                           |
| `BTfoot`                        | default                                                          | none                                                                                | No candidate                                                           |
| `BTh`                           | default                                                          | none                                                                                | No candidate                                                           |
| `BThead`                        | default                                                          | none                                                                                | No candidate                                                           |
| `BToast`                        | default, `#title`, `#close`                                      | `id, show, hide, toggle, active, visible`                                           | Rejected: `remainingMs`, `pause`, `resume`                             |
| `BToast`                        | `#close-wrapper`                                                 | `id, show, hide, toggle, active, visible, props`                                    | Rejected: `remainingMs`, `pause`, `resume`                             |
| `BTooltip`                      | default, `#title`                                                | `id, show, hide, toggle, active, visible`                                           | No candidate                                                           |
| `BTooltip`                      | `#activator`                                                     | show / hide scope, props                                                            | No candidate                                                           |
| `BTr`                           | default                                                          | none                                                                                | No candidate                                                           |
