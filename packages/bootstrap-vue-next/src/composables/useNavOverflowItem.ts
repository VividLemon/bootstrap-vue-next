import {
  computed,
  type ComputedRef,
  inject,
  type MaybeRef,
  onBeforeUnmount,
  onBeforeUpdate,
  type Ref,
  shallowRef,
  toValue,
} from 'vue'
import { navOverflowItemsInjectionKey, type NavOverflowEntry } from '../utils/keys'
import { useId } from './useId'

/** What an item tells the overflow, besides its identity, element and focus */
export type NavOverflowItemData = Omit<NavOverflowEntry, 'id' | 'element' | 'focus' | 'updates'>

/**
 * For `BNavItem` / `BNavItemMenu`: registers the item with the `BNavOverflow` around its nav, if
 * any. `overflowed` is whether the item is in the More menu (its `li` renders
 * `data-bs-nav-overflow="true"`, which v6's CSS hides)
 *
 * @internal
 */
export const useNavOverflowItem = (
  element: Readonly<Ref<HTMLElement | null>>,
  data: MaybeRef<NavOverflowItemData>,
): { overflowed: ComputedRef<boolean> } => {
  const overflow = inject(navOverflowItemsInjectionKey, null)
  const id = useId(undefined, 'nav-overflow-item')
  if (!overflow) return { overflowed: computed(() => false) }

  // `slots` is not reactive: when the parent re-renders with new slot functions (`v-for`, `v-if`),
  // Vue only updates this item. A new entry then makes the copy read them again
  const updates = shallowRef(0)
  onBeforeUpdate(() => {
    updates.value++
  })

  const entry = computed(
    () =>
      ({
        ...toValue(data),
        updates: updates.value,
        id: id.value,
        element,
        focus: () => element.value?.querySelector<HTMLElement>('.nav-link')?.focus(),
      }) as NavOverflowEntry,
  )
  overflow.register(entry)
  onBeforeUnmount(() => overflow.unregister(entry))

  return { overflowed: computed(() => overflow.isOverflowed(id.value)) }
}
