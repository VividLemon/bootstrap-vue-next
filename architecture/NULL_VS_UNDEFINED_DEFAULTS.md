# `undefined` vs `null` prop defaults (H3)

Investigation for D6 / H3, on `bootstrap-v6` at `378ec1035`, Vue 3.5.45. No source was changed. Experiments ran in a throwaway copy outside the repository.

> **Status:** questions 1 to 5 are decided (K19 to K24 in [`BOOTSTRAP_V6_OPEN_QUESTIONS.md`](./BOOTSTRAP_V6_OPEN_QUESTIONS.md)). #298 removed the 18 `null` defaults (§4), made a global `null` clear a default (§5) and fixed the form wrappers (§4, §10). The text below describes the state before it.

## 1. Answer

**Rule:** _Give an optional prop no entry in `withDefaults` when it has no default, write `undefined` only when its type includes Boolean, and keep `null` for a value the user passes to turn something off._

- **Changing the `undefined` defaults to `null` is not worth it.** It is a large breaking change to the types, it breaks behavior, and users gain nothing.
- `undefined` does mean "no value", and Vue acts on that: it lets the next default apply (a child component's, a global one, a function's). `null` means "the user chose nothing", so it stops every one of them.
- Removing the 614 non-Boolean entries is safe and optional. Leaving them is also fine.
- Three `state: null` defaults cause a bug today (§4). That is worth fixing on its own.

## 2. Counts

`withDefaults` has 1378 entries: 740 `undefined`, 18 `null`, 620 real values. The earlier "about 830" was an estimate.

| Group of `undefined` entries                          | Count   | Under the rule   | If changed to `null`                                         |
| ----------------------------------------------------- | ------- | ---------------- | ------------------------------------------------------------ |
| Type includes Boolean                                 | 126     | keep `undefined` | not tried; `null` also stops the cast to `false`             |
| Passed on to a child component                        | 183     | no entry         | the child's own and global defaults stop applying            |
| Compared with `undefined`, or given to code that does | 44      | no entry         | wrong classes, wrong element or an exception                 |
| The rest                                              | 387     | no entry         | no behavior failure in the suite; types still have to change |
| **Total**                                             | **740** |                  |                                                              |

So 126 keep `undefined`, 614 need no default, and none should become `null`. Appendix A lists every entry.

The split between the last three groups comes from a script that compiles each component and records how every prop is used, corrected by test runs. A prop with both a forwarded and a strict use is counted as forwarded. 387 is an upper bound: it means no test noticed.

Not counted: 8 `defineModel(..., { default: undefined })` calls (`BTabs`, `BTable` `sortBy`, `BStepper`, `BFormRadio`, `BFormRadioGroup`, `BFormCheckbox`, `BButton` `pressed`, `BAccordion`). Leave them as they are; several have Boolean types.

## 3. What was tested

Full unit suite (5703 tests, 0 failures on the base) and `vue-tsc`, per variant:

| Variant                                             | Failing tests                                | Type errors  |
| --------------------------------------------------- | -------------------------------------------- | ------------ |
| All 614 non-Boolean `undefined` → `null`            | **331**                                      | **558**      |
| Only the 387 "rest" → `null`                        | 6, all of them specs that expect `undefined` | not run      |
| 614 non-Boolean entries deleted                     | **0**                                        | **0**        |
| All 740 deleted, Boolean ones included              | **65**                                       | not run      |
| 614 deleted and the 18 `null` defaults removed (§6) | **0**                                        | 2, one cause |
| `useDefaults` accepts a global `null` (§5)          | 0                                            | not run      |

Not checked: a browser, the docs and playground type checks, and the Nuxt package.

### Why Boolean props keep `undefined`

```ts
defineProps<{ a?: boolean; b?: boolean; c?: string }>() // nothing passed
// a, no entry:          false      Vue casts a missing Boolean
// b, `b: undefined`:    undefined  an entry stops the cast
// c, no entry:          undefined  same as `c: undefined`
```

This includes unions such as `boolean | null` (`state`) and `boolean | string` (`ariaInvalid`, `icon`). Without the entry, every untouched `BFormInput` renders `is-invalid`. No other reason to keep an entry turned up.

### What `null` changes

