import {computed, type ComputedRef, inject, type MaybeRefOrGetter, toValue} from 'vue'
import {formGroupDisabledKey} from '../utils/keys'

/**
 * A form control's disabled state: its own `disabled`, or a disabled `BFormGroup` around it.
 *
 * @internal
 */
export const useGroupDisabled = (
  disabled: MaybeRefOrGetter<boolean | undefined>
): ComputedRef<boolean> => {
  const groupDisabled = inject(formGroupDisabledKey, null)
  return computed(() => !!toValue(disabled) || (groupDisabled?.value ?? false))
}
