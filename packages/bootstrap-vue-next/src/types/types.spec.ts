import { describe, expect, it } from 'vite-plus/test'
import * as library from '../index'
import { isTableField, isTableFieldRaw } from './index'

describe('table field guards', () => {
  it('are exported as functions, not only as types', () => {
    expect(library.isTableField).toBe(isTableField)
    expect(library.isTableFieldRaw).toBe(isTableFieldRaw)
    expect(library.Types.isTableField).toBe(isTableField)
    expect(library.Types.isTableFieldRaw).toBe(isTableFieldRaw)
  })

  it('isTableField accepts only objects with a key', () => {
    expect(isTableField({ key: 'name' })).toBe(true)
    expect(isTableField({ label: 'Name' })).toBe(false)
    expect(isTableField('name')).toBe(false)
    expect(isTableField(null)).toBe(false)
  })

  it('isTableFieldRaw also accepts a field name', () => {
    expect(isTableFieldRaw('name')).toBe(true)
    expect(isTableFieldRaw({ key: 'name' })).toBe(true)
    expect(isTableFieldRaw(1)).toBe(false)
  })
})