| Mechanism                   | `undefined`            | `null`                                                                                           |
| --------------------------- | ---------------------- | ------------------------------------------------------------------------------------------------ |
| Vue prop default            | applied                | not applied                                                                                      |
| `useDefaults`, prop passed  | global default applies | counts as passed, so the global default is ignored                                               |
| `useDefaults`, global value | falls through          | **also falls through**, because of `??` (§5)                                                     |
| Default parameter           | applied                | not applied: Floating UI `padding: null` throws `Cannot read properties of null (reading 'top')` |
| `Intl.*(locale)`            | runtime locale         | throws `TypeError`                                                                               |
| `=== undefined` checks      | "not set"              | "set": `btn-null`, `props.formatter is not a function`, a `BButton` becomes `<a href="#">`       |
| `??`, `\|\|`, `?.`, `if`    | same                   | same                                                                                             |
| Attribute on an element     | left out               | left out                                                                                         |
| `'x' in props`              | `true`                 | `true`; the library doesn't use this check on component props                                    |
| Vue runtime prop check      | no warning             | no warning when optional, a warning when required                                                |

## 4. Props that default to `null` today

There are 18. In each of them `null` only means "not set", so none needs to be `null`.

| Prop                                   | Components                                                                                                                                                              | `null` means     | Consistent?                                                                                                                                          |
| -------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `state` (11)                           | `BFormSelect` + Base, `BFormRadioGroup` + Base, `BFormCheckboxGroup` + Base, `BFormFile`, `BFormSpinbutton`, `BFormField`, `BFormValidFeedback`, `BFormInvalidFeedback` | no validation    | **No.** 8 others use `undefined`: `BFormInput`, `BFormTextarea`, `BFormCheckbox`, `BFormRadio`, `BFormRange`, `BFormOtp`, `BCombobox`, `BDatepicker` |
| `variant` (2)                          | `BAvatar`, `BBadge`                                                                                                                                                     | no variant class | Yes. `BButton` and `BMenu` default to `'solid'`, and `null` clears it                                                                                |
| `offset`, `reference`, `activator` (3) | `BPopover`                                                                                                                                                              | automatic / none | **No.** `BTooltip` uses `undefined` for all three, `BMenu` for `reference`                                                                           |
| `maxItems`, `separator` (2)            | `BCombobox`                                                                                                                                                             | no limit / off   | Used once each                                                                                                                                       |

### The bug this causes

`BFormSelect` hands its own `state` to `BFormSelectBase`, and the base reads the global defaults. The wrapper's `null` counts as passed:

```ts
createBootstrap({ components: { BFormSelect: { state: false, size: 'lg' } } })
// <BFormSelect /> today:            class="form-control form-control-lg"   state is ignored
// with `state: undefined` in both:  the select also gets `is-invalid`
```

`BFormRadioGroup` and `BFormCheckboxGroup` have the same bug (tested). `size` works because its default is `undefined`.

The cause is wider than `null`: any real default in these wrappers blocks the global one too. Global `required`, `disabled` and `selectSize` on `BFormSelect`, and `stacked` and `buttonVariant` on `BFormRadioGroup`, are ignored (tested). That needs its own fix in the wrappers.

## 5. Where the two differ on purpose

Here `undefined` means "use the default" and `null` means "turn it off". A `null` default would remove this distinction.

| Prop                                                                   | `undefined`                  | `null`                   |
| ---------------------------------------------------------------------- | ---------------------------- | ------------------------ |
| Keys of `color` objects (`:color="{ theme: null }"`)                   | component's default color    | no color class           |
| `BSubmenu` `triggers`                                                  | the menu's `submenuTriggers` | keyboard / `show()` only |
| `BPopover`, `BTooltip` `triggers`                                      | the component's own default  | opened by code only      |
| `variant` on `BButton`, `BMenu`; `close.variant` on `BAlert`, `BToast` | `'solid'`                    | no variant class         |
| `BOverlay` `blur`                                                      | `2px`                        | no blur                  |

Two places break this pattern today:

- **A global `null` is ignored.** `createBootstrap({ components: { BButton: { variant: null } } })` still renders `btn-solid`, while `<BButton :variant="null">` doesn't. `useDefaults` uses `??`; checking for `undefined` instead fixes it.
- **`buttonVariant: null` on `BFormRadioGroup` does nothing.** The radio reads it with `??` and falls back to `'solid'`.

## 6. Before and after

