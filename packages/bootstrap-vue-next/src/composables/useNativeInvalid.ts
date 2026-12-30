import { useEventListener } from '@vueuse/core'
import {
  computed,
  type ComputedRef,
  inject,
  type MaybeRef,
  shallowRef,
  unref,
  watch,
  type WatchSource,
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
 * With `container: true`, `element` is a wrapper (a radio group): the events of the controls
 * inside are caught on it (`invalid` in the capture phase, `focusout` for `blur`), and it is invalid
 * while any control inside is.
 *
 * `value` is for controls whose value also changes without an `input` event (an option picked in
 * `BCombobox`): a change acts like `input`, once rendered.
 *
 * @internal
 */
export const useNativeInvalid = (
  element: MaybeRef<ValidatableElement | HTMLElement | null | undefined>,
  { container = false, value }: { container?: boolean; value?: WatchSource<unknown> } = {},
): ComputedRef<boolean | undefined> => {
  const context = inject(formValidationKey, null)
  const invalid = shallowRef<boolean | undefined>(undefined)
  if (!context) return computed(() => undefined)

  const readValidity = () => {
    const el = unref(element)
    if (!el) return undefined
    if (!container) return !(el as ValidatableElement).validity.valid
    return Array.from(el.querySelectorAll<ValidatableElement>('input, select, textarea')).some(
      (control) => !control.validity.valid,
    )
  }
  const target = computed(() => (context.validate.value ? unref(element) : null))
  // `invalid` does not bubble: a container catches it in the capture phase
  useEventListener(
    target,
    'invalid',
    () => {
      invalid.value = true
    },
    { capture: container },
  )
  useEventListener(target, [container ? 'focusout' : 'blur', 'change'], () => {
    invalid.value = readValidity()
  })
  const update = () => {
    if (invalid.value !== undefined) invalid.value = readValidity()
  }
  useEventListener(target, 'input', update)
  // `deep: 1`: the app can change an array value in place
  if (value) watch(value, update, { flush: 'post', deep: 1 })
  watch(
    () => context.resets.value,
    () => {
      invalid.value = undefined
    },
  )

  return computed(() => (context.validate.value ? invalid.value : undefined))
}
