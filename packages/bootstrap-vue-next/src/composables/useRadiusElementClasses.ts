import { computed, type MaybeRef, unref } from 'vue'
import type { RadiusElement, RadiusElementExtendables } from '../types/RadiusElement'

type Side = 'top' | 'bottom' | 'start' | 'end'

/**
 * Normalizes a radius value. Numeric steps are accepted as numbers or strings
 * (`rounded="7"` and `:rounded="7"` are the same) and become numbers; `none` is step `0`.
 * Returns `undefined` when no rounding applies (`false`, `null`, `undefined`).
 */
const normalizeRadius = (
  value: boolean | RadiusElement | null | undefined,
): true | 'circle' | 'pill' | number | undefined => {
  if (value === undefined || value === null || value === false) return undefined
  // A bare `rounded` attribute can arrive as '' when the prop isn't boolean-cast
  if (value === true || (value as unknown) === '') return true
  if (value === 'circle' || value === 'pill') return value
  if (value === 'none') return 0
  const step = typeof value === 'number' ? value : Number(value)
  return Number.isInteger(step) && step >= 0 && step <= 9 ? step : true
}

const radiusClass = (value: true | 'circle' | 'pill' | number, side: Side | null): string => {
  const base = side === null ? 'rounded' : `rounded-${side}`
  return value === true ? base : `${base}-${value}`
}

export const useRadiusElementClasses = (obj: MaybeRef<RadiusElementExtendables>) => {
  const classes = computed(() => {
    const props = unref(obj)
    const result: Record<string, boolean> = {}
    const add = (value: boolean | RadiusElement | null | undefined, side: Side | null) => {
      const normalized = normalizeRadius(value)
      if (normalized !== undefined) result[radiusClass(normalized, side)] = true
    }

    add(props.rounded, null)
    for (const side of ['top', 'bottom', 'start', 'end'] as const)
      add(props.roundedSides?.[side], side)

    return result
  })

  return { classes }
}