```ts
// 1. BButton `size`: plain optional prop, compared with `undefined`
size: undefined,                                   // before
                                                   // after: no entry
[`btn-${props.size}`]: props.size !== undefined,   // unchanged; a `null` default renders `btn-null`

// 2. BTooltip `strategy`: passed on to BPopover, which defaults to 'absolute'
strategy: undefined,                               // before
                                                   // after: no entry; `null` would replace 'absolute'

// 3. BButton `disabled`: Boolean
disabled: undefined,                               // before and after

// 4. BFormSelect and BFormSelectBase `state`: `boolean | null`
state: null,                                       // before
state: undefined,                                  // after: global defaults work

// 5. BCombobox `maxItems`: `number | null`
maxItems: null,                                    // before
props.maxItems !== null && values.length >= props.maxItems
                                                   // after: no entry
props.maxItems != null && values.length >= props.maxItems
```

## 7. What it means for users

|                       | `null` defaults                                        | The rule                                                                                                   |
| --------------------- | ------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------- |
| Public prop types     | 424 of the 465 affected declarations need `\| null`    | unchanged; `T \| null` stays where `null` turns something off                                              |
| Code reading a prop   | breaking: slots, template refs and wrappers get `null` | the 7 non-Boolean `null` defaults read `undefined` instead of `null`, and so does `state` on 11 components |
| Instance types        | become `T \| null`                                     | corrected, see below                                                                                       |
| Global defaults       | stop working through wrappers                          | three `state` cases start working                                                                          |
| Docs data             | up to 335 `default: undefined` lines to review         | the `null` defaults of `BAvatar` / `BBadge` `variant` and `BCombobox` `maxItems` / `separator`             |
| Breaking-change table | one row per component                                  | one row at most                                                                                            |

**A correction to `REQUIRED_PROPS_AUDIT.md`:** deleting the entries does change the emitted `.d.ts` files. Today they claim a prop without a default always has a value:

```ts
type Item = InstanceType<typeof BAccordionItem>
const title: Item['title'] = undefined
// today:   error, `title` is typed `string`, although it is `undefined` at runtime
// deleted: fine, `string | undefined`
```

The new type is right, but strict code that reads props from a template ref can get a new type error. `$props`, which templates use, is unchanged.

## 8. Size and value

| Option                                | Work                                                                                         | Gain                                                              | Verdict                |
| ------------------------------------- | -------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- | ---------------------- |
| A. `null` defaults                    | 614 entries, 424 type declarations, at least 227 props whose use needs checking, docs, specs | none found                                                        | **Don't**              |
| B. `state: null` → `undefined`        | 11 entries, and `useStateClass` must accept `undefined`                                      | fixes the three wrappers; one meaning for `state`                 | **Do, any time**       |
| C. Remove the other 7 `null` defaults | 7 entries, 2 checks (`!== null` → `!= null`), 4 docs values                                  | the rule has no exceptions                                        | Do together with B     |
| D. Delete 614 `undefined` entries     | script, plus turning off `vue/require-default-prop`                                          | 11 KB less unminified JS (0.7 KB gzipped), correct instance types | Optional, last         |
| E. Leave the 740 as they are          | none                                                                                         | none                                                              | Fine if D isn't wanted |

Risk of D: without the lint rule nothing reminds a contributor that an optional Boolean needs `undefined` when "not passed" matters. The suite catches the present cases (65 failures), but not a new prop without a test. The rule belongs in `AGENTS.md`.

## 9. Questions for the maintainer

1. **Drop the idea of `null` defaults?** `size: null` instead of `size: undefined` in `BButton` renders `btn-null` until every check changes, and `size` becomes `Size | null` for users. Recommendation: yes, drop it.
2. **Change the 18 `null` defaults to match the rule (B and C)?** For example `state: null` → `state: undefined` in `BFormSelect`, which makes `createBootstrap({ components: { BFormSelect: { state: false } } })` work. Recommendation: yes.
3. **Delete the 614 `prop: undefined` entries (D)?** `size: undefined` disappears from `BButton`, `disabled: undefined` stays because it is a Boolean, and `vue/require-default-prop` is turned off. Recommendation: yes, but last. Skipping it costs nothing.
4. **Should a global `null` clear a default, as the prop does?** `createBootstrap({ components: { BButton: { variant: null } } })` keeps `btn-solid` today. Recommendation: yes; no test fails with that change.
5. **Should `null` from untyped code count as "not set"?** `<BButton :size="null">` renders `btn-null` and `<BButton :to="null">` renders `<a href="#">`. The types forbid both, but Vue doesn't warn. Recommendation: leave it; `!= null` in new code is enough.

