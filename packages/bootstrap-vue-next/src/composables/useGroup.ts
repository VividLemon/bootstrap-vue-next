import { computed, inject, type MaybeRef, unref } from 'vue'
import { formGroupKey } from '../utils/keys'

/**
 * The options of the closest `BFormGroup`, or `null` outside one.
 *
 * @internal
 */
export const useGroup = () => inject(formGroupKey, null)

/**
 * Merges a component's own group options with the closest `BFormGroup`'s: a flag is on when either
 * sets it. Pick the options a component takes from its group here as the group gains more.
 *
 * @internal
 */
export const useGroupMerged = (value: MaybeRef<{ disabled?: boolean | undefined }>) => {
  const grouped = useGroup()
  const disabled = computed(() => unref(value).disabled || grouped?.disabled.value || false)

  return {
    disabled,
  }
}
