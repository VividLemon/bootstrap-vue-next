import type { Options } from 'vanilla-calendar-pro'

/** How many dates `BDatepicker` selects (v6 `selectionMode`) */
export type DatepickerSelectionMode = 'single' | 'multiple' | 'multiple-ranged'

/**
 * The `BDatepicker` model for a selection mode, as ISO `'YYYY-MM-DD'` strings: one date or `null`
 * (`single`), a list (`multiple`), or a complete `[start, end]` range or `[]` (`multiple-ranged`)
 */
export type DatepickerValue<Mode extends DatepickerSelectionMode = DatepickerSelectionMode> =
  Mode extends 'single'
    ? string | null
    : Mode extends 'multiple'
      ? string[]
      : [] | [start: string, end: string]

/** A date as `BDatepicker` takes it: an ISO `'YYYY-MM-DD'` string, a `Date` or a timestamp */
export type DatepickerDate = string | number | Date

/** Formats one date for display: `Intl.DateTimeFormat` options, or a function */
export type DatepickerDateFormat =
  | Intl.DateTimeFormatOptions
  | ((date: Date, locale: string | undefined) => string)

/**
 * vanilla-calendar-pro options passed through as they are (v6 `vcpOptions`). The keys
 * `BDatepicker` owns are left out: set them with its props
 */
export type DatepickerVcpOptions = Omit<
  Options,
  | 'type'
  | 'extensions'
  | 'inputMode'
  | 'positionToInput'
  | 'firstWeekday'
  | 'locale'
  | 'selectionDatesMode'
  | 'selectedDates'
  | 'displayMonthsCount'
  | 'dateMin'
  | 'dateMax'
  | 'disableDates'
  | 'disableWeekdays'
  | 'selectionTimeMode'
  | 'onClickDate'
  | 'onInit'
  | 'onUpdate'
  | 'onDestroy'
>
