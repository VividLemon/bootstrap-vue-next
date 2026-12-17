import { inject, provide, type Ref } from 'vue'
import { navOverflowInjectionKey, navOverflowItemsInjectionKey } from '../utils/keys'

/**
 * For `BNav` / `BNavbarNav`: binds the nav to a `BNavOverflow` around it (the first nav inside it
 * only) and passes the overflow on to the nav's items. A nav nested deeper never binds, and its
 * items don't register. Returns whether this nav is bound, so it renders the More item
 *
 * @internal
 */
export const useNavOverflowNav = (element: Readonly<Ref<HTMLElement | null>>): boolean => {
  const overflow = inject(navOverflowInjectionKey, null)
  const bound = !!overflow && overflow.bindNav(element)
  provide(navOverflowInjectionKey, null)
  provide(navOverflowItemsInjectionKey, bound ? overflow : null)
  return bound
}
