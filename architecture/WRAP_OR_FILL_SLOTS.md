# Wrap or fill: what a slot replaces, and how its name says so

Investigation H1, 2026-12-23, on `bootstrap-v6` at `378ec1035`. It answers [upstream #1777](https://github.com/bootstrap-vue-next/bootstrap-vue-next/issues/1777) and C11 (`BCarousel` `#controls`). It replaces the unmerged `WRAPPER_SLOTS.md` (commit `20e55000b`).

**Status: report only. No code has changed. The [questions](#questions-for-the-maintainer) are open.**

## The rule

> **A slot named after a button, chip, icon or image replaces it. Add `-content` and it fills the button instead. Any other slot fills the area or text it is named after.**

```vue-html
<BAlert dismissible>
  <template #title>Saved</template>                       <!-- text: fills the heading -->
  <template #close-content>Dismiss</template>             <!-- fills the built-in button -->
</BAlert>

<BAlert dismissible>
  <template #close="{ props }">                           <!-- a button: replaces it -->
    <MyIconButton icon="x" v-bind="props" />
  </template>
</BAlert>
```

How it works in practice:

- **`props` goes on the element you render.** If that element needs attributes, listeners or a class from us, the scope has a `props` object. This is the existing rule in `BOOTSTRAP_V6_MIGRATION.md` and does not change. Having `props` does not by itself mean "replaces": `BFormField`'s default slot and Dialog `#header` (C4) are areas you fill, and their `props` go on one element inside.
- **Some names stand for a button or icon.** `activator`, `close`, `header-close`, `increment`, `decrement` are buttons. `caret` and `loading-spinner` are icons.
- **`option` and `cell(...)` are your data, not our buttons**, so they fill.
- **`default` fills the component**, as everywhere in Vue.
- **Replacing an area needs no slot.** For #1777's example, `#footer` keeps filling the card footer. To replace the footer, use `no-body` and write your own markup inside `BCard`.
- **If a user passes both `#close` and `#close-content`, `#close` wins.**

### Alternatives

| Rule                                                                            | Result                                                                                                                                                     |
| ------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Recommended:** the name says whether it is a button / icon / image or an area | 7 slot renames beyond the decided `close` one. Only one adds a break for 1.x users                                                                         |
| Bare name always fills, `<part>-button` replaces (the 2026-11-13 plan)          | Contradicts C6. Also renames `activator`, `chip`, `img`, `header-close`, `increment` and `decrement`                                                       |
| Bare name always replaces, `-content` always fills                              | Consistent, but renames `title`, `header`, `footer`, `label`, `description`, `option`, `subtitle` and more, across about 25 components. Most are 1.x slots |
| No naming rule: "if the scope has `props`, it replaces"                         | No renames, but the name says nothing. It is also untrue for `BFormField` and Dialog `#header`                                                             |

## Renames

| Component          | Now                             | New                                                             | Breaking for 1.x users?                                                                                                                                        |
| ------------------ | ------------------------------- | --------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `BAlert`, `BToast` | `close` (fills)                 | `close-content`; `close` now replaces the button                | **Yes, decided in C6.** Silent: an old `#close` with only text renders as plain text that closes nothing                                                       |
| `BPagination`      | `first`, `prev`, `next`, `last` | `first-content`, `prev-content`, `next-content`, `last-content` | **No extra break.** 1.x has `first-text` etc., and the ledger already renames them. Only the new names in those four rows change                               |
| `BPagination`      | `page`                          | `page-content`                                                  | **Yes, new.** 1.x has `page`. Silent: an old `#page` is ignored and the default number shows                                                                   |
| `BDialogActions`   | `ok`, `cancel`                  | `ok-content`, `cancel-content`                                  | **No.** The component is new in v6. 1.x `BModal` `#ok` / `#cancel` replaced the whole button, so keeping these names for "fills" would mislead migrating users |

Everything else keeps its name. In particular:

- `BPagination` `ellipsis` and `BBreadcrumb` `divider` are text, not buttons.
- `button-content` and `back-content` (menus and nav) already follow the rule.
- `BFormRating` `icon-clear` replaces an icon, so its meaning fits. The word order is odd, but that isn't worth breaking 1.x users.

## Where names are right but behavior is not

1. **`BFormSpinbutton` `increment` / `decrement` are broken today, in 1.x too.** They replace the whole button, but the scope only has `hasFocus`.
   - The docs say "Custom content to place in the increment button", and BootstrapVue 2 did put it there.
   - Checked with a throwaway spec: an icon in `#increment` removes the button, and a custom `<button>` does not change the value when clicked. The default button does.
   - Fix (additive): put `props` in the scope, and add `increment-content` / `decrement-content` for the common "just another icon" case.
   - `SLOT_PROPS_AUDIT.md` and the slot rule in `BOOTSTRAP_V6_MIGRATION.md` both list these slots as content. That is wrong.
2. **`BButton` `loading-spinner`** replaces the `BSpinner` but doesn't pass on its `small` and `label`. Adding `props` is additive and can wait.

## Audit

Every named slot, plus default slots with a special role. All other default slots fill their component. "Same" means the name doesn't change.

- **Replaces**: your content takes the place of a built-in element.
- **Fills**: the built-in element stays around your content.
- **Adds**: nothing is there by default.

### Overlays and feedback

| Component                       | Slot               | Today                                                                        | Name under the rule                                   | In 1.x                                                               |
| ------------------------------- | ------------------ | ---------------------------------------------------------------------------- | ----------------------------------------------------- | -------------------------------------------------------------------- |
| BAlert, BToast                  | `close`            | fills                                                                        | **`close-content`**, plus a new `close` that replaces | yes, fills                                                           |
| BAlert, BToast                  | `title`            | fills the header (a `BToast` title loses its default `<strong>`)             | same                                                  | yes                                                                  |
| BDialog, BDrawer, BNavbarDrawer | `header-close`     | replaces                                                                     | same; gets `props` (S1)                               | yes, on BModal / BOffcanvas, where it **filled** (ledger row exists) |
| BDialog, BDrawer, BNavbarDrawer | `header`           | fills `.dialog-header` / `.drawer-header` (replacing title and close button) | same; gets `props: { id }` (C4)                       | yes                                                                  |
| BDialog, BDrawer, BNavbarDrawer | `title`, `footer`  | fills                                                                        | same                                                  | yes                                                                  |
| BDialogActions                  | `ok`, `cancel`     | fills                                                                        | **`ok-content`, `cancel-content`**                    | no (BModal `ok` / `cancel` replaced)                                 |
| BPopover, BTooltip              | `activator`        | adds the opener, has `props`                                                 | same                                                  | as `target`                                                          |
| BPopover, BTooltip              | `title`            | fills                                                                        | same                                                  | yes                                                                  |
| BOverlay                        | `overlay`          | fills the overlay area; the default is a `BSpinner`                          | same; `props` (S1) are for a `BSpinner` you render    | yes                                                                  |
| BCollapse                       | `header`, `footer` | adds an area outside the collapse                                            | same; gets `props` for your toggle button (S1)        | yes                                                                  |

### Menus and navigation

| Component           | Slot                             | Today                                          | Name under the rule                                                 | In 1.x                               |
| ------------------- | -------------------------------- | ---------------------------------------------- | ------------------------------------------------------------------- | ------------------------------------ |
| BMenu, BDatepicker  | `activator`                      | replaces, has `props`                          | same                                                                | no                                   |
| BMenu, BNavItemMenu | `button-content`                 | fills                                          | same                                                                | yes, on BDropdown / BNavItemDropdown |
| BSubmenu            | `button-content`, `back-content` | fills                                          | same                                                                | no                                   |
| BMenuItem           | `icon`                           | adds an icon                                   | same; gets `props` (C3)                                             | no                                   |
| BMenuItem           | `description`                    | fills                                          | same                                                                | no                                   |
| BNavOverflow        | `button-content`                 | fills                                          | same                                                                | no                                   |
| BNavOverflow        | `more-icon`                      | replaces the icon, inside a wrapper that stays | same                                                                | no                                   |
| BNavItem            | `after`                          | adds after the link                            | same                                                                | yes                                  |
| BNavbarToggle       | `default`                        | fills the button                               | same                                                                | yes                                  |
| BTab                | `title`                          | fills the tab button (it names the text)       | same                                                                | yes                                  |
| BTabs               | `tabs-start`, `tabs-end`         | adds                                           | same                                                                | yes                                  |
| BTabs               | `empty`                          | adds, when there are no tabs                   | same                                                                | yes                                  |
| BPagination         | `page`                           | fills                                          | **`page-content`**                                                  | yes, fills                           |
| BPagination         | `first`, `prev`, `next`, `last`  | fills                                          | **`first-content`, `prev-content`, `next-content`, `last-content`** | as `first-text` etc.                 |
| BPagination         | `ellipsis`                       | fills a `<span>`                               | same                                                                | as `ellipsis-text`                   |
| BBreadcrumb         | `prepend`, `append`              | adds                                           | same                                                                | yes                                  |
| BBreadcrumb         | `divider`                        | fills the divider `<li>`                       | same                                                                | no                                   |

### Forms

| Component                                                                               | Slot                                                         | Today                                                    | Name under the rule                                         | In 1.x                               |
| --------------------------------------------------------------------------------------- | ------------------------------------------------------------ | -------------------------------------------------------- | ----------------------------------------------------------- | ------------------------------------ |
| BFormSpinbutton                                                                         | `increment`, `decrement`                                     | replaces, without `props`                                | same; add `props`, `increment-content`, `decrement-content` | yes, same behavior                   |
| BFormRating                                                                             | `icon-clear`                                                 | replaces the icon                                        | same                                                        | yes                                  |
| BFormRating                                                                             | `default`                                                    | fills each star's button                                 | same                                                        | yes                                  |
| BCombobox                                                                               | `chip`                                                       | replaces, has `props`                                    | same                                                        | no                                   |
| BCombobox                                                                               | `caret`                                                      | replaces the icon                                        | same; gets `props` (C3)                                     | no                                   |
| BCombobox                                                                               | `dismiss-icon`                                               | replaces the icon                                        | same                                                        | no                                   |
| BCombobox                                                                               | `value`, `option`, `no-results`                              | fills                                                    | same                                                        | `option` on BAutocomplete, others no |
| BFormSelect, BFormSelectOptionGroup, BFormDatalist, BFormCheckboxGroup, BFormRadioGroup | `option`                                                     | fills                                                    | same; new scope (C10)                                       | yes                                  |
| BFormSelect, BFormSelectOptionGroup, BFormDatalist, BFormCheckboxGroup, BFormRadioGroup | `first`                                                      | adds before the options                                  | same                                                        | yes                                  |
| BFormCheckbox, BFormRadio                                                               | `description`                                                | fills                                                    | same                                                        | no                                   |
| BFormField                                                                              | `default`                                                    | adds the control, has `props`                            | same                                                        | yes, on BFormGroup                   |
| BFormField                                                                              | `label`, `description`, `invalid-feedback`, `valid-feedback` | fills                                                    | same                                                        | yes, on BFormGroup                   |
| BFormGroup                                                                              | `label`, `description`                                       | fills                                                    | same                                                        | yes                                  |
| BFormFloatingLabel                                                                      | `label`                                                      | fills                                                    | same                                                        | yes                                  |
| BFormFile                                                                               | `label`, `file-name`, `placeholder`                          | fills                                                    | same                                                        | yes                                  |
| BFormFile                                                                               | `drop-placeholder`                                           | fills the drag overlay (loses the default inner `<div>`) | same                                                        | yes                                  |
| BFormAdorn                                                                              | `start`, `end`                                               | fills `.form-adorn-icon`                                 | same                                                        | no                                   |
| BInputGroup                                                                             | `prepend`, `append`                                          | adds; replaces the `prepend` / `append` prop's text box  | same                                                        | yes                                  |

### Display and media

| Component           | Slot                        | Today                                        | Name under the rule                            | In 1.x |
| ------------------- | --------------------------- | -------------------------------------------- | ---------------------------------------------- | ------ |
| BCard               | `img`                       | replaces                                     | same; gets `props` (C3)                        | yes    |
| BCard               | `header`, `footer`          | fills                                        | same                                           | yes    |
| BCardBody           | `title`, `subtitle`         | fills                                        | same                                           | yes    |
| BPlaceholderCard    | `img`                       | replaces                                     | same; gets `props` (C3)                        | yes    |
| BPlaceholderCard    | `header`, `footer`          | fills                                        | same                                           | yes    |
| BPlaceholderTable   | `thead`, `tfoot`, `default` | **replaces `<thead>`, `<tfoot>`, `<tbody>`** | same: the one exception, see below             | yes    |
| BPlaceholderWrapper | `loading`                   | adds                                         | same                                           | yes    |
| BCarousel           | `controls`                  | replaces the control bar                     | same, see [BCarousel](#bcarousel-controls-c11) | no     |
| BCarouselSlide      | `img`                       | replaces                                     | same; maybe `props` (C3)                       | yes    |
| BAccordionItem      | `title`                     | fills                                        | same                                           | yes    |
| BAccordionItem      | `icon`                      | replaces                                     | same; gets `props` (C3)                        | no     |
| BAvatar             | `img`                       | replaces, has `props`                        | same                                           | no     |
| BChip               | `img`                       | adds, has `props`                            | same                                           | no     |
| BChip               | `icon`                      | adds an icon inside `.chip-icon`             | same, without `props`                          | no     |
| BChip               | `dismiss-icon`              | replaces the icon                            | same                                           | no     |
| BButton             | `loading`                   | fills the button while loading               | same                                           | yes    |
| BButton             | `loading-spinner`           | replaces                                     | same; could get `props`                        | yes    |
| BSpinner            | `label`                     | fills                                        | same                                           | yes    |

- `BChip` `#icon` keeps its wrapper because Bootstrap sizes the icon with `.chip-icon > svg`. `BMenuItem` `#icon` needs `props` because Bootstrap puts `.menu-item-icon` on the icon itself.
- `BPlaceholderTable` slots are named after HTML tags and expect that tag from the user. Moving the slot inside the tag would silently nest `<thead>` in `<thead>` for 1.x users, so document it instead.

### Tables

All are areas or data, all exist in 1.x, and no name changes.

| Component          | Slot                                               | Today                            |
| ------------------ | -------------------------------------------------- | -------------------------------- |
| BTableLite, BTable | `cell(...)`, `head(...)`, `foot(...)`, `thead-sub` | fills the cell                   |
| BTableLite, BTable | `top-row`, `bottom-row`                            | fills the `<tr>`                 |
| BTableLite, BTable | `row-expansion`                                    | fills the detail `<td>`          |
| BTableLite, BTable | `thead-top`                                        | adds rows in `<thead>`           |
| BTableLite, BTable | `custom-body`, `custom-foot`                       | fills `<tbody>` / `<tfoot>`      |
| BTableLite, BTable | `table-colgroup`, `table-caption`                  | fills `<colgroup>` / `<caption>` |
| BTable             | `table-busy`, `empty`, `empty-filtered`            | fills a full-width cell          |

## BCarousel controls (C11)

**Recommendation: keep one `#controls` slot, and give it ready-made `props` for each button.** The built-in bar is one unit, and users usually change all its buttons at once. Separate slots can't change the layout, so `#controls` would have to stay next to them anyway. 1.x had no slot for the controls, so neither option breaks 1.x users.

### Today's boilerplate

To replace all buttons and keep what the built-in ones do, you write this:

```vue-html
<template #controls="{ prev, next, to, togglePlay, playing, index, count, canPrev, canNext }">
  <div class="d-flex justify-content-between align-items-center">
    <div class="carousel-indicators" aria-label="Select a slide to display">
      <button
        v-for="i in count"
        :key="i"
        type="button"
        data-bs-target="#my-carousel"
        :class="{ active: i - 1 === index }"
        :aria-current="i - 1 === index ? 'true' : undefined"
        :aria-label="`Slide ${i}`"
        @click="to(i - 1)"
      />
    </div>
    <div class="d-flex gap-1">
      <MyButton
        :icon="playing ? 'pause' : 'play'"
        :aria-label="playing ? 'Pause' : 'Play'"
        @click="togglePlay"
      />
      <MyButton icon="left" aria-label="Previous" :disabled="!canPrev" @click="prev" />
      <MyButton icon="right" aria-label="Next" :disabled="!canNext" @click="next" />
    </div>
  </div>
</template>
```

It is easy to get wrong:

- **Our own demo does.** Bootstrap styles indicators through `.carousel-indicators [data-bs-target]`. `CarouselStackedControls.vue` leaves that attribute out, so its indicators miss their size, border and shape.
- **Focus can't be kept.** With `ends="stop"`, the carousel moves focus off a button before disabling it. It finds the button through its own template ref, which a custom button doesn't have.
- **Label props are ignored.** `controlsPrevText`, `playLabel` and the others don't reach the slot.

### Changing all buttons

One slot with `props` (recommended):

```vue-html
<template #controls="{ props, playing, count }">
  <div class="d-flex justify-content-between align-items-center">
    <div v-bind="props.indicators">
      <button v-for="i in count" :key="i" v-bind="props.indicator(i - 1)" />
    </div>
    <div class="d-flex gap-1">
      <MyButton v-bind="props.play" :icon="playing ? 'pause' : 'play'" />
      <MyButton v-bind="props.prev" icon="left" />
      <MyButton v-bind="props.next" icon="right" />
    </div>
  </div>
</template>
```

Separate slots:

```vue-html
<template #indicator="{ props }">
  <button v-bind="props" />
</template>
<template #play="{ props, playing }">
  <MyButton v-bind="props" :icon="playing ? 'pause' : 'play'" />
</template>
<template #prev="{ props }">
  <MyButton v-bind="props" icon="left" />
</template>
<template #next="{ props }">
  <MyButton v-bind="props" icon="right" />
</template>
```

### Changing one button

One slot: the whole block above, because replacing the bar means rebuilding all of it.

Separate slots:

```vue-html
<template #next="{ props }">
  <MyButton v-bind="props" icon="right" />
</template>
```

### Changing the layout (indicators above centered buttons)

One slot:

```vue-html
<template #controls="{ props, count }">
  <div v-bind="props.indicators">
    <button v-for="i in count" :key="i" v-bind="props.indicator(i - 1)" />
  </div>
  <div class="d-flex justify-content-center gap-2">
    <BButton v-bind="props.prev">Previous</BButton>
    <BButton v-bind="props.next">Next</BButton>
  </div>
</template>
```

Separate slots: not possible.

### Comparison

|                                | One slot with `props` | Separate slots                                 |
| ------------------------------ | --------------------- | ---------------------------------------------- |
| Change all buttons             | one template          | four templates                                 |
| Change one button              | rebuild the bar       | **one template**                               |
| Change the layout              | **yes**               | no, needs `#controls` too                      |
| Add something, such as "2 / 5" | **yes**               | no                                             |
| New API                        | one scope key         | four slots, plus `-content` versions if wanted |

If changing one button turns out to be common, `prev`, `next`, `play` and `indicator` can be added later inside the default bar without a break. Their names already fit the rule.

### Proposed scope

Not prototyped. The current functions and state stay as they are.

```ts
export interface CarouselControlsSlotProps {
  // prev, next, to, cycle, pause, togglePlay, playing, index, count, canPrev, canNext: unchanged
  props: {
    prev: CarouselButtonProps // ref, type, aria-label, disabled, onClick
    next: CarouselButtonProps
    play: CarouselPlayProps // type, class (play / pause icon state), aria-label, onClick
    indicators: { class: string; 'aria-label': string }
    indicator: (index: number) => CarouselIndicatorProps // type, data-bs-target, class, aria-*, onClick
  }
}
```

The `ref` in `prev` / `next` fixes the focus problem.

## Other libraries

|              | Replace the element                                                                                                                              | Fill it                                                                                    | Carousel buttons                                                                        |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------- |
| **Vuetify**  | bare name with `{ props }`: [`VAlert`](https://vuetifyjs.com/en/api/v-alert/) `#close`, `VNumberInput` `#increment`                              | bare name for text: `VAlert` `#title`, `#text`                                             | separate [`#prev` / `#next`](https://vuetifyjs.com/en/api/v-carousel/) with `{ props }` |
| **PrimeVue** | `-button` suffix: [`Dialog`](https://primevue.org/dialog/) `#closebutton`, [`InputNumber`](https://primevue.org/inputnumber/) `#incrementbutton` | `-icon` suffix: `#closeicon`, `#incrementicon`; bare name for areas (`#header`, `#footer`) | [`#previcon` / `#nexticon`](https://primevue.org/carousel/), icons only                 |
| **Reka UI**  | no named slots for parts: every part is a component, and [`as-child`](https://reka-ui.com/docs/guides/composition) replaces its element          | the part's default slot                                                                    | not compared                                                                            |

- The recommended rule is Vuetify's, plus `-content` for filling a button. Vuetify isn't fully consistent either: [`VPagination`](https://vuetifyjs.com/en/api/v-pagination/) `#prev` replaces the button but passes its attributes flat, without `props`.
- Vuetify and PrimeVue were checked in their current source as well, because their API pages don't always say whether a slot replaces or fills.

## Effect on the planned slot PRs

| PR in `SLOT_PROPS_AUDIT.md`   | Effect                                                                                                                                                                                                                                     |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **S1** overlays               | No name in S1 changes beyond C6. `header-close`, `header`, `overlay` and `BCollapse` `header` / `footer` keep their names and get `props` as planned. Alert / Toast get `close` and `close-content`. **Add:** the `BDialogActions` renames |
| **S5** menu and nav           | No renames. `button-content` and `back-content` already fit. `BMenuItem` `#icon` gets `props` as planned                                                                                                                                   |
| **S6** accordion and carousel | No renames. `BAccordionItem` `#icon` gets `props` and `visible` as planned. **Add:** `props` in `BCarousel` `#controls`, and fix the `CarouselStackedControls.vue` demo. Still waits for #249 / #250                                       |
| S2, S3, S4                    | No effect                                                                                                                                                                                                                                  |
| **New, small**                | `BPagination` renames; `BFormSpinbutton` `props` and `-content` slots, with corrected docs                                                                                                                                                 |

S1 and S5 can start once question 1 is answered. Question 3 affects only the `BDialogActions` part of S1.

The rule itself goes into `BOOTSTRAP_V6_MIGRATION.md`, next to the `props` rule, and into the docs. The migration rule's list of content-only slots must drop "spinbutton icons".

## Questions for the maintainer

### 1. Adopt this naming rule?

"A slot named after a button, chip, icon or image replaces it. Add `-content` and it fills the button instead. Any other slot fills the area or text it is named after."

```vue-html
<template #close="{ props }"><MyButton v-bind="props" /></template>  <!-- replaces -->
<template #close-content>Dismiss</template>                          <!-- fills -->
<template #title>Saved</template>                                    <!-- fills -->
```

**Recommendation: yes.** It follows your `#close` / `#close-content` decision and keeps `title`, `header`, `footer`, `label` and `option` as they are.

### 2. Rename the `BPagination` button slots to `-content`?

They fill the buttons, so under the rule their names are wrong.

```vue-html
<!-- 1.x -->            <template #first-text>First</template>     <template #page="{ page }">{{ page }}</template>
<!-- v6 today -->       <template #first>First</template>          <template #page="{ page }">{{ page }}</template>
<!-- proposed -->       <template #first-content>First</template>  <template #page-content="{ page }">{{ page }}</template>
```

`first`, `prev`, `next` and `last` already break from 1.x, so only `page` is a new break. An old `#page` is ignored without an error.

**Recommendation: yes, all five.** It also frees `#page` for replacing the button later, for example with a router link per page.

### 3. Rename `BDialogActions` `#ok` / `#cancel` to `#ok-content` / `#cancel-content`?

They fill the buttons. In 1.x, `BModal` slots with the same names replaced them, so a migrated template would put a button inside a button:

```vue-html
<BDialogActions>
  <template #ok><BButton>Save</BButton></template>   <!-- today: a button in a button -->
</BDialogActions>

<BDialogActions>
  <template #ok-content>Save</template>              <!-- proposed -->
</BDialogActions>
```

**Recommendation: yes.** The component is new in v6, so it costs nothing. No slot for replacing these buttons is needed: write your own in `#footer` and call `ok()` or `cancel()` from its scope.

### 4. Fix `BFormSpinbutton` `#increment` / `#decrement` by adding `props` and `-content` slots?

Today they replace the button but give you no way to change the value, and the docs wrongly say they fill it.

```vue-html
<!-- today: the button disappears, and only the icon is left -->
<template #increment><PlusIcon /></template>

<!-- proposed -->
<template #increment-content><PlusIcon /></template>                     <!-- new icon, same button -->
<template #increment="{ props }"><MyButton v-bind="props" /></template>  <!-- your own button -->
```

**Recommendation: yes, both.** Nothing that works in 1.x breaks. The alternative is to make `#increment` fill the button, as the docs say, but that would put a button in a button for anyone who passes one.

### 5. `BCarousel`: keep one `#controls` slot and add `props` for each button?

```vue-html
<!-- one slot (recommended) -->
<template #controls="{ props }">
  <MyButton v-bind="props.prev" icon="left" />
  <MyButton v-bind="props.next" icon="right" />
</template>

<!-- separate slots -->
<template #prev="{ props }"><MyButton v-bind="props" icon="left" /></template>
<template #next="{ props }"><MyButton v-bind="props" icon="right" /></template>
```

**Recommendation: one slot.** It fits changing all buttons at once, and it is the only option that allows another layout. Separate slots are shorter only when you change a single button, and they can be added later without a break.
