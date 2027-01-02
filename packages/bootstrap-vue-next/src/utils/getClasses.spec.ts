import {describe, expect, it} from 'vitest'
import {getClasses} from './getClasses'

describe('getClasses', () => {
  it('returns classes for truthy props', () => {
    const props = {borderColor: 'primary', borderWidth: true}
    const result = getClasses({
      props,
      propPrefix: 'border',
    })
    expect(result).toContain('border-color-primary')
    expect(result).toContain('border-width')
  })

  it('skips falsy props', () => {
    const props = {borderColor: null, borderWidth: undefined}
    const result = getClasses({
      props,
      propPrefix: 'border',
    })
    expect(result).toEqual([])
  })

  it('returns empty array when props is empty', () => {
    const props = {}
    const result = getClasses({props, propPrefix: 'btn'})
    expect(result).toEqual([])
  })

  it('handles boolean true prop values (omits "true" from class)', () => {
    const props = {bgColor: true}
    const result = getClasses({props, propPrefix: 'bg'})
    expect(result).toContain('bg-color')
  })

  it('uses custom classPrefix when provided', () => {
    const props = {textVariant: 'danger'}
    const result = getClasses({props, propPrefix: 'text'}, {classPrefix: 'txt'})
    expect(result).toContain('txt-variant-danger')
  })

  it('skips a numeric zero unless allowZero is set', () => {
    const props = {offsetMd: 0, offsetLg: false, offsetXl: undefined}
    expect(getClasses({props, propPrefix: 'offset'})).toEqual([])
    expect(getClasses({props, propPrefix: 'offset'}, {allowZero: true})).toEqual(['offset-md-0'])
  })
})