## 10. Found on the way

- Form wrappers block global defaults for every prop with a real default (§4).
- `apps/docs/src/data/components/app.data.ts` says `BApp` `teleportTo` defaults to `null`; the source says `undefined`.
- 10 docs data lines use the string `'undefined'`, which the reference tables show in quotes like a real string.

## Appendix A: every `undefined` entry

### Boolean: keep `undefined` (126)

- `BAlert`: noRel, active, disabled, icon, replace
- `BBadge`: active, disabled, icon, replace
- `BBreadcrumbItem`: disabled, icon, replace
- `BButton`: disabled, replace
- `BCardImg`: blank, block, fluid, fluidGrow, lazy, rounded, thumbnail
- `BCombobox`: allowCustom, ariaInvalid, filter, state
- `BDatepicker`: ariaInvalid, state
- `BFormCheckbox`: button, plain, state, switch, uncheckedValue
- `BFormCheckboxGroup`: ariaInvalid
- `BFormCheckboxGroupBase`: ariaInvalid
- `BFormInput`: ariaInvalid, state
- `BFormOtp`: ariaInvalid, state
- `BFormRadio`: button, plain, state
- `BFormRadioGroup`: ariaInvalid
- `BFormRadioGroupBase`: ariaInvalid
- `BFormRange`: ariaInvalid, state
- `BFormSelect`: ariaInvalid
- `BFormSelectBase`: ariaInvalid
- `BFormTextarea`: ariaInvalid, state
- `BLink`: active, prefetch
- `BListGroupItem`: disabled, icon, replace
- `BMenuItem`: selected, active, disabled, icon, replace
- `BNavForm`: floating, novalidate, validate
- `BNavItem`: active, disabled, icon, noRel, prefetch, replace
- `BNavbarBrand`: active, disabled, icon, replace
- `BProgress`: animated, showProgress, showValue, striped
- `BStepperItem`: active, current
- `BTab`: lazy, unmountLazy
- `BTable`: footClone, bordered, borderless, captionTop, hover, noBorderCollapse, outlined, fixed, responsive, stacked, striped, stripedColumns, small, stickyHeader
- `BTableLite`: bordered, borderless, captionTop, hover, noBorderCollapse, outlined, fixed, responsive, stacked, striped, stripedColumns, small, stickyHeader
- `BToast`: noRel, active, disabled, icon, replace
- `BTooltip`: teleportDisabled, inline, interactive, lazy, noAutoClose, noTransition, noFlip, noHide, noShift, noninteractive, realtime, show, unmountLazy, visible

### Passed on to a child: no entry (183)

- `BAlert`: activeClass, exactActiveClass, href, opacity, rel, routerComponentName, target, to, underline, color
- `BApp`: teleportTo
- `BBadge`: activeClass, exactActiveClass, href, opacity, rel, routerComponentName, target, to, underline, color
- `BBreadcrumbItem`: activeClass, exactActiveClass, href, opacity, rel, routerComponentName, target, to, underline, color
- `BButton`: activeClass, exactActiveClass, href, opacity, rel, routerComponentName, target, to, underline, color
- `BCard`: bodyColor, footerColor, headerColor, subtitle, subtitleColor, title
- `BCardBody`: subtitleColor
- `BCardImg`: blankColor, height, roundedSides, sizes, src, srcset, width
- `BCarouselSlide`: imgAlt, imgSrc, imgSrcset
- `BFormCheckboxGroup`: buttonColor, form, id, name, size
- `BFormDatalist`: fields, id
- `BFormRadioGroup`: buttonColor, form, id, name, size
- `BFormSelect`: fields, form, id, name, size
- `BFormSelectBase`: fields
- `BListGroupItem`: activeClass, exactActiveClass, href, opacity, rel, routerComponentName, target, to, underline, color
- `BMenu`: size, teleportTo
- `BMenuItem`: color, activeClass, exactActiveClass, href, opacity, rel, routerComponentName, target, to, underline
- `BNavForm`: role, id
- `BNavItem`: activeClass, href, opacity, prefetchedClass, prefetchOn, rel, routerComponentName, target, to, underline, color
- `BNavItemMenu`: boundaryPadding, floatingMiddleware, id, menuAttrs, reference, responsivePlacement, teleportTo, text
- `BNavOverflow`: menuAttrs, toggleAttrs
- `BNavbarBrand`: activeClass, exactActiveClass, href, opacity, rel, routerComponentName, target, to, underline, color
- `BPlaceholderButton`: animation, cols, width
- `BPlaceholderCard`: footerAnimation, footerSize, headerAnimation, headerSize, imgSrc
- `BPlaceholderTable`: animation, footerAnimation, footerSize, headerAnimation, headerSize, size
- `BPopover`: teleportTo
- `BProgress`: color, precision, value
- `BTable`: caption, align, fieldColumnAttrs, detailsTdAttrs, modelValue, primaryKey, tbody, tfoot, thead, tableAttrs, id
- `BTableLite`: tableAttrs, id, color
- `BToast`: activeClass, exactActiveClass, href, opacity, rel, routerComponentName, target, to, underline, color
- `BTooltip`: teleportTo, bodyAttrs, floatingMiddleware, id, offset, reference, strategy, activator, title, titleAttrs

