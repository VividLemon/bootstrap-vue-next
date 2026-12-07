import { useEventListener } from '@vueuse/core'
import {
  computed,
  type ComputedRef,
  inject,
  type MaybeRefOrGetter,
  shallowRef,
  toValue,
  watch,
} from 'vue'
import { formValidationKey } from '../utils/keys'

type ValidatableElement = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement

/**
 * A control's native invalid state inside a `BForm` with `validate`, for its `aria-invalid`.
 *
 * Bootstrap v6's validation starter script keeps `aria-invalid` in sync with the browser's
 * constraint validation once the user has interacted: the control is marked when the browser
 * reports it `invalid` (a submit), when it is left (`blur`) or changed (`change`) while invalid,
 * and updated on `input` once marked, so fixing the value clears it. A form `reset` clears it.
 *
 * Outside such a form, and during SSR (no element), it is always `undefined`.
 *
 * @internal
 */
export const useNativeInvalid = (
  element: MaybeRefOrGetter<ValidatableElement | null | undefined>,
): ComputedRef<boolean | undefined> => {
  const context = inject(formValidationKey, null)
  const invalid = shallowRef<boolean | undefined>(undefined)
  if (!context) return computed(() => undefined)

  const readValidity = () => {
    const el = toValue(element)
    return el ? !el.validity.valid : undefined
  }
  const target = () => (context.validate.value ? toValue(element) : null)
  useEventListener(target, 'invalid', () => {
    invalid.value = true
  })
  useEventListener(target, ['blur', 'change'], () => {
    invalid.value = readValidity()
  })
  useEventListener(target, 'input', () => {
    if (invalid.value !== undefined) invalid.value = readValidity()
  })
  watch(
    () => context.resets.value,
    () => {
      invalid.value = undefined
    },
  )

  return computed(() => (context.validate.value ? invalid.value : undefined))
}
