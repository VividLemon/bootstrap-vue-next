import { describe, expect, it } from 'vite-plus/test'
import { computed, ref } from 'vue'
import {
  getThemeColor,
  resolvePartColor,
  useButtonThemeClasses,
  useThemeClasses,
} from './useThemeClasses'

describe('useThemeClasses', () => {
  it('returns class for theme', () => {
    const { classes } = useThemeClasses({ theme: 'primary' })
    expect(classes.value['theme-primary']).toBe(true)
    expect(classes.value['bg-undefined']).toBe(false)
  })

  it.each([
    { prop: 'bg', value: 'subtle-danger', className: 'bg-subtle-danger' },
    { prop: 'fg', value: 'emphasis-success', className: 'fg-emphasis-success' },
    { prop: 'border', value: 'warning', className: 'border-warning' },
  ])('returns $className for $prop=$value', ({ prop, value, className }) => {
    const { classes } = useThemeClasses({ [prop]: value })
    expect(classes.value[className]).toBe(true)
  })

  it('renders the v6 bg-gradient and border-keyline layer values', () => {
    const { classes } = useThemeClasses({ bg: 'gradient', border: 'keyline' })
    expect(classes.value).toMatchObject({ 'bg-gradient': true, 'border-keyline': true })
  })

  it('returns layer colors', () => {
    const { classes } = useThemeClasses({ bg: '2', fg: 'body', border: 'emphasized' })
    expect(classes.value['bg-2']).toBe(true)
    expect(classes.value['fg-body']).toBe(true)
    expect(classes.value['border-emphasized']).toBe(true)
  })

  it('returns color opacity utilities', () => {
    const { classes } = useThemeClasses({ bg: 70, fg: '50', border: 30 })
    expect(classes.value['bg-opacity-70']).toBe(true)
    expect(classes.value['fg-opacity-50']).toBe(true)
    expect(classes.value['border-opacity-30']).toBe(true)
  })

  it('returns all false classes when all values are null', () => {
    const { classes } = useThemeClasses({ theme: null, bg: null, fg: null, border: null })
    expect(Object.values(classes.value).every((v) => v === false)).toBe(true)
  })

  it('is reactive', () => {
    const theme = ref<'primary' | 'danger'>('primary')
    const { classes } = useThemeClasses(computed(() => ({ theme: theme.value })))
    expect(classes.value['theme-primary']).toBe(true)
    theme.value = 'danger'
    expect(classes.value['theme-danger']).toBe(true)
  })
})

describe('useButtonThemeClasses', () => {
  it('returns variant and theme classes', () => {
    const { classes } = useButtonThemeClasses({ variant: 'outline', theme: 'danger' })
    expect(classes.value).toEqual({
      'btn-outline': true,
      'theme-danger': true,
      'bg-undefined': false,
      'fg-undefined': false,
      'border-undefined': false,
      'btn-styled': false,
    })
  })

  it('omits null values', () => {
    const { classes } = useButtonThemeClasses({ variant: null, theme: null })
    expect(Object.values(classes.value).every((v) => v === false)).toBe(true)
  })

  it('returns background, foreground, and styled button classes', () => {
    const { classes } = useButtonThemeClasses({
      variant: 'solid',
      theme: 'primary',
      bg: 'subtle-primary',
      fg: 'emphasis-primary',
      styled: true,
    })
    expect(classes.value).toEqual({
      'btn-solid': true,
      'theme-primary': true,
      'bg-subtle-primary': true,
      'fg-emphasis-primary': true,
      'border-undefined': false,
      'btn-styled': true,
    })
  })

  it('updates when props change', () => {
    const theme = ref<'primary' | 'danger'>('primary')
    const { classes } = useButtonThemeClasses(
      computed(() => ({ variant: 'solid', theme: theme.value })),
    )

    expect(classes.value['theme-primary']).toBe(true)
    theme.value = 'danger'
    expect(classes.value['theme-danger']).toBe(true)
    expect(classes.value).not.toHaveProperty('theme-primary')
  })
})

describe('getThemeColor', () => {
  it.each([
    { theme: 'primary', expected: 'primary' },
    { theme: 'contrast', expected: null },
    { theme: ['danger', 'subtle', 'border'], expected: 'danger' },
    { theme: ['subtle', 'border'], expected: null },
    { theme: [], expected: null },
    { theme: null, expected: null },
    { theme: undefined, expected: undefined },
  ] as const)('returns $expected for theme=$theme', ({ theme, expected }) => {
    expect(getThemeColor(theme)).toBe(expected)
  })
})

describe('resolvePartColor', () => {
  it('returns the defaults when value is undefined', () => {
    expect(resolvePartColor(undefined, { theme: 'primary' })).toStrictEqual({ theme: 'primary' })
  })

  it('keeps defaults for keys the value leaves out', () => {
    expect(resolvePartColor({ bg: 'subtle-danger' }, { theme: 'primary' })).toStrictEqual({
      theme: 'primary',
      bg: 'subtle-danger',
    })
  })

  it('treats undefined keys as missing', () => {
    expect(resolvePartColor({ theme: undefined }, { theme: 'primary' })).toStrictEqual({
      theme: 'primary',
    })
  })

  it('lets null clear a default', () => {
    expect(resolvePartColor({ theme: null }, { theme: 'primary' })).toStrictEqual({ theme: null })
  })

  it('overrides defaults with explicit values', () => {
    expect(resolvePartColor({ theme: 'danger' }, { theme: 'primary' })).toStrictEqual({
      theme: 'danger',
    })
  })
})
