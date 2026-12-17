import { describe, expect, it } from 'vite-plus/test'
import { ref } from 'vue'
import { useRadiusElementClasses } from './useRadiusElementClasses'

describe('useRadiusElementClasses', () => {
  it.each([
    { rounded: true, className: 'rounded', description: 'true' },
    { rounded: 'circle', className: 'rounded-circle', description: 'circle' },
    { rounded: 'pill', className: 'rounded-pill', description: 'pill' },
    { rounded: 'none', className: 'rounded-0', description: 'none' },
    { rounded: '3', className: 'rounded-3', description: 'numeric string' },
    { rounded: 7, className: 'rounded-7', description: 'number' },
    { rounded: 9, className: 'rounded-9', description: 'the largest v6 step' },
  ])('returns $className when rounded is $description', ({ rounded, className }) => {
    const { classes } = useRadiusElementClasses({ rounded })
    expect(classes.value[className]).toBe(true)
  })

  it.each([
    { prop: 'top', rounded: true, className: 'rounded-top' },
    { prop: 'bottom', rounded: 'circle', className: 'rounded-bottom-circle' },
    { prop: 'start', rounded: 'pill', className: 'rounded-start-pill' },
    { prop: 'end', rounded: 7, className: 'rounded-end-7' },
  ])('returns $className for roundedSides.$prop', ({ prop, rounded, className }) => {
    const { classes } = useRadiusElementClasses({ roundedSides: { [prop]: rounded } })
    expect(classes.value[className]).toBe(true)
  })

  it.each([
    { rounded: 7, label: 'number' },
    { rounded: '7', label: 'string' },
  ])('treats a $label step the same (rounded-7)', ({ rounded }) => {
    const { classes } = useRadiusElementClasses({ rounded })
    expect(classes.value).toEqual({ 'rounded-7': true })
  })

  it.each([0, '0', 'none'] as const)('renders rounded-0 for %j', (rounded) => {
    const { classes } = useRadiusElementClasses({ rounded })
    expect(classes.value).toEqual({ 'rounded-0': true })
  })

  it('normalizes string steps in roundedSides', () => {
    const { classes } = useRadiusElementClasses({ roundedSides: { top: '3', bottom: 3 } })
    expect(classes.value).toEqual({ 'rounded-top-3': true, 'rounded-bottom-3': true })
  })

  it('treats the empty string as true', () => {
    const { classes } = useRadiusElementClasses({ rounded: '' as never })
    expect(classes.value).toEqual({ rounded: true })
  })

  it('returns all false when no rounded props set', () => {
    const { classes } = useRadiusElementClasses({})
    const values = Object.values(classes.value)
    expect(values.every((v) => v === false)).toBe(true)
  })

  it('is reactive to ref changes', () => {
    const props = ref<{ rounded?: boolean | string }>({ rounded: true })
    const { classes } = useRadiusElementClasses(props)
    expect(classes.value['rounded']).toBe(true)

    props.value = { rounded: 'circle' }
    expect(classes.value['rounded-circle']).toBe(true)
  })
})
