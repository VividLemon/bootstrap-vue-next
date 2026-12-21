import { useRadiusElementClasses as useRadiusElementClassesBase } from '../../src/composables/useRadiusElementClasses'
import type { RadiusElementExtendables } from '../../src/types/RadiusElement'
import { describe, expect, it } from 'vite-plus/test'
import { computed } from 'vue'

const useRadiusElementClasses = (getter: () => RadiusElementExtendables) =>
  useRadiusElementClassesBase(computed(getter))

// Produced a string array of the rounded properties of the obj that have a truthy value
function findRoundedProperties(obj: Record<string, boolean>, str = ''): string[] {
  return Object.keys(obj).filter((key) => key.startsWith(`${str}rounded`) && obj[key])
}

describe('useRadiusElementClasses blackbox test', () => {
  it('value to contain property value', () => {
    const { classes: radiusElementClasses } = useRadiusElementClasses(() => ({}))
    expect(radiusElementClasses).toHaveProperty('value')
  })

  describe('when prop rounded=true', () => {
    it('radiusElementClasses contains property rounded-3', () => {
      const { classes: radiusElementClasses } = useRadiusElementClasses(() => ({
        rounded: true,
      }))
      expect(radiusElementClasses.value['rounded']).toEqual(true)
    })

    it('radiusElementClasses contains property rounded=true', () => {
      const { classes: radiusElementClasses } = useRadiusElementClasses(() => ({
        rounded: true,
      }))
      expect(radiusElementClasses.value['rounded']).toEqual(true)
    })
  })

  describe('when prop rounded=false', () => {
    it('radiusElementClasses does not contain any property rounded*=true', () => {
      const { classes: radiusElementClasses } = useRadiusElementClasses(() => ({
        rounded: false,
      }))
      expect(findRoundedProperties(radiusElementClasses.value)).toHaveLength(0)
    })
  })

  describe('when prop rounded=circle', () => {
    it('radiusElementClasses contains property rounded-circle', () => {
      const { classes: radiusElementClasses } = useRadiusElementClasses(() => ({
        rounded: 'circle',
      }))
      expect(radiusElementClasses.value).toHaveProperty('rounded-circle')
    })

    it('radiusElementClasses property rounded-circle=true', () => {
      const { classes: radiusElementClasses } = useRadiusElementClasses(() => ({
        rounded: 'circle',
      }))
      expect(radiusElementClasses.value).toHaveProperty('rounded-circle')
    })

    it('radiusElementClasses contains exactly one rounded*=true property', () => {
      const { classes: radiusElementClasses } = useRadiusElementClasses(() => ({
        rounded: 'circle',
      }))
      expect(findRoundedProperties(radiusElementClasses.value)).toHaveLength(1)
    })
  })

  describe('when prop rounded=pill', () => {
    it('radiusElementClasses contains property rounded-pill', () => {
      const { classes: radiusElementClasses } = useRadiusElementClasses(() => ({
        rounded: 'pill',
      }))
      expect(radiusElementClasses.value).toHaveProperty('rounded-pill')
    })

    it('radiusElementClasses property rounded-pill=true', () => {
      const { classes: radiusElementClasses } = useRadiusElementClasses(() => ({
        rounded: 'pill',
      }))
      expect(radiusElementClasses.value).toHaveProperty('rounded-pill')
    })

    it('radiusElementClasses contains exactly one rounded*=true property', () => {
      const { classes: radiusElementClasses } = useRadiusElementClasses(() => ({
        rounded: 'pill',
      }))
      expect(findRoundedProperties(radiusElementClasses.value)).toHaveLength(1)
    })
  })

  describe('when prop rounded="2" (string)', () => {
    it('radiusElementClasses contains property rounded-2', () => {
      const { classes: radiusElementClasses } = useRadiusElementClasses(() => ({
        rounded: '2',
      }))
      expect(radiusElementClasses.value).toHaveProperty('rounded-2')
    })

    it('radiusElementClasses property rounded-2=true', () => {
      const { classes: radiusElementClasses } = useRadiusElementClasses(() => ({
        rounded: '2',
      }))
      expect(radiusElementClasses.value).toHaveProperty('rounded-2')
    })

    it('radiusElementClasses contains exactly one rounded*=true property', () => {
      const { classes: radiusElementClasses } = useRadiusElementClasses(() => ({
        rounded: '2',
      }))
      expect(findRoundedProperties(radiusElementClasses.value)).toHaveLength(1)
    })
  })

  describe('when prop rounded=4 (number)', () => {
    it('radiusElementClasses contains property rounded-4', () => {
      const { classes: radiusElementClasses } = useRadiusElementClasses(() => ({
        rounded: 4,
      }))
      expect(radiusElementClasses.value).toHaveProperty('rounded-4')
    })

    it('radiusElementClasses property rounded-4=true', () => {
      const { classes: radiusElementClasses } = useRadiusElementClasses(() => ({
        rounded: 4,
      }))
      expect(radiusElementClasses.value).toHaveProperty('rounded-4')
    })

    it('radiusElementClasses contains exactly one rounded*=true property', () => {
      const { classes: radiusElementClasses } = useRadiusElementClasses(() => ({
        rounded: 4,
      }))
      expect(findRoundedProperties(radiusElementClasses.value)).toHaveLength(1)
    })
  })

  describe('when prop rounded="none"', () => {
    it('radiusElementClasses contains property rounded-0', () => {
      const { classes: radiusElementClasses } = useRadiusElementClasses(() => ({
        rounded: 'none',
      }))
      expect(radiusElementClasses.value).toHaveProperty('rounded-0')
    })

    it('radiusElementClasses property rounded-0=false', () => {
      const { classes: radiusElementClasses } = useRadiusElementClasses(() => ({
        rounded: 'none',
      }))
      expect(radiusElementClasses.value['rounded-0']).toEqual(true)
    })
  })

  describe('when prop rounded="7" (string) or 7 (number)', () => {
    it.each(['7', 7] as const)('renders only rounded-7 for %j', (rounded) => {
      const { classes: radiusElementClasses } = useRadiusElementClasses(() => ({ rounded }))
      expect(radiusElementClasses.value).toEqual({ 'rounded-7': true })
    })
  })

  it('radiusElementClasses to be correct when all edge properties are specified', () => {
    const { classes: radiusElementClasses } = useRadiusElementClasses(() => ({
      roundedSides: { top: 9, bottom: '3', start: 2, end: '4' },
    }))

    expect(radiusElementClasses.value).toEqual({
      'rounded-top-9': true,
      'rounded-bottom-3': true,
      'rounded-start-2': true,
      'rounded-end-4': true,
    })
  })
})
