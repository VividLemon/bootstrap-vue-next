import { inject, onBeforeUnmount, provide, type Ref } from 'vue'
import { navOverflowInjectionKey, navOverflowItemsInjectionKey } from '../utils/keys'

/**
 * For `BNav` / `BNavbarNav`: binds the nav to a `BNavOverflow` around it (one nav at a time), which
 * renders the More item in it, and passes the overflow on to the nav's items. A nav nested deeper
 * never binds, and its items don't register. Returns whether this nav is bound
 *
 * @internal
 */
export const useNavOverflowNav = (element: Readonly<Ref<HTMLElement | null>>): boolean => {
  const parent = inject(navOverflowInjectionKey, null)
  const overflow = parent?.bindNav(element) ? parent : null
  if (overflow) onBeforeUnmount(() => overflow.unbindNav(element))
  provide(navOverflowInjectionKey, null)
  provide(navOverflowItemsInjectionKey, overflow)
  return !!overflow
}
