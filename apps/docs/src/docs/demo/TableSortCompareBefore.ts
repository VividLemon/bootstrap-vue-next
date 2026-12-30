// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-nocheck
// #region snippet
const sortCompare = (a, b, key, sortDesc, formatter, localeOptions, locale) =>
  // Use the default sorting for the other columns
  key === 'name' ? a.name.localeCompare(b.name, locale, localeOptions) : false
// #endregion snippet
