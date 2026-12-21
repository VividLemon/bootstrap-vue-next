import {
  computed,
  type ComputedRef,
  type FunctionalComponent,
  onBeforeUpdate,
  shallowRef,
  type VNodeArrayChildren,
} from 'vue'

/**
 * A component that renders one of this component's slots, for another component to render.
 * `undefined` while the slot is not there.
 *
 * `slots` is not reactive: a parent render can swap, add or remove a slot (`v-for`, `v-if`, render
 * functions), so the slot is read again on each update. The component stays the same, so a new slot
 * function patches the content instead of remounting it. Its props are the slot's scope
 *
 * @internal
 */
export const useSlotComponent = <T extends object>(
  getSlot: () => ((scope: T) => unknown) | undefined,
): ComputedRef<FunctionalComponent<T> | undefined> => {
  const slot = shallowRef(getSlot())
  onBeforeUpdate(() => {
    slot.value = getSlot()
  })
  const exists = computed(() => slot.value !== undefined)
  const SlotComponent: FunctionalComponent<T> = (scope) =>
    (slot.value?.(scope) ?? []) as VNodeArrayChildren
  return computed(() => (exists.value ? SlotComponent : undefined))
}
