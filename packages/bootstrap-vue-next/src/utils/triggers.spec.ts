import { describe, expect, it } from 'vite-plus/test'
import { resolveTriggers } from './triggers'

describe('resolveTriggers', () => {
  it('resolves a single trigger', () => {
    expect(resolveTriggers('click')).toEqual({ click: true, hover: false, focus: false })
  })

  it('resolves a list, ignoring order and duplicates', () => {
    expect(resolveTriggers(['focus', 'hover', 'hover'])).toEqual({
      click: false,
      hover: true,
      focus: true,
    })
    expect(resolveTriggers(['hover', 'focus'])).toEqual(resolveTriggers(['focus', 'hover']))
  })

  it('turns every trigger off for null, an empty list or undefined', () => {
    const off = { click: false, hover: false, focus: false }
    expect(resolveTriggers(null)).toEqual(off)
    expect(resolveTriggers([])).toEqual(off)
    expect(resolveTriggers(undefined)).toEqual(off)
  })
})