### Compared with `undefined`: no entry (44)

- `BBadge`: placement
- `BButton`: size
- `BButtonGroup`: size
- `BCard`: align
- `BDatepicker`: locale
- `BDialog`: size, slide
- `BDrawer`: responsive
- `BFormAdorn`: size
- `BFormCheckbox`: size
- `BFormCheckboxGroupBase`: size
- `BFormFile`: size
- `BFormInput`: formatter
- `BFormRadio`: size
- `BFormRadioGroupBase`: size
- `BFormRange`: formatter
- `BFormSelectBase`: size
- `BFormSpinbutton`: size
- `BFormStrength`: scorer, thresholds
- `BFormTextarea`: formatter
- `BInputGroup`: size
- `BLink`: target
- `BMenu`: boundaryPadding, floatingMiddleware
- `BNav`: align
- `BNavbar`: fixed, sticky
- `BNavbarNav`: align
- `BPagination`: size
- `BPlaceholder`: animation, size, width
- `BPlaceholderTable`: footerColumns, headerColumns
- `BPopover`: boundaryPadding, floatingMiddleware
- `BProgressBar`: label
- `BStepperItem`: to
- `BSubmenu`: triggers
- `BTable`: filter, provider
- `BTableLite`: align
- `BTabs`: align

### The rest: no entry (387)

