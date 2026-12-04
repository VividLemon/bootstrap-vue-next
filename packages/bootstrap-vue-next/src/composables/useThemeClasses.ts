import { computed, type MaybeRef, type MaybeRefOrGetter, toValue, unref } from 'vue'
import type {
  BorderColor,
  ButtonVariant,
  ColorExtendables,
  MaybeArray,
  ThemeColor,
  ThemeModifier,
  ThemeProp,
} from '../types/ColorTypes'

/**
 * Expands a single value or an array of values into `<prefix>-<value>` classes.
 * `null` and `undefined` entries are represented as disabled classes.
 */
export const toColorClasses = (
  prefix: 'theme' | 'bg' | 'fg' | 'border',
  value: MaybeArray<string | number> | null | undefined,
): Record<string, boolean> => {
  const values: readonly (string | number | null | undefined)[] = Array.isArray(value)
    ? value
    : [value]
  return values.reduce<Record<string, boolean>>((out, v) => {
    out[`${prefix}-${v}`] = v !== null && v !== undefined
    return out
  }, {})
}

const themeModifiers: ReadonlySet<string> = new Set<ThemeModifier>([
  'contrast',
  'subtle',
  'muted',
  'border',
  'reset',
])

/**
 * Returns the theme color of a `theme` prop, dropping modifiers such as `contrast`.
 * Theme colors are also valid `bg`/`fg` values
 */
export const getThemeColor = (
  theme: ThemeProp | null | undefined,
): ThemeColor | null | undefined => {
  if (theme === null || theme === undefined) return theme
  const first = typeof theme === 'string' ? theme : theme[0]
  return first === undefined || themeModifiers.has(first) ? null : (first as ThemeColor)
}

/**
 * Resolves a prefixed `<part>Color` object prop against the part's built-in defaults, key by key.
 * Keys that are `undefined` (or missing) fall back to the default; `null` clears the default
 */
export const resolvePartColor = <
  T extends ColorExtendables & { border?: MaybeArray<BorderColor> | null },
>(
  value: Readonly<T> | null | undefined,
  defaults: Readonly<T>,
): T => {
  const out = { ...defaults } as Record<string, unknown>
  if (value) {
    for (const [key, v] of Object.entries(value)) {
      if (v !== undefined) out[key] = v
    }
  }
  return out as T
}

/**
 * Converts `theme`, `bg`, `fg` and `border` props into Bootstrap v6 classes:
 * `.theme-<theme>`, `.bg-<bg>`, `.fg-<fg>` and `.border-<border>`
 */
export const useThemeClasses = (
  obj: MaybeRefOrGetter<ColorExtendables & { border?: MaybeArray<BorderColor> | null }>,
) => {
  const classes = computed(() => {
    const props = toValue(obj)
    return {
      ...toColorClasses('theme', props.theme),
      ...toColorClasses('bg', props.bg),
      ...toColorClasses('fg', props.fg),
      ...toColorClasses('border', props.border),
    }
  })

  return { classes }
}

type ButtonThemeClassesInput = ColorExtendables & {
  variant?: ButtonVariant | null
  styled?: boolean
}

/**
 * Builds `.btn-<variant>` and color utility classes for buttons
 */
export const useButtonThemeClasses = (obj: MaybeRef<ButtonThemeClassesInput>) => {
  const { classes: colorClasses } = useThemeClasses(
    computed(() => {
      const props = unref(obj)
      return { theme: props.theme, bg: props.bg, fg: props.fg }
    }),
  )

  const classes = computed(() => {
    const props = unref(obj)
    return {
      ...colorClasses.value,
      [`btn-${props.variant}`]: props.variant !== null && props.variant !== undefined,
      'btn-styled': props.styled === true,
    }
  })
  return { classes }
}
