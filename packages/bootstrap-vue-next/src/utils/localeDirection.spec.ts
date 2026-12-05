import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { getLocaleDirection } from './localeDirection'

// Intl's members are non-enumerable, so inherit from it instead of spreading it
const stubLocaleClass = (Locale: new () => object) => {
  vi.stubGlobal('Intl', Object.assign(Object.create(Intl), { Locale }))
}

const stubLocale = (members: Record<string, unknown>) => {
  stubLocaleClass(
    class {
      constructor() {
        Object.assign(this, members)
      }
    },
  )
}

describe('getLocaleDirection', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('reads the direction from getTextInfo() when only the method exists', () => {
    stubLocale({ getTextInfo: () => ({ direction: 'rtl' }) })
    expect(getLocaleDirection('ar-EG')).toBe('rtl')
  })

  it('falls back to the textInfo getter when only the getter exists', () => {
    stubLocale({ textInfo: { direction: 'rtl' } })
    expect(getLocaleDirection('ar-EG')).toBe('rtl')
  })

  it('prefers getTextInfo() over textInfo when both exist', () => {
    stubLocale({ getTextInfo: () => ({ direction: 'ltr' }), textInfo: { direction: 'rtl' } })
    expect(getLocaleDirection('en-US')).toBe('ltr')
  })

  it('returns undefined when the runtime has neither', () => {
    stubLocale({})
    expect(getLocaleDirection('ar-EG')).toBeUndefined()
  })

  it('returns undefined when the locale is invalid', () => {
    stubLocaleClass(
      class {
        constructor() {
          throw new RangeError('Incorrect locale information provided')
        }
      },
    )
    expect(getLocaleDirection('not a locale')).toBeUndefined()
  })

  it('knows ar-EG is rtl and en-US is ltr on this runtime', () => {
    expect(getLocaleDirection('ar-EG')).toBe('rtl')
    expect(getLocaleDirection('en-US')).toBe('ltr')
  })
})