- `BAccordion`: color, id, name, size
- `BAccordionItem`: bodyAttrs, headerAttrs, id, title
- `BAlert`: alertAttrs, body, bodyAttrs, close, headerAttrs, id, title
- `BApp`: defaults
- `BAvatar`: color, size, src, status, statusLabel, text
- `BAvatarGroup`: size
- `BBreadcrumb`: items, id, olAttrs
- `BBreadcrumbItem`: text
- `BCard`: bodyAttrs, footer, footerAttrs, header, headerAttrs, imgAlt, imgAttrs, imgHeight, imgSrc, imgWidth, color
- `BCardBody`: subtitle, text, title, color
- `BCardFooter`: text, color
- `BCardHeadFoot`: color, text
- `BCardHeader`: text, color
- `BCardSubtitle`: text, color
- `BCardText`: text
- `BCardTitle`: text
- `BCarousel`: id
- `BCarouselSlide`: id, interval
- `BChip`: color, id, value
- `BCol`: alignSelf, cols, offset, order
- `BCollapse`: id
- `BCombobox`: fields, form, id, inputAttrs, menuAttrs, name, placeholder, searchAttrs, size, teleportTo
- `BContainer`: gutterX, gutterY
- `BDatepicker`: dateFormat, dateMax, dateMin, disabledDates, disabledWeekdays, form, id, name, placeholder, size, teleportTo, vcpOptions
- `BDialog`: body, bodyAttrs, bodyColor, focus, footerAttrs, footerColor, headerAttrs, headerClose, headerColor, id, title, titleAttrs
- `BDialogActions`: cancelAttrs, okAttrs
- `BDrawer`: bodyAttrs, focus, footerAttrs, headerAttrs, headerClose, id, title, titleAttrs
- `BForm`: id
- `BFormAdorn`: endText, startText
- `BFormCheckbox`: wrapperAttrs, inputAttrs, ariaLabel, ariaLabelledby, buttonVariant, buttonColor, color, description, form, id, name
- `BFormCheckboxGroup`: fields
- `BFormCheckboxGroupBase`: buttonColor, form, id, name
- `BFormDatalistBase`: fields, id
- `BFormField`: description, invalidFeedback, label, labelAttrs, labelFor, validFeedback
- `BFormFile`: ariaLabel, ariaLabelledby, browseText, capture, dropPlaceholder, fileNameFormatter, ariaLiveFormatter, form, id, labelAttrs, name
- `BFormFloatingLabel`: label, labelFor
- `BFormGroup`: description, label, labelAttrs
- `BFormInput`: max, min, step, autocomplete, form, id, list, name, placeholder, size
- `BFormInvalidFeedback`: ariaLive, id, role, text
- `BFormOtp`: ariaLabel, form, groups, id, name, pasteTransformer, size, wrapperAttrs
- `BFormRadio`: ariaLabel, ariaLabelledby, buttonVariant, buttonColor, color, description, form, id, name
- `BFormRadioGroup`: fields
- `BFormRadioGroupBase`: buttonColor, form, id, name
- `BFormRange`: color, form, id, name, ticks, wrapperAttrs
- `BFormRating`: id, locale, form, name, size, color
- `BFormSelectBase`: form, id, name
- `BFormSelectOption`: value
- `BFormSelectOptionGroup`: fields, label
- `BFormSpinbutton`: ariaControls, ariaLabel, form, formatterFn, id, labels, locale, name, placeholder, repeat
- `BFormStrength`: messages, segmentAttrs, textAttrs, weights
- `BFormText`: id, text, color
- `BFormTextarea`: autocomplete, form, id, list, name, placeholder, size, maxRows
- `BFormValidFeedback`: ariaLive, id, role, text
- `BGrid`: columns, flow, gap, rows
- `BGridItem`: cols, fill, start
- `BImg`: height, sizes, src, srcset, placement, width, roundedSides
- `BInputGroup`: append, id, prepend
- `BInputGroupText`: text
- `BLink`: href, opacity, prefetchOn, prefetchedClass, rel, to, underline, color
- `BMenu`: color, id, menuAttrs, reference, responsivePlacement, text
- `BMenuHeader`: text
- `BMenuItem`: description, text
- `BMenuText`: text
- `BNavForm`: wrapperAttrs, formAttrs
- `BNavItem`: linkAttrs
- `BNavItemMenu`: toggleAttrs
- `BNavText`: text
- `BNavbar`: color
- `BNavbarDrawer`: bodyAttrs, focus, footerAttrs, headerAttrs, headerClose, id, title, titleAttrs
- `BNavbarToggle`: target
- `BOrchestrator`: filter
- `BOverlay`: bgCss, spinner, roundedSides, color
- `BPagination`: ellipsis, first, labels, last, next, prev, ariaControls, listAttrs, pageAttrs, color
- `BPlaceholder`: color
- `BPlaceholderButton`: color
- `BPlaceholderCard`: animation, footerColor, headerColor, size, color
- `BPlaceholderTable`: footerColor, headerColor, color
- `BPopover`: bodyAttrs, body, id, title, titleAttrs
- `BProgress`: ariaLabel, height
- `BProgressBar`: ariaLabel, max, color
- `BRow`: gutterX, gutterY, alignV, alignH, alignContent, cols
- `BSpinner`: label, color
- `BStepperItem`: color, href
- `BSubmenu`: delay, id, menuAttrs, text
- `BTab`: buttonId, id, title, titleItemAttrs, titleLinkAttrs, value
- `BTable`: filterFunction, filterable, noProvider, selectionColor, sortCompare, labels, empty
- `BTableLite`: caption, fieldColumnAttrs, detailsTdAttrs, modelValue, primaryKey, tbody, tfoot, thead
- `BTableSimple`: id, tableAttrs, color
- `BTabs`: activeNavLinkAttrs, activeTabAttrs, contentAttrs, id, inactiveNavLinkAttrs, inactiveTabAttrs, navAttrs, navLinkAttrs, navWrapperAttrs, tabAttrs
- `BTbody`: color
- `BTd`: colspan, rowspan, color
- `BTfoot`: color
- `BTh`: colspan, rowspan, scope, color
- `BThead`: color
- `BToast`: body, bodyAttrs, close, headerAttrs, id, title, toastAttrs
- `BTr`: color
