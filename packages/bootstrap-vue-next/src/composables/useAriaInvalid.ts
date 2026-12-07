import type { AriaInvalid } from '../types'
import { computed, type MaybeRefOrGetter, toValue } from 'vue'
import type { StringAriaInvalid } from '../types/AriaInvalid'

/**
 * `aria-invalid` from the `ariaInvalid` prop, then the `state` prop, then (with no `state`) the
 * native validity a `BForm` with `validate` tracks (`useNativeInvalid`)
 */
export const useAriaInvalid = (
  ariaInvalid: MaybeRefOrGetter<AriaInvalid | undefined>,
  state: MaybeRefOrGetter<boolean | null | undefined>,
  nativeInvalid?: MaybeRefOrGetter<boolean | undefined>,
) => {
  const computedAriaInvalid = computed<StringAriaInvalid | undefined>(() => {
    const resolvedAriaInvalid = toValue(ariaInvalid)
    const resolvedState = toValue(state)

    return resolvedAriaInvalid === true
      ? 'true'
      : typeof resolvedAriaInvalid === 'string'
        ? resolvedAriaInvalid
        : resolvedState === false
          ? 'true'
          : resolvedAriaInvalid === false
            ? 'false'
            : (resolvedState === null || resolvedState === undefined) &&
                toValue(nativeInvalid) === true
              ? 'true'
              : undefined
  })

  return { ariaInvalid: computedAriaInvalid }
}
