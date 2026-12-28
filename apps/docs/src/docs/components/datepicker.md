---
title: Datepicker
description: 'A date picker for single dates, several dates and date ranges, following the Bootstrap 6 Datepicker and built on vanilla-calendar-pro.'
---

## Overview

`BDatepicker` implements the [Bootstrap 6 Datepicker](https://getbootstrap.com/docs/6.0/forms/datepicker/). The calendar is [vanilla-calendar-pro](https://vanilla-calendar.pro/), styled by Bootstrap's CSS, and opens in a [`BMenu`](/docs/components/menu) popup below a read-only input. Click the input, or press <kbd>Enter</kbd>, <kbd>Space</kbd> or <kbd>↓</kbd> on it, to open the calendar.

<<< DEMO ./demo/DatepickerOverview.vue#template{vue-html}

`vanilla-calendar-pro` is a required peer dependency, as it is for Bootstrap's own Datepicker:

```bash
npm i vanilla-calendar-pro
```

Attributes (including `class`) go to the input, or to the button with `button`, or to the wrapper with `inline`. `BFormField` passes `id` and `aria-describedby` through its slot props.

### `v-model`

The model holds ISO `YYYY-MM-DD` strings, never `Date` objects, so it has no time zone and renders the same on the server. Its shape follows `selection-mode`:

| `selection-mode`   | Model                  |
| ------------------ | ---------------------- |
| `single` (default) | `string \| null`       |
| `multiple`         | `string[]`             |
| `multiple-ranged`  | `[start, end]` or `[]` |

`change` is emitted only when the user picks dates, not when the model changes from outside. `v-model:open` controls the popup.

## Date ranges

With `selection-mode="multiple-ranged"` the first click picks the start and the second the end. The model updates once both are picked, and the popup closes. Until then, screen readers hear `range-end-message` ("Choose an end date."). Closing the popup with only a start picked keeps the previous range. Use `display-months-count` to show several months side by side; a popup shows one month on screens narrower than 576px.

<<< DEMO ./demo/DatepickerRange.vue#template{vue-html}

## Multiple dates

With `selection-mode="multiple"` each click adds or removes a date and the popup stays open. Close it with <kbd>Escape</kbd> or a click outside.

<<< DEMO ./demo/DatepickerMultiple.vue#template{vue-html}

## Minimum, maximum and disabled dates

`date-min` and `date-max` limit the dates that can be picked. `disabled-dates` takes ISO dates, `Date`s and `'YYYY-MM-DD:YYYY-MM-DD'` ranges, and `disabled-weekdays` takes weekdays from `0` (Sunday) to `6`.

<<< DEMO ./demo/DatepickerDisabled.vue#template{vue-html}

## Locale and format

`locale` (a BCP 47 tag) sets the month and weekday names and the input text. `date-format` takes `Intl.DateTimeFormat` options or a function `(date, locale) => string`. `first-weekday` sets the first day of the week (default `1`, Monday).

<<< DEMO ./demo/DatepickerLocale.vue#template{vue-html}

Without `locale`, the browser's locale is used. The server can't know it, so it renders the ISO dates and the browser formats them after mounting. To avoid that, set `locale` for every datepicker with `BApp`'s `defaults`: `{ BDatepicker: { locale: 'en-US' } }`.

## Button trigger

`button` renders a `.btn-outline` button that shows the dates (or the `placeholder`) instead of an input. For any other trigger, use the `activator` slot and bind its `props` to your element. The popup is then named after that element's `aria-label` or `<label>`, and focus returns to it after a date is picked.

<<< DEMO ./demo/DatepickerButton.vue#template{vue-html}

## Inline

`inline` renders the calendar in place, with no trigger or popup. Give it an `aria-label`. With `name`, the dates are submitted as a hidden input.

<<< DEMO ./demo/DatepickerInline.vue#template{vue-html}

## With form adorn

Inside [`BFormAdorn`](/docs/components/form-adorn) the input becomes a `.form-ghost` and the popup lines up with the wrapper. The wrapper is a `<label>`, which can't contain the calendar's buttons, so there the popup is moved next to the wrapper after mounting.

<<< DEMO ./demo/DatepickerAdorn.vue#template{vue-html}

## In dialogs and drawers

The popup renders in place, after the input, so it opens above a native `BDialog` or `BDrawer`. A popup moved elsewhere with `teleport-to` renders below an open dialog.

<<< DEMO ./demo/DatepickerDialog.vue#template{vue-html}

## Forms

With `name`, a hidden input submits the dates as ISO strings joined with `,`. The visible input has no name, so its formatted text is not submitted.

## Keyboard

| Key                                                           | Action                                                  |
| ------------------------------------------------------------- | ------------------------------------------------------- |
| <kbd>Enter</kbd>, <kbd>Space</kbd>, <kbd>↓</kbd> on the input | Opens the popup and focuses the selected day, or today  |
| Arrow keys                                                    | Move between days, across months                        |
| <kbd>Page Up</kbd> / <kbd>Page Down</kbd>                     | Previous / next month (with <kbd>Shift</kbd>: year)     |
| <kbd>Home</kbd> / <kbd>End</kbd>                              | First / last day of the week                            |
| <kbd>Enter</kbd>, <kbd>Space</kbd>                            | Picks the focused day                                   |
| <kbd>Escape</kbd>                                             | Closes the popup and returns focus to the input         |
| <kbd>Tab</kbd>                                                | Moves through the calendar; leaving it closes the popup |

## Times

Bootstrap 6 has no time picker. Use a native `<BFormInput type="time">`, and two of them for a range. For a native date field, `<BFormInput type="date">` works too.

<<< DEMO ./demo/DatepickerTime.vue#template{vue-html}

## Other vanilla-calendar-pro options

`vcp-options` passes other [vanilla-calendar-pro options](https://vanilla-calendar.pro/docs/reference/settings) as they are, for example `labels` to translate the navigation buttons' labels. The options the component sets from its props are left out of its type. Like Bootstrap, the component loads only the `months` extension, so the `time`, `weeks` and other extensions' options have no effect.
