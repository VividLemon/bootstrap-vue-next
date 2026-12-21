import { inject, onBeforeUnmount, provide, type Ref, watch } from 'vue'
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
  const overflow = parent?.bindNav() ? parent : null
  if (overflow) {
    watch(element, (el) => overflow.setNav(el), { flush: 'sync' })
    onBeforeUnmount(() => overflow.unbindNav())
  }
  provide(navOverflowInjectionKey, null)
  provide(navOverflowItemsInjectionKey, overflow)
  return !!overflow
}
