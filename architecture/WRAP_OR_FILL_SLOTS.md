# Every slot against the slot standard

The standard is in [`SLOTS.md`](./SLOTS.md): `#close` fills the element, `#close-wrapper` replaces it. This file checks every slot of every component against it. It answers [upstream #1777](https://github.com/bootstrap-vue-next/bootstrap-vue-next/issues/1777).

Checked on 2026-12-24 against `bootstrap-v6` at `b095eb26d`, and against the open PRs #249, #250 and #264 to #268. An earlier version of this report recommended the reverse naming; the maintainer decided against it.

## Result

| Component                             | Before                                                                                                             | Now                                                                 |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------- |
| `BDialog`, `BDrawer`, `BNavbarDrawer` | `header-close` replaced the button                                                                                 | `header-close` fills it, as in 1.x. New `header-close-wrapper`      |
| `BFormSpinbutton`                     | `increment` / `decrement` replaced the button, and a custom button could not change the value                      | They fill the button. New `increment-wrapper` / `decrement-wrapper` |
| `BAlert`, `BToast`                    | `close` filled the button                                                                                          | Unchanged. New `close-wrapper`                                      |
| `BFormFile`                           | `drop-placeholder` replaced the styled overlay text; `file-name` lost the text style of the `show-file-names` list | They fill the styled element                                        |
| `BFormRating`                         | the default slot replaced `.b-form-rating-item`, so custom icons lost the hover effect                             | It fills the item                                                   |

Nothing was renamed. A second, independent audit found the `BFormFile` and `BFormRating` slots, which the first one had missed. The slots that still replace something under a plain name are the [exceptions](./SLOTS.md#exceptions). For #1777, `BCard` `#footer` keeps filling the footer. To replace the footer, use `no-body` and your own markup.

**Open PRs:** none of them adds a slot that breaks the standard, so no slot change waits for them. They change scopes only: `BApp` default (#264), `BFormFloatingLabel` default (#266), the form `option` slots (#267), and `BCombobox` `#caret` (#268).

## All components

- **Fills:** a content slot. Our element stays around it.
- **Replaces:** a wrapper slot.
- **Exception:** listed in [`SLOTS.md`](./SLOTS.md#exceptions).
- **Adds:** nothing is there by default, or the slot is a position between other elements.

Components without an entry for `default` have a default slot that fills the component. `BInput` is another name for `BFormInput`, and `BOrchestrator` has no slots.

### Overlays and feedback

| Component                       | Slot                        | Kind                                                                   |
| ------------------------------- | --------------------------- | ---------------------------------------------------------------------- |
| BAlert, BToast                  | `title`                     | fills the header. A `BToast` title loses its default `<strong>`        |
| BAlert, BToast                  | `close`                     | fills the button                                                       |
| BAlert, BToast                  | `close-wrapper`             | replaces the button, has `props`                                       |
| BDialog, BDrawer, BNavbarDrawer | `header`, `title`, `footer` | fills                                                                  |
| BDialog, BDrawer, BNavbarDrawer | `header-close`              | fills the button                                                       |
| BDialog, BDrawer, BNavbarDrawer | `header-close-wrapper`      | replaces the button, has `props`                                       |
| BDialogActions                  | `ok`, `cancel`              | fills the buttons                                                      |
| BPopover, BTooltip              | `activator`                 | exception, has `props`                                                 |
| BPopover, BTooltip              | `title`                     | fills                                                                  |
| BOverlay                        | `overlay`                   | fills the centered spinner area. Its scope is `props` for a `BSpinner` |
| BCollapse                       | `header`, `footer`          | adds, outside the collapse                                             |
| BProgress, BProgressBar         | `default`                   | fills                                                                  |
| BSpinner                        | `label`                     | fills                                                                  |

### Menus and navigation

| Component                                                                                                                                               | Slot                                                                                                | Kind                   |
| ------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- | ---------------------- |
| BMenu, BDatepicker                                                                                                                                      | `activator`                                                                                         | exception, has `props` |
| BMenu, BNavItemMenu, BNavOverflow                                                                                                                       | `button-content`                                                                                    | fills (existing name)  |
| BSubmenu                                                                                                                                                | `button-content`, `back-content`                                                                    | fills (existing names) |
| BMenuItem                                                                                                                                               | `icon`                                                                                              | exception              |
| BMenuItem                                                                                                                                               | `description`                                                                                       | fills                  |
| BNavOverflow                                                                                                                                            | `more-icon`                                                                                         | exception              |
| BNavItem                                                                                                                                                | `after`                                                                                             | adds                   |
| BNavbarToggle                                                                                                                                           | `default`                                                                                           | fills the button       |
| BTab                                                                                                                                                    | `title`                                                                                             | fills the tab button   |
| BTabs                                                                                                                                                   | `tabs-start`, `tabs-end`, `empty`                                                                   | adds                   |
| BPagination                                                                                                                                             | `first`, `prev`, `page`, `next`, `last`, `ellipsis`                                                 | fills                  |
| BPagination                                                                                                                                             | `first-wrapper`, `prev-wrapper`, `page-wrapper`, `next-wrapper`, `last-wrapper`, `ellipsis-wrapper` | replaces, has `props`  |
| BBreadcrumb                                                                                                                                             | `prepend`, `append`                                                                                 | adds                   |
| BBreadcrumb                                                                                                                                             | `divider`                                                                                           | fills the divider      |
| BMenuHeader, BMenuText, BNav, BNavText, BNavForm, BNavbar, BNavbarBrand, BNavbarNav, BBreadcrumbItem, BBreadcrumbDivider, BLink, BStepper, BStepperItem | `default`                                                                                           | fills                  |
| BMenuDivider                                                                                                                                            | none                                                                                                |                        |

### Forms

| Component                                                                                                | Slot                                                         | Kind                                                                                                  |
| -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------- |
| BFormSpinbutton                                                                                          | `increment`, `decrement`                                     | fills the buttons                                                                                     |
| BFormSpinbutton                                                                                          | `increment-wrapper`, `decrement-wrapper`                     | replaces the buttons, has `props`                                                                     |
| BFormRating                                                                                              | `icon-clear`                                                 | exception                                                                                             |
| BFormRating                                                                                              | `default`                                                    | fills each rating item                                                                                |
| BCombobox                                                                                                | `chip`                                                       | exception, has `props`                                                                                |
| BCombobox                                                                                                | `caret`, `dismiss-icon`                                      | exception                                                                                             |
| BCombobox                                                                                                | `value`, `option`, `no-results`                              | fills                                                                                                 |
| BFormSelect, BFormSelectOptionGroup, BFormDatalist, BFormCheckboxGroup, BFormRadioGroup                  | `option`                                                     | fills the option                                                                                      |
| BFormSelect, BFormSelectOptionGroup, BFormDatalist, BFormCheckboxGroup, BFormRadioGroup                  | `first`                                                      | adds, before the options                                                                              |
| BFormDatalist                                                                                            | `input`                                                      | exception                                                                                             |
| BFormCheckbox, BFormRadio                                                                                | `description`                                                | fills                                                                                                 |
| BFormField                                                                                               | `default`                                                    | adds the control, has `props`                                                                         |
| BFormField                                                                                               | `label`, `description`, `invalid-feedback`, `valid-feedback` | fills                                                                                                 |
| BFormGroup                                                                                               | `label`, `description`                                       | fills                                                                                                 |
| BFormFloatingLabel                                                                                       | `label`                                                      | fills                                                                                                 |
| BFormFile                                                                                                | `label`, `placeholder`, `drop-placeholder`                   | fills                                                                                                 |
| BFormFile                                                                                                | `file-name`                                                  | fills. Shown with or without files, so `placeholder` is not rendered next to it                       |
| BFormAdorn                                                                                               | `start`, `end`                                               | fills an `.form-adorn-icon` box, where the `start-text` / `end-text` props use `.form-adorn-text`     |
| BInputGroup                                                                                              | `prepend`, `append`                                          | exception: adds anything at that position, and replaces the text box of the `prepend` / `append` prop |
| BForm, BFormRow, BFormText, BFormValidFeedback, BFormInvalidFeedback, BFormSelectOption, BInputGroupText | `default`                                                    | fills                                                                                                 |
| BFormInput, BFormTextarea, BFormRange, BFormOtp, BFormStrength                                           | none                                                         |                                                                                                       |

### Display and media

| Component                                                                                                                                                              | Slot                        | Kind                                                              |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------- | ----------------------------------------------------------------- |
| BCard, BPlaceholderCard                                                                                                                                                | `header`, `footer`          | fills                                                             |
| BCard, BPlaceholderCard, BCarouselSlide                                                                                                                                | `img`                       | exception                                                         |
| BCardBody                                                                                                                                                              | `title`, `subtitle`         | fills                                                             |
| BPlaceholderTable                                                                                                                                                      | `thead`, `tfoot`, `default` | exception                                                         |
| BPlaceholderWrapper                                                                                                                                                    | `loading`                   | adds, instead of the default slot                                 |
| BCarousel                                                                                                                                                              | `controls`                  | exception, see [BCarousel controls, K11](#bcarousel-controls-k11) |
| BAccordionItem                                                                                                                                                         | `title`                     | fills                                                             |
| BAccordionItem                                                                                                                                                         | `icon`                      | exception                                                         |
| BAvatar                                                                                                                                                                | `img`                       | exception, has `props`                                            |
| BChip                                                                                                                                                                  | `img`                       | exception, has `props`                                            |
| BChip                                                                                                                                                                  | `icon`, `dismiss-icon`      | exception                                                         |
| BButton                                                                                                                                                                | `loading`                   | fills the button while loading                                    |
| BButton                                                                                                                                                                | `loading-spinner`           | exception                                                         |
| BAccordion, BAvatarGroup, BBadge, BButtonGroup, BButtonToolbar, BCardFooter, BCardGroup, BCardHeader, BCardSubtitle, BCardText, BCardTitle, BListGroup, BListGroupItem | `default`                   | fills                                                             |
| BCardImg, BCloseButton, BImg, BPlaceholder, BPlaceholderButton                                                                                                         | none                        |                                                                   |

### Tables

| Component                                           | Slot                                                                | Kind                        |
| --------------------------------------------------- | ------------------------------------------------------------------- | --------------------------- |
| BTable, BTableLite                                  | `cell(...)`, `head(...)`, `foot(...)`, `thead-sub`, `row-expansion` | fills the cell              |
| BTable, BTableLite                                  | `top-row`, `bottom-row`                                             | fills the `<tr>`            |
| BTable, BTableLite                                  | `thead-top`                                                         | adds rows                   |
| BTable, BTableLite                                  | `custom-body`, `custom-foot`                                        | fills `<tbody>` / `<tfoot>` |
| BTable, BTableLite                                  | `table-colgroup`, `table-caption`                                   | fills                       |
| BTable                                              | `table-busy`, `empty`, `empty-filtered`                             | fills a full-width cell     |
| BTableSimple, BThead, BTbody, BTfoot, BTr, BTh, BTd | `default`                                                           | fills                       |

### Layout and app

| Component                                         | Slot      | Kind                                   |
| ------------------------------------------------- | --------- | -------------------------------------- |
| BContainer, BRow, BCol, BGrid, BGridItem, BAspect | `default` | fills                                  |
| BApp                                              | `default` | renders the app; `BApp` has no element |

## BCarousel controls (K11)

Decided (2026-12-30): one `#controls` slot, with a named group per button that holds ready-made `props`. The built-in bar is one unit, and users usually change all its buttons at once. Separate slots can't change the layout or add something such as "2 / 5", so `#controls` would have to stay next to them anyway. 1.x had no slot for the controls.

```vue-html
<template #controls="{ prev, next, play, playing, indicators }">
  <div class="d-flex justify-content-between align-items-center">
    <div class="carousel-indicators" aria-label="Select a slide to display">
      <button v-for="(indicator, i) in indicators" :key="i" v-bind="indicator.props" />
    </div>
    <div class="d-flex gap-1">
      <MyButton v-bind="play.props">{{ playing ? 'Pause' : 'Play' }}</MyButton>
      <MyButton v-bind="prev.props">Previous</MyButton>
      <MyButton v-bind="next.props">Next</MyButton>
    </div>
  </div>
</template>
```

- **In the groups:** `props`, and `disabled` for `prev` / `next`. No action, because the listener in `props` is the action. The parent can also use the exposed `prev()` / `next()`.
- **Flat:** `index`, `count`, `playing`, `to(index)`, `cycle()`, `pause()`.
- **Removed:** `prev()`, `next()`, `canPrev`, `canNext` (now in the groups) and `togglePlay()` (`play.props`, or `playing ? pause() : cycle()`).
- **`aria-label`:** the indicators always have it. `prev`, `next` and `play` have it only when their label prop is set.
- **`ref` in `prev.props` / `next.props`:** the carousel moves focus off a button that `ends="stop"` disables.

## Other libraries

The standard is our own. Vuetify and PrimeVue also separate replacing from filling, but neither has one rule for all its components.

|              | Replace the element                                                                                                                     | Fill it                                                       |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| **Vuetify**  | bare name with `{ props }`: [`VAlert`](https://vuetifyjs.com/en/api/v-alert/) `#close`                                                  | bare name for text: `VAlert` `#title`                         |
| **PrimeVue** | `-button` suffix: [`Dialog`](https://primevue.org/dialog/) `#closebutton`                                                               | `-icon` suffix: `#closeicon`; bare name for areas (`#header`) |
| **Reka UI**  | no named slots for parts: every part is a component, and [`as-child`](https://reka-ui.com/docs/guides/composition) replaces its element | the part's default slot                                       |
