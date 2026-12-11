import type { DatepickerDateFormat, DatepickerSelectionMode } from '../types/DatepickerTypes'

/**
 * Parses an ISO `'YYYY-MM-DD'` date as a local date (Bootstrap v6 `_parseIsoDate`). Returns
 * `null` for any other string and for dates that don't exist (`'2026-02-30'`)
 *
 * @internal
 */
export const parseIsoDate = (value: string): Date | null => {
  const parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!parts) return null
  const year = Number(parts[1])
  const month = Number(parts[2]) - 1
  const day = Number(parts[3])
  const date = new Date(0)
  date.setHours(0, 0, 0, 0)
  date.setFullYear(year, month, day)
  return date.getFullYear() === year && date.getMonth() === month && date.getDate() === day
    ? date
    : null
}

/**
 * A local date as an ISO `'YYYY-MM-DD'` string (Bootstrap v6 `_toIsoDate`)
 *
 * @internal
 */
export const toIsoDate = (date: Date): string =>
  `${String(date.getFullYear()).padStart(4, '0')}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`

/**
 * Formats one ISO date for display (Bootstrap v6 `_formatDate`): a `dateFormat` function, or
 * `Intl.DateTimeFormat` options, or `toLocaleDateString`
 *
 * @internal
 */
export const formatIsoDate = (
  value: string,
  locale: string | undefined,
  dateFormat: DatepickerDateFormat | undefined,
): string => {
  const date = parseIsoDate(value)
  if (!date) return value
  if (typeof dateFormat === 'function') return dateFormat(date, locale)
  if (dateFormat) return new Intl.DateTimeFormat(locale, dateFormat).format(date)
  return date.toLocaleDateString(locale)
}

/**
 * Formats selected dates for the trigger (Bootstrap v6 `_formatDateForInput`): a range is joined
 * with `' – '`, other lists with `', '`
 *
 * @internal
 */
export const formatIsoDates = (
  dates: readonly string[],
  mode: DatepickerSelectionMode,
  locale: string | undefined,
  dateFormat: DatepickerDateFormat | undefined,
): string =>
  dates
    .map((date) => formatIsoDate(date, locale, dateFormat))
    .join(mode === 'multiple-ranged' ? ' – ' : ', ')
