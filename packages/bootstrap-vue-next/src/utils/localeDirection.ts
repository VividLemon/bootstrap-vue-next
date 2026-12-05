type TextDirection = 'ltr' | 'rtl'

interface TextInfo {
  direction?: TextDirection
}

/**
 * The writing direction of a locale, or `undefined` when the runtime can't tell.
 *
 * The Intl Locale Info proposal replaced the `textInfo` getter with the `getTextInfo()`
 * method. Newer runtimes (Firefox, Node 26) only have the method, older Chromium/V8 only
 * the getter, so try the method first and fall back to the getter.
 *
 * @internal
 */
export const getLocaleDirection = (locale: string): TextDirection | undefined => {
  try {
    const loc = new Intl.Locale(locale) as Intl.Locale & {
      getTextInfo?: () => TextInfo
      textInfo?: TextInfo
    }
    const info = typeof loc.getTextInfo === 'function' ? loc.getTextInfo() : loc.textInfo
    return info?.direction
  } catch {
    return undefined
  }
}
